"use client";

import { useState, useEffect } from "react";
import AppHeader from "@/components/app/header";
import UrlForm from "@/components/app/url-form";
import ProgressTracker from "@/components/app/progress-tracker";
import ResultsDisplay from "@/components/app/results-display";
import HistoryPanel from "@/components/app/history-panel";
import { crawlWebsite } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";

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
  status: "Completed" | "Failed";
};

export default function Home() {
  const { toast } = useToast();
  const [isCrawling, setIsCrawling] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [elapsedTime, setElapsedTime] = useState(0);
  const [crawledPages, setCrawledPages] = useState(0);
  const [errors, setErrors] = useState<CrawlError[]>([]);
  const [result, setResult] = useState<CrawlResult | null>(null);
  const [history, setHistory] = useState<CrawlHistoryItem[]>([]);
  const [currentUrl, setCurrentUrl] = useState("");

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isCrawling) {
      timer = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isCrawling]);

  const handleCrawl = async (url: string) => {
    setIsCrawling(true);
    setProgress(0);
    setProgressText("Initializing...");
    setElapsedTime(0);
    setCrawledPages(0);
    setErrors([]);
    setResult(null);
    setCurrentUrl(url);

    const onProgress = (progressData: { text: string; percentage: number }) => {
      setProgress(progressData.percentage);
      setProgressText(progressData.text);
      if (progressData.text.startsWith("Crawling:")) {
         setCrawledPages(prev => prev + 1);
      }
    };
    
    try {
      // The AbortController is a web API, but we're in a client component,
      // and we're not passing the signal to the server action, so this is fine.
      const abortController = new AbortController();
      const timeoutId = setTimeout(() => {
        abortController.abort();
      }, 300000); // 5 minute timeout

      // We can't pass the AbortSignal directly to server actions yet.
      // The action itself would need to handle timeouts.
      // This is a client-side safeguard.
      const crawlResult = await crawlWebsite(url, onProgress);
      clearTimeout(timeoutId);
      
      setProgress(100);

      if (crawlResult.error) {
        throw new Error(crawlResult.error);
      }

      if (crawlResult.data) {
        setResult(crawlResult.data);
        setCrawledPages(crawlResult.data.urls.length);
        const newHistoryItem: CrawlHistoryItem = {
          id: new Date().toISOString(),
          url,
          date: new Date().toLocaleString(),
          status: "Completed",
        };
        setHistory((h) => [newHistoryItem, ...h]);
        toast({
          title: "Crawl Completed",
          description: `Successfully reaped ${url}.`,
        });
      } else {
        throw new Error("No data returned from crawl.");
      }

    } catch (error) {
      setProgress(100);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      toast({
        variant: "destructive",
        title: "Crawl Failed",
        description: errorMessage,
      });
      const newHistoryItem: CrawlHistoryItem = {
        id: new Date().toISOString(),
        url,
        date: new Date().toLocaleString(),
        status: "Failed",
      };
      setHistory((h) => [newHistoryItem, ...h]);
    } finally {
      setIsCrawling(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <AppHeader />
      <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
        <div className="grid gap-12 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-8">
            <UrlForm onCrawl={handleCrawl} isCrawling={isCrawling} />
            {(isCrawling || result) && (
              <ProgressTracker
                progress={progress}
                progressText={progressText}
                elapsedTime={elapsedTime}
                crawledPages={crawledPages}
                errors={errors}
                isCrawling={isCrawling}
              />
            )}
            {result && <ResultsDisplay result={result} />}
          </div>
          <div className="lg:col-span-1">
            <HistoryPanel history={history} />
          </div>
        </div>
      </main>
    </div>
  );
}
