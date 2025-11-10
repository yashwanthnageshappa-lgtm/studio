'use server';
/**
 * @fileOverview Summarizes the content of a web article given a URL.
 *
 * - summarizeArticleFromUrl - A function that summarizes the content of a web article from a URL.
 * - SummarizeArticleFromUrlInput - The input type for the summarizeArticleFromUrl function.
 * - SummarizeArticleFromUrlOutput - The return type for the summarizeArticleFromUrl function.
 */

import {ai} from '@/ai/genkit';
import {search} from '@/services/search';
import {z} from 'genkit';

const SummarizeArticleFromUrlInputSchema = z.object({
  articleName: z.string().describe('The name of the article to summarize.'),
});
export type SummarizeArticleFromUrlInput = z.infer<
  typeof SummarizeArticleFromUrlInputSchema
>;

const SummarizeArticleFromUrlOutputSchema = z.object({
  summary: z.string().describe('The summarized content of the article.'),
  source: z.string().url().describe('The source URL of the article.'),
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
  input: {
    schema: z.object({
      articleName: z.string(),
      articleContent: z.string(),
      source: z.string().url(),
    }),
  },
  output: {schema: SummarizeArticleFromUrlOutputSchema},
  prompt: `Summarize the following article content:\n\n{{articleContent}}`,
});

const summarizeArticleFromUrlFlow = ai.defineFlow(
  {
    name: 'summarizeArticleFromUrlFlow',
    inputSchema: SummarizeArticleFromUrlInputSchema,
    outputSchema: SummarizeArticleFromUrlOutputSchema,
    tools: [search],
  },
  async input => {
    const searchResults = await search(input.articleName);
    const topResult = searchResults[0];

    if (!topResult) {
      throw new Error('Could not find a relevant article.');
    }

    const articleContent = await extractArticleContent(topResult.url);
    const {output} = await summarizeArticleFromUrlPrompt({
      ...input,
      articleContent,
      source: topResult.url,
    });
    return {
      summary: output!.summary,
      source: topResult.url,
    };
  }
);
