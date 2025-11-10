'use server';
/**
 * @fileOverview This file contains the Genkit flow for tagging summaries with relevant topics.
 *
 * It exports:
 * - `tagSummaryWithRelevantTopics`: The main function to tag a summary.
 * - `TagSummaryWithRelevantTopicsInput`: The input type for the function.
 * - `TagSummaryWithRelevantTopicsOutput`: The output type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TagSummaryWithRelevantTopicsInputSchema = z.object({
  summary: z.string().describe('The summary to tag with relevant topics.'),
});
export type TagSummaryWithRelevantTopicsInput = z.infer<
  typeof TagSummaryWithRelevantTopicsInputSchema
>;

const TagSummaryWithRelevantTopicsOutputSchema = z.object({
  topics: z
    .array(z.string())
    .describe('An array of relevant topics for the summary.'),
});
export type TagSummaryWithRelevantTopicsOutput = z.infer<
  typeof TagSummaryWithRelevantTopicsOutputSchema
>;

export async function tagSummaryWithRelevantTopics(
  input: TagSummaryWithRelevantTopicsInput
): Promise<TagSummaryWithRelevantTopicsOutput> {
  return tagSummaryWithRelevantTopicsFlow(input);
}

const tagSummaryWithRelevantTopicsPrompt = ai.definePrompt({
  name: 'tagSummaryWithRelevantTopicsPrompt',
  input: {schema: TagSummaryWithRelevantTopicsInputSchema},
  output: {schema: TagSummaryWithRelevantTopicsOutputSchema},
  prompt: `You are an expert in topic extraction.

  Given the following summary, identify the most relevant topics.

  Summary: {{{summary}}}

  Return a list of topics that are most relevant to the summary.
  `,
});

const tagSummaryWithRelevantTopicsFlow = ai.defineFlow(
  {
    name: 'tagSummaryWithRelevantTopicsFlow',
    inputSchema: TagSummaryWithRelevantTopicsInputSchema,
    outputSchema: TagSummaryWithRelevantTopicsOutputSchema,
  },
  async input => {
    const {output} = await tagSummaryWithRelevantTopicsPrompt(input);
    return output!;
  }
);
