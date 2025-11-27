import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Terminal } from "lucide-react";

type LogPanelProps = {
  logMessages: string[];
};

export default function LogPanel({ logMessages }: LogPanelProps) {
  return (
    <Card className="animate-in fade-in-50 duration-500">
      <CardHeader>
         <div className="flex items-center gap-2">
            <Terminal className="h-5 w-5 text-primary"/>
            <CardTitle className="font-headline">Live Log</CardTitle>
        </div>
        <CardDescription>Real-time events from the scraping process.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-64 w-full rounded-md border bg-muted/30">
          <div className="p-4 font-mono text-sm">
            {logMessages.map((msg, index) => (
              <div key={index} className="whitespace-pre-wrap">
                <span className="text-primary mr-2">{`[${new Date().toLocaleTimeString()}]>`}</span>
                <span>{msg}</span>
              </div>
            ))}
             {logMessages.length === 0 && <p className="text-muted-foreground">Waiting for scrape to start...</p>}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
