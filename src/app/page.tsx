"use client";

import * as React from 'react';
import Header from '@/components/app/header';
import Summarizer from '@/components/app/summarizer';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <div className="flex flex-col items-center min-h-screen bg-background text-foreground p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <Header />
        <main className="mt-8">
          {isClient ? (
            <Summarizer />
          ) : (
            <div className="text-center p-8">
              <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
              <p className="mt-4 text-muted-foreground">Loading interactive components...</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}