"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import UrlForm from "@/components/app/url-form";

type CrawlSectionProps = {
  onCrawl: (url: string) => void;
  isProcessing: boolean;
};

export default function CrawlSection({ onCrawl, isProcessing }: CrawlSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Start Scraping</CardTitle>
        <CardDescription>
          Enter a website URL or a sitemap.xml to begin the scraping and extraction process.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <UrlForm onCrawl={onCrawl} isCrawling={isProcessing} />
      </CardContent>
    </Card>
  );
}
