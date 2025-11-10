"use server";

import { z } from 'zod';
import { summarizeArticleFromUrl } from '@/ai/flows/summarize-article-from-url';
import { tagSummaryWithRelevantTopics } from '@/ai/flows/tag-summary-with-relevant-topics';
import { summarizeUploadedDocument } from '@/ai/flows/summarize-uploaded-document';

export type SummaryResult = {
  id: string;
  source: string;
  summary: string;
  topics: string[];
};

// Simple ID generator to avoid crypto dependency on edge runtimes.
const generateId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

const articleNameSchema = z.string().min(1, { message: "Please enter an article name." });

export async function summarizeUrlAction(articleName: string): Promise<SummaryResult> {
  const validatedArticleName = articleNameSchema.safeParse(articleName);
  if (!validatedArticleName.success) {
    throw new Error(validatedArticleName.error.errors[0].message);
  }

  try {
    const { summary, source } = await summarizeArticleFromUrl({ articleName: validatedArticleName.data });
    if (!summary) {
        throw new Error('Failed to generate summary.');
    }
    const { topics } = await tagSummaryWithRelevantTopics({ summary });

    return {
      id: generateId(),
      source,
      summary,
      topics: topics || [],
    };
  } catch (error) {
    console.error('Error in summarizeUrlAction:', error);
    throw new Error('Failed to process the article. The content might not be accessible or in a readable format.');
  }
}

export async function summarizeFileAction(fileName: string, fileType: string, fileContent: string): Promise<SummaryResult> {
    if (!fileName || !fileType || !fileContent) {
        throw new Error('Invalid file data provided.');
    }

    try {
        const { summary, topicTags } = await summarizeUploadedDocument({
            documentContent: fileContent,
            documentType: fileType,
        });

        if (!summary) {
            throw new Error('Failed to generate summary from file.');
        }
        
        return {
            id: generateId(),
            source: fileName,
            summary,
            topics: topicTags || [],
        };
    } catch (error) {
        console.error('Error in summarizeFileAction:', error);
        throw new Error('Failed to process the uploaded file. The file format may not be supported or the content could not be read.');
    }
}
