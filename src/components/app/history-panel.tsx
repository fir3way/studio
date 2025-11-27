import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { History, CheckCircle2, XCircle } from "lucide-react";
import type { CrawlHistoryItem } from "@/app/page";
import { ScrollArea } from "@/components/ui/scroll-area";

type HistoryPanelProps = {
  history: CrawlHistoryItem[];
};

export default function HistoryPanel({ history }: HistoryPanelProps) {
  return (
    <Card className="sticky top-20">
      <CardHeader>
        <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary"/>
            <CardTitle className="font-headline">Scrape History</CardTitle>
        </div>
        <CardDescription>A log of your previous scraping sessions.</CardDescription>
      </CardHeader>
      <CardContent>
        {history.length > 0 ? (
          <ScrollArea className="h-[calc(100vh-20rem)]">
            <div className="space-y-4">
              {history.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/50">
                  <div className="flex-1 truncate">
                    <p className="font-semibold truncate">{item.url}</p>
                    <p className="text-xs text-muted-foreground">{item.date}</p>
                  </div>
                  <Badge variant={item.status === 'Completed' ? 'default' : 'destructive'} className="flex-shrink-0 bg-opacity-80">
                    {item.status === 'Completed' ? <CheckCircle2 className="mr-1 h-3 w-3"/> : <XCircle className="mr-1 h-3 w-3"/>}
                    {item.status}
                  </Badge>
                </div>
              ))}
            </div>
          </ScrollArea>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-64">
            <History className="h-10 w-10 text-muted-foreground mb-4"/>
            <p className="font-semibold">No History Yet</p>
            <p className="text-sm text-muted-foreground">Start scraping a website to see your history here.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
