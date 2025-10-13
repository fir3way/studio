'use server';

/**
 * @fileOverview Assesses the relevance of crawled text to the core topic of a website.
 *
 * - assessCrawledTextRelevance - A function that assesses the relevance of crawled text.
 * - AssessCrawledTextRelevanceInput - The input type for the assessCrawledTextRelevance function.
 * - AssessCrawledTextRelevanceOutput - The return type for the assessCrawledTextRelevance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AssessCrawledTextRelevanceInputSchema = z.object({
  websiteContent: z
    .string()
    .describe('The content of the crawled website, including all subpages.'),
  websiteTopic: z.string().describe('The core topic of the website.'),
});
export type AssessCrawledTextRelevanceInput = z.infer<typeof AssessCrawledTextRelevanceInputSchema>;

const AssessCrawledTextRelevanceOutputSchema = z.object({
  refinedText: z
    .string()
    .describe(
      'The refined text content, with irrelevant information removed, cleaned of GDPR warnings, Cookie disclaimers, Advertisements and Website navigation'
    ),
});
export type AssessCrawledTextRelevanceOutput = z.infer<typeof AssessCrawledTextRelevanceOutputSchema>;

export async function assessCrawledTextRelevance(
  input: AssessCrawledTextRelevanceInput
): Promise<AssessCrawledTextRelevanceOutput> {
  return assessCrawledTextRelevanceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'assessCrawledTextRelevancePrompt',
  input: {schema: AssessCrawledTextRelevanceInputSchema},
  output: {schema: AssessCrawledTextRelevanceOutputSchema},
  prompt: `You are an expert web content refiner.  Your task is to assess the relevance of the information scraped from a website to its core topic.

  Remove any content that is not relevant to the core topic. Also, remove any GDPR warnings, Cookie disclaimers, Advertisements and Website navigation.

  Core Topic: {{{websiteTopic}}}
  Website Content: {{{websiteContent}}}
  `,
});

const assessCrawledTextRelevanceFlow = ai.defineFlow(
  {
    name: 'assessCrawledTextRelevanceFlow',
    inputSchema: AssessCrawledTextRelevanceInputSchema,
    outputSchema: AssessCrawledTextRelevanceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
