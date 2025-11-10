import Header from '@/components/app/header';
import Summarizer from '@/components/app/summarizer';

export default function Home() {
  return (
    <div className="flex flex-col items-center min-h-screen bg-background text-foreground p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <Header />
        <main className="mt-8">
          <Summarizer />
        </main>
      </div>
    </div>
  );
}
