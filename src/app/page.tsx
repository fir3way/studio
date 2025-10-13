"use client";

import { useState, useEffect, useRef } from "react";
import AppHeader from "@/components/app/header";
import UrlForm from "@/components/app/url-form";
import ProgressTracker from "@/components/app/progress-tracker";
import ResultsDisplay from "@/components/app/results-display";
import HistoryPanel from "@/components/app/history-panel";
import { crawlWebsite } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import LogPanel from "@/components/app/log-panel";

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
  const [logMessages, setLogMessages] = useState<string[]>([]);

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
    setLogMessages([]);

    try {
        const stream = await crawlWebsite(url);
        const reader = stream.getReader();
        const decoder = new TextDecoder();
        let aggregatedContent = "";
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
                    } else if(progressData.type === 'progress') {
                        setProgress(progressData.percentage);
                        setProgressText(progressData.text);
                        if (progressData.text.startsWith("Crawling:")) {
                            setCrawledPages(prev => prev + 1);
                        }
                    } else if (progressData.type === 'result') {
                        aggregatedContent = progressData.data.text;
                        crawledUrls = progressData.data.urls;
                    } else if (progressData.type === 'error') {
                        throw new Error(progressData.error);
                    }
                } catch (e) {
                    setLogMessages(prev => [...prev, `Warning: Could not parse progress chunk: ${line}`]);
                }
            }
        }

        const crawlResult = { 
            data: { text: aggregatedContent, urls: crawledUrls }, 
            error: null 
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
            status: "Completed",
            };
            setHistory((h) => [newHistoryItem, ...h]);
            toast({
            title: "Crawl Completed",
            description: `Successfully reaped ${url}.`,
            });
        } else {
             const finalMessage = "No data returned from crawl. The website might be blocking scrapers or the sitemap could be empty.";
             setLogMessages(prev => [...prev, `Error: ${finalMessage}`]);
             throw new Error(finalMessage);
        }

    } catch (error) {
        setProgress(100);
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
        setLogMessages(prev => [...prev, `Fatal Error: ${errorMessage}`]);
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
              <>
                <ProgressTracker
                  progress={progress}
                  progressText={progressText}
                  elapsedTime={elapsedTime}
                  crawledPages={crawledPages}
                  errors={errors}
                  isCrawling={isCrawling}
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
    </div>
  );
}
