# Article Insights AI

This is a Next.js application built with Firebase Studio that acts as an autonomous research agent for summarizing articles.

The app allows you to:
- Summarize articles from a URL.
- Upload and summarize documents (.txt, with experimental support for .pdf and .doc/docx).
- View generated summaries with automatically extracted topic tags.
- Download summaries as text files.

## Getting Started

To get started, run the development server:

```bash
npm run dev
```

Then, open [http://localhost:9002](http://localhost:9002) in your browser.

The main application logic is in `src/app/page.tsx` and the components under `src/components/app`. The AI flows are located in `src/ai/flows`.
