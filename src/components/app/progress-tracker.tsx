import * as React from "react";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AlertCircle, CheckCircle2, Clock, FileSearch } from "lucide-react";
import type { CrawlError } from "@/app/page";
import { ScrollArea } from "@/components/ui/scroll-area";

type ProgressTrackerProps = {
  progress: number;
  progressText: string;
  elapsedTime: number;
  crawledPages: number;
  errors: CrawlError[];
  isCrawling: boolean;
};

const StatCard = ({ icon, label, value }: { icon: React.ElementType, label: string, value: string | number }) => (
  <div className="flex items-start gap-4 p-4 rounded-lg bg-muted/50">
    <div className="p-2 bg-background rounded-md">
        {React.createElement(icon, { className: "h-6 w-6 text-primary" })}
    </div>
    <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold font-headline">{value}</p>
    </div>
  </div>
);

export default function ProgressTracker({
  progress,
  progressText,
  elapsedTime,
  crawledPages,
  errors,
  isCrawling
}: ProgressTrackerProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="animate-in fade-in-50 duration-500">
      <CardHeader>
        <CardTitle className="font-headline">{isCrawling ? 'Reaping in Progress...' : 'Reaping Complete'}</CardTitle>
        <CardDescription>
            {isCrawling ? 'The digital fields are being harvested. Please wait.' : 'The harvest is complete. See the results below.'}
        </CardDescription>
        {isCrawling && (
            <p className="text-sm text-destructive">
                Grandes blogs podem levar de 10 a 15 minutos para serem totalmente processados. A operação pode demorar um pouco para começar.
            </p>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Progress value={progress} className="w-full h-3" />
          <div className="flex justify-between items-center mt-2">
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              <FileSearch className="h-4 w-4" />
              <span className="truncate max-w-xs sm:max-w-md md:max-w-lg">{progressText}</span>
            </div>
            <p className="text-right text-sm font-semibold">{Math.round(progress)}%</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard icon={CheckCircle2} label="Pages Visited" value={crawledPages} />
            <StatCard icon={AlertCircle} label="Issues Found" value={errors.length} />
            <StatCard icon={Clock} label="Time Elapsed" value={formatTime(elapsedTime)} />
        </div>

        {errors.length > 0 && (
          <div>
            <h3 className="text-md font-semibold mb-2 font-headline">Crawling Issues</h3>
            <ScrollArea className="h-40 w-full rounded-md border p-2">
                <div className="space-y-2">
                    {errors.map((error, index) => (
                        <div key={index} className="p-2 text-sm rounded-md bg-destructive/10">
                            <p className="font-semibold text-destructive">{error.status}: {error.message}</p>
                            <p className="text-muted-foreground truncate">{error.url}</p>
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
