"use server";

import { z } from "zod";
import { refineCrawledText } from "@/ai/flows/refine-crawled-text";

const crawlSchema = z.object({
  url: z.string().url({ message: "Please enter a valid URL." }),
});

const MOCK_PAGES_DB: { [key: string]: { content: string; urls: string[] } } = {
  "https://example.com": {
    content: `
# Welcome to Example.com!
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
    urls: ["https://example.com/blog"],
  },
  "https://example.com/blog": {
    content: `
# Blog
Welcome to our blog.

<nav>
  <ul>
    <li>Home</li>
    <li>About</li>
  </ul>
</nav>

## Post 1: The First Post
This is the content of our first blog post.
It talks about many interesting things.

## Post 2: Another Post
This post is also very insightful.
    `,
    urls: [],
  },
};

export async function crawlWebsite(url: string) {
  try {
    const validatedUrl = crawlSchema.parse({ url });
    const normalizedUrl = new URL(validatedUrl.url).origin;

    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    const mainPage = MOCK_PAGES_DB[normalizedUrl] || MOCK_PAGES_DB["https://example.com"];
    const subPageKey = `${normalizedUrl}/blog`;
    const subPage = MOCK_PAGES_DB[subPageKey] || MOCK_PAGES_DB["https://example.com/blog"];

    const rawText = mainPage.content + "\n\n---\n\n" + subPage.content;
    const allUrls = [...mainPage.urls];

    const { refinedText } = await refineCrawledText({ text: rawText });

    return {
      data: {
        text: refinedText,
        urls: allUrls,
      },
      error: null,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { data: null, error: error.errors[0].message };
    }
    console.error("Crawl error:", error);
    return { data: null, error: "Failed to reap the website. The server encountered an issue." };
  }
}
