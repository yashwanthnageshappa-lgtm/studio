import { BrainCircuit } from 'lucide-react';

export default function Header() {
  return (
    <header className="text-center">
      <div className="inline-flex items-center gap-3 sm:gap-4">
        <BrainCircuit className="h-10 w-10 sm:h-12 sm:w-12 text-primary" />
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-headline font-bold text-primary tracking-tight">
          Article Insights AI
        </h1>
      </div>
      <p className="mt-4 max-w-2xl mx-auto text-base sm:text-lg text-muted-foreground">
        Your autonomous agent for reading and summarizing articles. Paste a URL or upload a document to get the key insights, fast.
      </p>
    </header>
  );
}
