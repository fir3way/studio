"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import UrlForm from "@/components/app/url-form";
import UploadForm from "@/components/app/upload-form";

type CrawlSectionProps = {
  onCrawl: (url: string) => void;
  onFileClean: (content: string) => void;
  isProcessing: boolean;
};

export default function CrawlSection({ onCrawl, onFileClean, isProcessing }: CrawlSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Start Reaping</CardTitle>
        <CardDescription>Choose how you want to extract content.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="url" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="url">Crawl from URL</TabsTrigger>
            <TabsTrigger value="file">Clean from File</TabsTrigger>
          </TabsList>
          <TabsContent value="url">
            <p className="text-sm text-muted-foreground my-4">
              Enter a website URL or a sitemap.xml to begin the crawling and extraction process.
            </p>
            <UrlForm onCrawl={onCrawl} isCrawling={isProcessing} />
          </TabsContent>
          <TabsContent value="file">
            <p className="text-sm text-muted-foreground my-4">
              Upload a .txt file containing raw HTML to clean it and extract the main content.
            </p>
            <UploadForm onFileClean={onFileClean} isCleaning={isProcessing} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
