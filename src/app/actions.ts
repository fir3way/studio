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
        // Handle plain text format by splitting by lines and finding URLs
        const lines = trimmedContent.split('\n');
        const urls = lines
            .map(line => {
                const urlMatch = line.trim().match(/^(https?:\/\/[^\s]+)/);
                return urlMatch ? urlMatch[0] : null;
            })
            .filter((url): url is string => !!url);
        // This will now correctly parse the text format provided by the user
        if (urls.length > 0) return urls;

        // Fallback for more general URL finding in text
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
        // This must be awaited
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
      const pushProgress = (progress: {type: 'progress' | 'result' | 'error', [key: string]: any}) => {
          controller.enqueue(encoder.encode(JSON.stringify(progress) + '\n'));
      };

      try {
        const validatedUrl = crawlSchema.parse({ url });

        if (validatedUrl.url.endsWith('.xml')) {
          pushProgress({ type: 'progress', text: "Fetching sitemap...", percentage: 0 });
          const sitemapContent = await fetchPageContent(validatedUrl.url);
          if (!sitemapContent) {
            pushProgress({ type: 'error', error: "Sitemap not found or is empty." });
            controller.close();
            return;
          }

          const urlsToCrawl = extractUrlsFromSitemap(sitemapContent);
          if (urlsToCrawl.length === 0) {
            pushProgress({ type: 'error', error: "No URLs found in the sitemap. The format might be unsupported." });
            controller.close();
            return;
          }

          let aggregatedContent = "";
          
          pushProgress({ type: 'progress', text: `Found ${urlsToCrawl.length} URLs. Starting crawl...`, percentage: 5 });

          for (let i = 0; i < urlsToCrawl.length; i++) {
            const pageUrl = urlsToCrawl[i];
            const percentage = 5 + Math.round(((i + 1) / urlsToCrawl.length) * 90);
            pushProgress({ type: 'progress', text: `Crawling: ${pageUrl}`, percentage });
            
            const pageContent = await fetchPageContent(pageUrl);

            if (pageContent) {
                try {
                    const { refinedText } = await refineCrawledText({ text: pageContent });
                    aggregatedContent += `\n\n--- Content from ${pageUrl} ---\n\n${refinedText}`;
                } catch (refineError) {
                    console.warn(`Could not refine content for ${pageUrl}:`, refineError);
                    // Still add raw content if refinement fails
                    aggregatedContent += `\n\n--- Raw content from ${pageUrl} (refinement failed) ---\n\n${pageContent}`;
                }
            } else {
                 console.warn(`No content fetched for ${pageUrl}`);
            }
          }

          pushProgress({ type: 'progress', text: "Finalizing...", percentage: 98 });
          
          if(!aggregatedContent) {
            pushProgress({ type: 'error', error: "Could not extract any content from the sitemap's URLs." });
            controller.close();
            return;
          }

          pushProgress({ type: 'result', data: { text: aggregatedContent.trim(), urls: urlsToCrawl } });
          pushProgress({ type: 'progress', text: "Done!", percentage: 100 });

        } else {
            pushProgress({ type: 'progress', text: `Crawling: ${validatedUrl.url}`, percentage: 10 });
            const rawText = await fetchPageContent(validatedUrl.url);

            if (!rawText) {
                 pushProgress({ type: 'error', error: "Could not find content for the specified URL." });
                 controller.close();
                 return;
            }
            
            pushProgress({ type: 'progress', text: "Refining content...", percentage: 60 });
            const { refinedText } = await refineCrawledText({ text: rawText });

            pushProgress({ type: 'result', data: { text: refinedText, urls: [validatedUrl.url] } });
            pushProgress({ type: 'progress', text: "Done!", percentage: 100 });
        }

      } catch (error) {
        if (error instanceof z.ZodError) {
          pushProgress({ type: 'error', error: error.errors[0].message });
        } else {
            const errorMessage = error instanceof Error ? error.message : "Failed to reap the website. The server encountered an issue.";
            pushProgress({ type: 'error', error: errorMessage });
        }
      } finally {
        controller.close();
      }
    }
  });

  return stream;
}
