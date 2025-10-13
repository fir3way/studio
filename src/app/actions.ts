"use server";

import { z } from "zod";
import { refineCrawledText } from "@/ai/flows/refine-crawled-text";

const crawlSchema = z.object({
  url: z.string().url({ message: "Please enter a valid URL." }),
});

const extractUrlsFromSitemap = (sitemapContent: string): string[] => {
    const urlRegex = /<loc>(.*?)<\/loc>/g;
    const matches = sitemapContent.match(urlRegex) || [];
    return matches.map(match => match.replace(/<\/?loc>/g, ''));
}

async function fetchPageContent(url: string): Promise<string> {
    try {
        const response = await fetch(url);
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


export async function crawlWebsite(url: string, onProgress: (progress: { text: string; percentage: number }) => void) {
  try {
    const validatedUrl = crawlSchema.parse({ url });

    if (validatedUrl.url.endsWith('.xml')) {
      onProgress({ text: "Fetching sitemap...", percentage: 0 });
      const sitemapContent = await fetchPageContent(validatedUrl.url);
      if (!sitemapContent) {
        return { data: null, error: "Sitemap not found or is empty." };
      }

      const urlsToCrawl = extractUrlsFromSitemap(sitemapContent);
      let aggregatedContent = "";
      
      onProgress({ text: `Found ${urlsToCrawl.length} URLs. Starting crawl...`, percentage: 5 });

      for (let i = 0; i < urlsToCrawl.length; i++) {
        const pageUrl = urlsToCrawl[i];
        const percentage = 5 + Math.round(((i + 1) / urlsToCrawl.length) * 90);
        onProgress({ text: `Crawling: ${pageUrl}`, percentage });
        
        const pageContent = await fetchPageContent(pageUrl);

        if (pageContent) {
            const { refinedText } = await refineCrawledText({ text: pageContent });
            aggregatedContent += `\n\n--- Content from ${pageUrl} ---\n\n${refinedText}`;
        }
      }

      onProgress({ text: "Finalizing...", percentage: 98 });
      
      if(!aggregatedContent) {
        return {
          data: null,
          error: "Could not extract any content from the sitemap's URLs.",
        }
      }

      onProgress({ text: "Done!", percentage: 100 });
      return {
        data: {
          text: aggregatedContent.trim(),
          urls: urlsToCrawl,
        },
        error: null,
      };

    } else {
        onProgress({ text: `Crawling: ${validatedUrl.url}`, percentage: 10 });
        const rawText = await fetchPageContent(validatedUrl.url);

        if (!rawText) {
             return { data: null, error: "Could not find content for the specified URL." };
        }
        
        onProgress({ text: "Refining content...", percentage: 60 });
        const { refinedText } = await refineCrawledText({ text: rawText });

        onProgress({ text: "Done!", percentage: 100 });
        return {
            data: {
                text: refinedText,
                urls: [validatedUrl.url],
            },
            error: null,
        };
    }

  } catch (error) {
    onProgress({ text: "Error!", percentage: 100 });
    if (error instanceof z.ZodError) {
      return { data: null, error: error.errors[0].message };
    }
    console.error("Crawl error:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to reap the website. The server encountered an issue.";
    return { data: null, error: errorMessage };
  }
}
