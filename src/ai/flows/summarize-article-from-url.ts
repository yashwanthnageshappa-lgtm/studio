'use server';
/**
 * @fileOverview Summarizes the content of a web article given a URL.
 *
 * - summarizeArticleFromUrl - A function that summarizes the content of a web article from a URL.
 * - SummarizeArticleFromUrlInput - The input type for the summarizeArticleFromUrl function.
 * - SummarizeArticleFromUrlOutput - The return type for the summarizeArticleFromUrl function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeArticleFromUrlInputSchema = z.object({
  url: z.string().url().describe('The URL of the article to summarize.'),
});
export type SummarizeArticleFromUrlInput = z.infer<
  typeof SummarizeArticleFromUrlInputSchema
>;

const SummarizeArticleFromUrlOutputSchema = z.object({
  summary: z.string().describe('The summarized content of the article.'),
});
export type SummarizeArticleFromUrlOutput = z.infer<
  typeof SummarizeArticleFromUrlOutputSchema
>;

async function extractArticleContent(url: string): Promise<string> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const html = await response.text();
    // Basic content extraction using regex.  Consider using a more robust
    // parsing library like JSDOM for complex websites.
    const bodyContent = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] || html;
    const textContent = bodyContent.replace(/<[^>]*>/g, ''); // Strip HTML tags
    return textContent.trim();
  } catch (error: any) {
    console.error('Failed to extract content from URL:', error);
    return `Failed to extract content: ${error.message}`;
  }
}

export async function summarizeArticleFromUrl(
  input: SummarizeArticleFromUrlInput
): Promise<SummarizeArticleFromUrlOutput> {
  return summarizeArticleFromUrlFlow(input);
}

const summarizeArticleFromUrlPrompt = ai.definePrompt({
  name: 'summarizeArticleFromUrlPrompt',
  input: {schema: SummarizeArticleFromUrlInputSchema},
  output: {schema: SummarizeArticleFromUrlOutputSchema},
  prompt: `Summarize the following article content:\n\n{{articleContent}}`,
});

const summarizeArticleFromUrlFlow = ai.defineFlow(
  {
    name: 'summarizeArticleFromUrlFlow',
    inputSchema: SummarizeArticleFromUrlInputSchema,
    outputSchema: SummarizeArticleFromUrlOutputSchema,
  },
  async input => {
    const articleContent = await extractArticleContent(input.url);
    const {output} = await summarizeArticleFromUrlPrompt({
      ...input,
      articleContent,
    });
    return output!;
  }
);
