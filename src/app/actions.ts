"use server";

import { z } from "zod";
import { refineCrawledText } from "@/ai/flows/refine-crawled-text";

const crawlSchema = z.object({
  url: z.string().url({ message: "Please enter a valid URL." }),
});

const extractUrlsFromSitemap = (sitemapContent: string): string[] => {
    const trimmedContent = sitemapContent.trim();
    
    // Check if the content is likely XML
    if (trimmedContent.startsWith('<?xml') || trimmedContent.startsWith('<urlset') || trimmedContent.startsWith('<sitemapindex')) {
        const urlRegex = /<loc>(.*?)<\/loc>/g;
        const matches = trimmedContent.match(urlRegex) || [];
        return matches.map(match => match.replace(/<\/?loc>/g, ''));
    } else {
        // Fallback for plain text format by splitting by lines and finding URLs
        const lines = trimmedContent.split('\n');
        const urls = lines
            .map(line => {
                const urlMatch = line.trim().match(/^(https?:\/\/[^\s]+)/);
                return urlMatch ? urlMatch[0] : null;
            })
            .filter((url): url is string => !!url);
        
        if (urls.length > 0) return urls;

        // General fallback for any other text format
        return trimmedContent
            .split(/[\s,]+/)
            .map(part => part.trim())
            .filter(part => part.startsWith('http'))
    }
}


async function fetchPageContent(url: string): Promise<string> {
    try {
        const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        if (!response.ok) {
            console.warn(`Failed to fetch ${url}: ${response.statusText}`);
            return "";
        }
        const text = await response.text();
        return text;
    } catch (error) {
        console.error(`Error fetching page content for ${url}:`, error);
        return "";
    }
}

export async function crawlWebsite(url: string): Promise<ReadableStream<Uint8Array>> {
  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      const pushEvent = (data: {type: 'progress' | 'result' | 'error' | 'log', [key: string]: any}) => {
          controller.enqueue(encoder.encode(JSON.stringify(data) + '\n'));
      };

      try {
        pushEvent({ type: 'log', message: `Starting crawl for: ${url}` });
        const validatedUrl = crawlSchema.parse({ url });

        if (validatedUrl.url.endsWith('.xml')) {
          pushEvent({ type: 'progress', text: "Fetching sitemap...", percentage: 0 });
          pushEvent({ type: 'log', message: `Fetching sitemap from ${validatedUrl.url}` });
          
          const sitemapContent = await fetchPageContent(validatedUrl.url);
          if (!sitemapContent) {
            pushEvent({ type: 'error', error: "Sitemap not found or is empty." });
            pushEvent({ type: 'log', message: `Error: Sitemap content is empty or fetch failed for ${validatedUrl.url}` });
            controller.close();
            return;
          }
          
          pushEvent({ type: 'log', message: "Sitemap content fetched. Extracting URLs..." });
          const urlsToCrawl = extractUrlsFromSitemap(sitemapContent);
          
          if (urlsToCrawl.length === 0) {
            pushEvent({ type: 'error', error: "No URLs found in the sitemap. The format might be unsupported." });
            pushEvent({ type: 'log', message: "Error: No URLs could be extracted from the sitemap." });
            controller.close();
            return;
          }

          let aggregatedContent = "";
          
          pushEvent({ type: 'progress', text: `Found ${urlsToCrawl.length} URLs. Starting crawl...`, percentage: 5 });
          pushEvent({ type: 'log', message: `Found ${urlsToCrawl.length} URLs to process.` });

          for (let i = 0; i < urlsToCrawl.length; i++) {
            const pageUrl = urlsToCrawl[i];
            const percentage = 5 + Math.round(((i + 1) / urlsToCrawl.length) * 90);
            pushEvent({ type: 'progress', text: `Crawling: ${pageUrl}`, percentage });
            pushEvent({ type: 'log', message: `[${i + 1}/${urlsToCrawl.length}] Processing: ${pageUrl}` });
            
            const pageContent = await fetchPageContent(pageUrl);

            if (pageContent) {
                pushEvent({ type: 'log', message: `Content fetched for ${pageUrl}. Refining...` });
                try {
                    const { refinedText } = await refineCrawledText({ text: pageContent });
                    aggregatedContent += `\n\n--- Content from ${pageUrl} ---\n\n${refinedText}`;
                    pushEvent({ type: 'log', message: `Successfully refined and aggregated content from ${pageUrl}` });
                } catch (refineError) {
                    pushEvent({ type: 'log', message: `Warning: Could not refine content for ${pageUrl}. Using raw content. Error: ${refineError instanceof Error ? refineError.message : 'Unknown'}` });
                    aggregatedContent += `\n\n--- Raw content from ${pageUrl} (refinement failed) ---\n\n${pageContent}`;
                }
            } else {
                 pushEvent({ type: 'log', message: `Warning: No content fetched for ${pageUrl}. Skipping.` });
            }
          }

          pushEvent({ type: 'progress', text: "Finalizing...", percentage: 98 });
          
          if(!aggregatedContent) {
            pushEvent({ type: 'error', error: "Could not extract any content from the sitemap's URLs." });
            controller.close();
            return;
          }

          pushEvent({ type: 'result', data: { text: aggregatedContent.trim(), urls: urlsToCrawl } });
          pushEvent({ type: 'progress', text: "Done!", percentage: 100 });
          pushEvent({ type: 'log', message: 'Crawl completed successfully.' });

        } else {
            pushEvent({ type: 'progress', text: `Crawling: ${validatedUrl.url}`, percentage: 10 });
            pushEvent({ type: 'log', message: `Processing single URL: ${validatedUrl.url}` });
            const rawText = await fetchPageContent(validatedUrl.url);

            if (!rawText) {
                 pushEvent({ type: 'error', error: "Could not find content for the specified URL." });
                 controller.close();
                 return;
            }
            
            pushEvent({ type: 'progress', text: "Refining content...", percentage: 60 });
             pushEvent({ type: 'log', message: 'Content fetched. Refining...' });
            const { refinedText } = await refineCrawledText({ text: rawText });

            pushEvent({ type: 'result', data: { text: refinedText, urls: [validatedUrl.url] } });
            pushEvent({ type: 'progress', text: "Done!", percentage: 100 });
            pushEvent({ type: 'log', message: 'Crawl completed successfully.' });
        }

      } catch (error) {
        const errorMessage = error instanceof z.ZodError ? error.errors[0].message : (error instanceof Error ? error.message : "Failed to reap the website. The server encountered an issue.");
        pushEvent({ type: 'error', error: errorMessage });
      } finally {
        controller.close();
      }
    }
  });

  return stream;
}
