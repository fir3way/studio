"use server";

import { z } from "zod";
import { refineCrawledText } from "@/ai/flows/refine-crawled-text";

const crawlSchema = z.object({
  url: z.string().url({ message: "Please enter a valid URL." }),
});

const MOCK_SITEMAP_DB: { [key: string]: string } = {
  "https://moreplatesmoredates.com/post-sitemap.xml": `
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      <url>
        <loc>https://moreplatesmoredates.com/first-post/</loc>
      </url>
      <url>
        <loc>https://moreplatesmoredates.com/second-post/</loc>
      </url>
      <url>
        <loc>https://moreplatesmoredates.com/third-post/</loc>
      </url>
    </urlset>
  `,
};

const MOCK_PAGES_DB: { [key: string]: { content: string; urls: string[] } } = {
  "https://moreplatesmoredates.com/first-post/": {
    content: `
# Welcome to the First Post!
This is the main page. It is a simple website.

## About Us
We are a company that provides examples.

### Our History
Founded in 1998.

You can visit our [Blog](/blog).

<footer>
  <p>Some footer content, navigation links, and a cookie disclaimer that should be removed.</p>
</footer>
    `,
    urls: [],
  },
  "https://moreplatesmoredates.com/second-post/": {
    content: `
# Second Post
Welcome to our second post.

<nav>
  <ul>
    <li>Home</li>
    <li>About</li>
  </ul>
</nav>

## Content of Post 2
This is the content of our second blog post.
It talks about many interesting things.
    `,
    urls: [],
  },
    "https://moreplatesmoredates.com/third-post/": {
    content: `
# Third and Final Post
This is the last post in our mock database.

## The End
Thank you for reading.
    `,
    urls: [],
  },
};

// A simple regex to extract URLs from the mock sitemap
const extractUrlsFromSitemap = (sitemapContent: string): string[] => {
    const urlRegex = /<loc>(.*?)<\/loc>/g;
    const matches = sitemapContent.match(urlRegex) || [];
    return matches.map(match => match.replace(/<\/?loc>/g, ''));
}


export async function crawlWebsite(url: string) {
  try {
    const validatedUrl = crawlSchema.parse({ url });

    // Check if the URL is a sitemap
    if (validatedUrl.url.endsWith('.xml')) {
      // Simulate fetching sitemap
      const sitemapContent = MOCK_SITEMAP_DB[validatedUrl.url];
      if (!sitemapContent) {
        throw new Error("Sitemap not found in mock database.");
      }

      const urlsToCrawl = extractUrlsFromSitemap(sitemapContent);
      let aggregatedContent = "";
      
      // Simulate crawling each URL from the sitemap
      for (const pageUrl of urlsToCrawl) {
        await new Promise((resolve) => setTimeout(resolve, 500)); // Simulate network delay
        const pageData = MOCK_PAGES_DB[pageUrl];
        if (pageData) {
          aggregatedContent += pageData.content + "\n\n---\n\n";
        }
      }

      const { refinedText } = await refineCrawledText({ text: aggregatedContent });

      return {
        data: {
          text: refinedText,
          urls: urlsToCrawl,
        },
        error: null,
      };

    } else {
        // Fallback to original logic for non-sitemap URLs
        const normalizedUrl = new URL(validatedUrl.url).origin;
        await new Promise((resolve) => setTimeout(resolve, 1000));
        
        const mainPage = MOCK_PAGES_DB[normalizedUrl] || Object.values(MOCK_PAGES_DB)[0];
        const rawText = mainPage.content;
        const allUrls = [...mainPage.urls];

        const { refinedText } = await refineCrawledText({ text: rawText });

        return {
        data: {
            text: refinedText,
            urls: allUrls,
        },
        error: null,
        };
    }

  } catch (error) {
    if (error instanceof z.ZodError) {
      return { data: null, error: error.errors[0].message };
    }
    console.error("Crawl error:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to reap the website. The server encountered an issue.";
    return { data: null, error: errorMessage };
  }
}
