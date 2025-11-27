"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Download, Link as LinkIcon, FileText } from "lucide-react";
import type { CrawlResult } from "@/app/page";
import { ScrollArea } from "@/components/ui/scroll-area";

type ResultsDisplayProps = {
  result: CrawlResult;
};

export default function ResultsDisplay({ result }: ResultsDisplayProps) {
  const handleDownload = () => {
    const blob = new Blob([result.text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "scraped-content.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="animate-in fade-in-50 duration-500">
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div className="flex items-center gap-3">
                <FileText className="h-6 w-6 text-primary"/>
                <div>
                    <CardTitle className="font-headline">Extracted Content</CardTitle>
                    <CardDescription>The refined text from the scraped website.</CardDescription>
                </div>
            </div>
            <Button onClick={handleDownload} className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground shadow-md transition-all hover:shadow-lg focus:ring-2 focus:ring-offset-2 focus:ring-primary/50">
                <Download className="mr-2 h-4 w-4" />
                Download .txt
            </Button>
        </div>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div>
            <h3 className="text-md font-semibold mb-2 font-headline">Scraped Text</h3>
            <Textarea
                readOnly
                value={result.text}
                className="h-96 text-sm font-mono bg-muted/30"
                placeholder="No text was extracted."
            />
        </div>
        {result.urls.length > 0 && (
            <div>
                <h3 className="text-md font-semibold mb-2 font-headline flex items-center gap-2">
                    <LinkIcon className="h-4 w-4" />
                    Found URLs
                </h3>
                <ScrollArea className="h-40 w-full rounded-md border p-2">
                    <div className="space-y-2">
                    {result.urls.map((url, index) => (
                        <div key={index} className="p-2 text-sm rounded-md bg-muted/50 truncate">
                            <a href={url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{url}</a>
                        </div>
                    ))}
                    </div>
                </ScrollArea>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
