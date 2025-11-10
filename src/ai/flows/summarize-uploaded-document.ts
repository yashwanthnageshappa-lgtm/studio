'use server';
/**
 * @fileOverview Summarizes the main points of an uploaded document (PDF, DOC, TXT).
 *
 * - summarizeUploadedDocument - A function that handles the document summarization process.
 * - SummarizeUploadedDocumentInput - The input type for the summarizeUploadedDocument function.
 * - SummarizeUploadedDocumentOutput - The return type for the summarizeUploadedDocument function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeUploadedDocumentInputSchema = z.object({
  documentContent: z
    .string()
    .describe('The content of the uploaded document as a string.'),
  documentType: z
    .string()
    .describe('The type of the uploaded document (PDF, DOC, TXT).'),
});
export type SummarizeUploadedDocumentInput = z.infer<
  typeof SummarizeUploadedDocumentInputSchema
>;

const SummarizeUploadedDocumentOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the document.'),
  topicTags: z.array(z.string()).describe('Relevant topics for the summary.'),
});
export type SummarizeUploadedDocumentOutput = z.infer<
  typeof SummarizeUploadedDocumentOutputSchema
>;

export async function summarizeUploadedDocument(
  input: SummarizeUploadedDocumentInput
): Promise<SummarizeUploadedDocumentOutput> {
  return summarizeUploadedDocumentFlow(input);
}

const summarizeUploadedDocumentPrompt = ai.definePrompt({
  name: 'summarizeUploadedDocumentPrompt',
  input: {schema: SummarizeUploadedDocumentInputSchema},
  output: {schema: SummarizeUploadedDocumentOutputSchema},
  prompt: `You are an expert summarizer.  You will be given the content of a document, along with its type.  You will summarize the document, extracting the key points, and generate topic tags for the summary.

Document Type: {{{documentType}}}
Document Content:
{{{documentContent}}}

Summary:
{summary}

Topic Tags:
{topicTags}`,
});

const summarizeUploadedDocumentFlow = ai.defineFlow(
  {
    name: 'summarizeUploadedDocumentFlow',
    inputSchema: SummarizeUploadedDocumentInputSchema,
    outputSchema: SummarizeUploadedDocumentOutputSchema,
  },
  async input => {
    const {output} = await summarizeUploadedDocumentPrompt(input);
    return output!;
  }
);
