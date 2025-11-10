import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-article-from-url.ts';
import '@/ai/flows/tag-summary-with-relevant-topics.ts';
import '@/ai/flows/summarize-uploaded-document.ts';
import '@/services/search.ts';
