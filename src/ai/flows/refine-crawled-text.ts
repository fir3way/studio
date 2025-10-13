'use server';

/**
 * @fileOverview A flow to refine crawled text using GenAI.
 *
 * - refineCrawledText - A function that refines the crawled text.
 * - RefineCrawledTextInput - The input type for the refineCrawledText function.
 * - RefineCrawledTextOutput - The return type for the refineCrawledText function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RefineCrawledTextInputSchema = z.object({
  text: z
    .string()
    .describe('The crawled text to refine.'),
});

export type RefineCrawledTextInput = z.infer<typeof RefineCrawledTextInputSchema>;

const RefineCrawledTextOutputSchema = z.object({
  refinedText: z.string().describe('The refined text after removing unnecessary content.'),
});

export type RefineCrawledTextOutput = z.infer<typeof RefineCrawledTextOutputSchema>;

export async function refineCrawledText(input: RefineCrawledTextInput): Promise<RefineCrawledTextOutput> {
  return refineCrawledTextFlow(input);
}

const refineCrawledTextPrompt = ai.definePrompt({
  name: 'refineCrawledTextPrompt',
  input: {schema: RefineCrawledTextInputSchema},
  output: {schema: RefineCrawledTextOutputSchema},
  prompt: `You are an expert web content cleaner.

  Your task is to refine the given crawled text by removing unnecessary content such as GDPR warnings, cookie disclaimers, advertisements, and website navigation elements.
  The goal is to provide a clean and readable output that focuses on the main content of the web page.

  Crawled Text: {{{text}}}`,
});

const refineCrawledTextFlow = ai.defineFlow(
  {
    name: 'refineCrawledTextFlow',
    inputSchema: RefineCrawledTextInputSchema,
    outputSchema: RefineCrawledTextOutputSchema,
  },
  async input => {
    const {output} = await refineCrawledTextPrompt(input);
    return output!;
  }
);
