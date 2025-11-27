'use client';

import { useState, useEffect, useCallback } from 'react';
import AppHeader from '@/components/app/header';
import CrawlSection from '@/components/app/crawl-section';
import ProgressTracker from '@/components/app/progress-tracker';
import ResultsDisplay from '@/components/app/results-display';
import HistoryPanel from '@/components/app/history-panel';
import { crawlWebsite } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import LogPanel from '@/components/app/log-panel';
import TutorialSection from '@/components/app/tutorial-section';
import { useUser } from '@/firebase';
import AuthDialog from '@/components/auth/auth-dialog';

export type CrawlResult = {
  text: string;
  urls: string[];
};

export type CrawlError = {
  url: string;
  status: number;
  message: string;
};

export type CrawlHistoryItem = {
  id: string;
  url: string;
  date: string;
  status: 'Completed' | 'Failed';
};

export default function Home() {
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState('');
  const [elapsedTime, setElapsedTime] = useState(0);
  const [crawledPages, setCrawledPages] = useState(0);
  const [errors, setErrors] = useState<CrawlError[]>([]);
  const [result, setResult] = useState<CrawlResult | null>(null);
  const [history, setHistory] = useState<CrawlHistoryItem[]>([]);
  const [logMessages, setLogMessages] = useState<string[]>([]);
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);
  const [crawlUrl, setCrawlUrl] = useState<string | null>(null);

  const { user } = useUser();

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isProcessing) {
      timer = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isProcessing]);
  
  const executeCrawl = useCallback(async (url: string) => {
    setIsProcessing(true);
    setProgress(0);
    setProgressText('Initializing...');
    setElapsedTime(0);
    setCrawledPages(0);
    setErrors([]);
    setResult(null);
    setLogMessages([]);

    try {
      const stream = await crawlWebsite(url);
      const reader = stream.getReader();
      const decoder = new TextDecoder();
      let aggregatedContent = '';
      let crawledUrls: string[] = [];

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(line => line.trim() !== '');

        for (const line of lines) {
          try {
            const progressData = JSON.parse(line);

            if (progressData.type === 'log') {
              setLogMessages(prev => [...prev, progressData.message]);
            } else if (progressData.type === 'progress') {
              setProgress(progressData.percentage);
              setProgressText(progressData.text);
              if (
                progressData.text.startsWith('Crawling:') ||
                progressData.text.startsWith('Scraping:')
              ) {
                setCrawledPages(prev => prev + 1);
              }
            } else if (progressData.type === 'result') {
              aggregatedContent = progressData.data.text;
              crawledUrls = progressData.data.urls;
            } else if (progressData.type === 'error') {
              throw new Error(progressData.error);
            }
          } catch (e) {
            setLogMessages(prev => [
              ...prev,
              `Warning: Could not parse progress chunk: ${line}`,
            ]);
          }
        }
      }

      const crawlResult = {
        data: { text: aggregatedContent, urls: crawledUrls },
        error: null,
      };

      setProgress(100);

      if (crawlResult.error) {
        throw new Error(crawlResult.error);
      }

      if (crawlResult.data && crawlResult.data.text) {
        setResult(crawlResult.data);
        setCrawledPages(crawlResult.data.urls.length);
        const newHistoryItem: CrawlHistoryItem = {
          id: new Date().toISOString(),
          url,
          date: new Date().toLocaleString(),
          status: 'Completed',
        };
        setHistory(h => [newHistoryItem, ...h]);
        toast({
          title: 'Scrape Completed',
          description: `Successfully scraped ${url}.`,
        });
      } else {
        const finalMessage =
          'No data returned from scrape. The website might be blocking scrapers, the sitemap could be empty, or the content could not be processed.';
        setLogMessages(prev => [...prev, `Error: ${finalMessage}`]);
        throw new Error(finalMessage);
      }
    } catch (error) {
      setProgress(100);
      const errorMessage =
        error instanceof Error ? error.message : 'An unknown error occurred.';
      setLogMessages(prev => [...prev, `Fatal Error: ${errorMessage}`]);
      toast({
        variant: 'destructive',
        title: 'Scrape Failed',
        description: errorMessage,
      });
      const newHistoryItem: CrawlHistoryItem = {
        id: new Date().toISOString(),
        url,
        date: new Date().toLocaleString(),
        status: 'Failed',
      };
      setHistory(h => [newHistoryItem, ...h]);
    } finally {
      setIsProcessing(false);
      setCrawlUrl(null);
    }
  }, [toast]);
  
  // Effect to run crawl after successful login
  useEffect(() => {
    if (user && crawlUrl) {
      executeCrawl(crawlUrl);
    }
  }, [user, crawlUrl, executeCrawl]);


  const handleCrawl = async (url: string) => {
    if (user) {
      executeCrawl(url);
    } else {
      setCrawlUrl(url); // Save the url to be crawled after login
      setIsAuthDialogOpen(true);
    }
  };

  const handleLoginSuccess = () => {
    setIsAuthDialogOpen(false);
    toast({ title: "Login Successful", description: "You can now start scraping." });
    // The useEffect will trigger the crawl
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <AppHeader onSignInClick={() => setIsAuthDialogOpen(true)} />
      <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
        <div className="grid gap-12 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-8">
            <CrawlSection onCrawl={handleCrawl} isProcessing={isProcessing} />
            <TutorialSection />
            {(isProcessing || result) && (
              <>
                <ProgressTracker
                  progress={progress}
                  progressText={progressText}
                  elapsedTime={elapsedTime}
                  crawledPages={crawledPages}
                  errors={errors}
                  isCrawling={isProcessing}
                />
                <LogPanel logMessages={logMessages} />
              </>
            )}
            {result && <ResultsDisplay result={result} />}
          </div>
          <div className="lg:col-span-1">
            <HistoryPanel history={history} />
          </div>
        </div>
      </main>
      <AuthDialog 
        open={isAuthDialogOpen}
        onOpenChange={setIsAuthDialogOpen}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}
