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
    setElapsedTime(0);
    setCrawledPages(0);
    setErrors([]);
    setResult(null);
    setCurrentUrl(url);

    const totalPages = url.endsWith('.xml') ? 268 : (Math.floor(Math.random() * 100) + 50);
    const duration = url.endsWith('.xml') ? 268 * 50 : 5000;
    const interval = duration / totalPages;

    const progressInterval = setInterval(() => {
      setProgress((p) => {
        const newProgress = p + 100 / totalPages;
        return newProgress > 100 ? 100 : newProgress;
      });
      setCrawledPages((c) => c + 1);

      if (Math.random() < 0.05) {
        setErrors((e) => [
          ...e,
          {
            url: `${url}/page-${crawledPages + 1}`,
            status: 500,
            message: "Internal Server Error",
          },
        ]);
      }
    }, interval);

    try {
      const crawlResult = await crawlWebsite(url);
      
      clearInterval(progressInterval);
      setProgress(100);

      if (crawlResult.error) {
        throw new Error(crawlResult.error);
      }
      if (crawlResult.data) {
        setResult(crawlResult.data);
      }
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
    } catch (error) {
      clearInterval(progressInterval);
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
