"use server";

import { z } from "zod";
import * as cheerio from 'cheerio';

const crawlSchema = z.object({
  url: z.string().url({ message: "Please enter a valid URL." }),
});

export async function cleanHtmlContent(htmlContent: string): Promise<string> {
    if (!htmlContent) {
        throw new Error("HTML content is empty.");
    }
    return cleanHtmlAndExtractText(htmlContent);
}

const extractUrlsFromSitemap = (sitemapContent: string): string[] => {
    const trimmedContent = sitemapContent.trim();
    
    // Check if it's an XML sitemap
    if (trimmedContent.startsWith('<?xml') || trimmedContent.startsWith('<urlset') || trimmedContent.startsWith('<sitemapindex')) {
        const urlRegex = /<loc>(.*?)<\/loc>/g;
        const matches = trimmedContent.match(urlRegex) || [];
        return matches.map(match => match.replace(/<\/?loc>/g, ''));
    } else {
        // Fallback for plain text sitemaps or lists of URLs
        const lines = trimmedContent.split('\n');
        const urls = lines
            .map(line => {
                const urlMatch = line.trim().match(/^(https?:\/\/[^\s]+)/);
                return urlMatch ? urlMatch[0] : null;
            })
            .filter((url): url is string => !!url);
        
        if (urls.length > 0) return urls;

        // Final fallback for space or comma-separated URLs
        return trimmedContent
            .split(/[\s,]+/)
            .map(part => part.trim())
            .filter(part => part.startsWith('http'));
    }
}

const cleanHtmlAndExtractText = (html: string): string => {
    const $ = cheerio.load(html);

    // Seletores para elementos a serem removidos
    const REMOVABLE_SELECTORS = [
        "script", "style", "noscript", "iframe", "template",
        "header", "nav", "footer", "aside", "form", "button",
        ".sidebar", ".widget", ".breadcrumbs", ".share", ".social", ".newsletter", ".related-posts", ".comments", "#comments"
    ];

    REMOVABLE_SELECTORS.forEach(selector => $(selector).remove());
    
    // Remove comentários HTML
    $('body').find('*').each((i, el) => {
      const commentNode = Array.from(el.childNodes).find(
        (child) => child.type === 'comment'
      );
      if (commentNode) {
        $(commentNode).remove();
      }
    });


    const TITLE_SELECTORS = [
        'meta[property="og:title"]',
        "h1.entry-title",
        "h1.post-title",
        "article h1",
        "h1",
        "title",
    ];

    let title = "Sem título";
    for (const sel of TITLE_SELECTORS) {
        const el = $(sel).first();
        if (el.length) {
            let foundTitle;
            if (el.is('meta')) {
                foundTitle = el.attr('content');
            } else {
                foundTitle = el.text();
            }
            if (foundTitle && foundTitle.trim()) {
                title = foundTitle.trim();
                break;
            }
        }
    }

    const CONTENT_CANDIDATE_SELECTORS = [
        "article", ".entry-content", ".post-content", ".single-post .content",
        "main article", "main .entry-content", "main .post-content",
        "#content article", "#primary article", ".ast-single-post .entry-content",
    ];

    let contentNode: cheerio.Cheerio | null = null;
    for (const sel of CONTENT_CANDIDATE_SELECTORS) {
        const el = $(sel).first();
        if (el.length && el.text().trim().length > 200) {
            contentNode = el;
            break;
        }
    }

    // Heurística de fallback se nenhum candidato principal for encontrado
    if (!contentNode) {
        const candidates: { score: number; el: cheerio.Element }[] = [];
        $('body').find('*').each((i, el) => {
            if (['html', 'body', 'head', ...REMOVABLE_SELECTORS].includes(el.tagName)) return;
            const pCount = $(el).find('p').length;
            const textLen = $(el).text().trim().length;
            const score = pCount * 50 + textLen;
            if (pCount >= 2 && textLen > 200) {
                candidates.push({ score, el });
            }
        });

        if (candidates.length > 0) {
            candidates.sort((a, b) => b.score - a.score);
            contentNode = $(candidates[0].el);
        }
    }
    
    // Fallback final para juntar todos os parágrafos
    if(!contentNode) {
        const paragraphs = $('p');
        if (paragraphs.length) {
            const wrapper = $('<div></div>');
            paragraphs.each((i, p) => {
                wrapper.append($(p));
            });
            contentNode = wrapper;
        }
    }
    
    let contentText = "";
    if (contentNode) {
        const parts: string[] = [];
        // Seleciona uma variedade de tags de conteúdo
        contentNode.find('h2, h3, h4, h5, h6, p, li, blockquote, pre').each((i, el) => {
            const tag = $(el);
            const text = tag.text().trim();
            if (!text) return; // Ignora tags vazias

            if (tag.is('blockquote')) {
                parts.push("> " + text);
            } else if (tag.is('li')) {
                parts.push("- " + text);
            } else {
                parts.push(text);
            }
        });
        contentText = parts.join('\n\n');
    }

    let result = `# ${title}\n\n${contentText}`;
    // Limpa múltiplos espaços e quebras de linha
    result = result.replace(/\n{3,}/g, '\n\n').replace(/[ \t]{2,}/g, ' ').trim();
    return result;
}


async function fetchPageContent(url: string): Promise<string> {
    try {
        const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' } });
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
        pushEvent({ type: 'log', message: `Starting scrape for: ${url}` });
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
            pushEvent({ type: 'error', error: "No URLs found in the sitemap. The format might be unsupported or the file is empty." });
            pushEvent({ type: 'log', message: "Error: No URLs could be extracted from the sitemap." });
            controller.close();
            return;
          }

          let aggregatedContent = "";
          
          pushEvent({ type: 'progress', text: `Found ${urlsToCrawl.length} URLs. Starting scrape...`, percentage: 5 });
          pushEvent({ type: 'log', message: `Found ${urlsToCrawl.length} URLs to process.` });

          for (let i = 0; i < urlsToCrawl.length; i++) {
            const pageUrl = urlsToCrawl[i];
            const percentage = 5 + Math.round(((i + 1) / urlsToCrawl.length) * 90);
            pushEvent({ type: 'progress', text: `Scraping: ${pageUrl}`, percentage });
            pushEvent({ type: 'log', message: `[${i + 1}/${urlsToCrawl.length}] Processing: ${pageUrl}` });
            
            const pageContent = await fetchPageContent(pageUrl);

            if (pageContent) {
                pushEvent({ type: 'log', message: `Content fetched for ${pageUrl}. Cleaning...` });
                try {
                    const cleanedText = cleanHtmlAndExtractText(pageContent);
                    aggregatedContent += `\n\n--- Content from ${pageUrl} ---\n\n${cleanedText}`;
                    pushEvent({ type: 'log', message: `Successfully cleaned and aggregated content from ${pageUrl}` });
                } catch (cleanError) {
                    pushEvent({ type: 'log', message: `Warning: Could not clean content for ${pageUrl}. Error: ${cleanError instanceof Error ? cleanError.message : 'Unknown cleaning error'}` });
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
          pushEvent({ type: 'log', message: 'Scrape completed successfully.' });

        } else {
            pushEvent({ type: 'progress', text: `Scraping: ${validatedUrl.url}`, percentage: 10 });
            pushEvent({ type: 'log', message: `Processing single URL: ${validatedUrl.url}` });
            const rawText = await fetchPageContent(validatedUrl.url);

            if (!rawText) {
                 pushEvent({ type: 'error', error: "Could not find content for the specified URL." });
                 controller.close();
                 return;
            }
            
            pushEvent({ type: 'progress', text: "Cleaning content...", percentage: 60 });
            pushEvent({ type: 'log', message: 'Content fetched. Cleaning...' });
            const cleanedText = cleanHtmlAndExtractText(rawText);

            pushEvent({ type: 'result', data: { text: cleanedText, urls: [validatedUrl.url] } });
            pushEvent({ type: 'progress', text: "Done!", percentage: 100 });
            pushEvent({ type: 'log', message: 'Scrape completed successfully.' });
        }

      } catch (error) {
        const errorMessage = error instanceof z.ZodError ? error.errors[0].message : (error instanceof Error ? error.message : "Failed to scrape the website. The server encountered an issue.");
        pushEvent({ type: 'error', error: errorMessage });
      } finally {
        controller.close();
      }
    }
  });

  return stream;
}
