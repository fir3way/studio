import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Lightbulb, Upload, Link, Search } from "lucide-react";

export default function TutorialSection() {
  return (
    <Card className="animate-in fade-in-50 duration-500">
      <CardHeader>
        <div className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary"/>
            <CardTitle className="font-headline">How To Use Web Reaper</CardTitle>
        </div>
        <CardDescription>A quick guide to get you started.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-md font-semibold mb-2 font-headline flex items-center gap-2">
            <Search className="h-4 w-4" />
            1. Find a Sitemap
          </h3>
          <p className="text-sm text-muted-foreground mb-2">
            A sitemap is a file where a website lists its pages. It's the most efficient way to get all content. Here’s how to find one:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
            <li>Try common URLs like <code className="bg-muted p-1 rounded-sm">/sitemap.xml</code>, <code className="bg-muted p-1 rounded-sm">/sitemap_index.xml</code>, or <code className="bg-muted p-1 rounded-sm">/post-sitemap.xml</code>.</li>
            <li>Check the website's <code className="bg-muted p-1 rounded-sm">/robots.txt</code> file (e.g., <code className="bg-muted p-1 rounded-sm">example.com/robots.txt</code>). The sitemap location is often listed there.</li>
          </ul>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                 <h3 className="text-md font-semibold mb-2 font-headline flex items-center gap-2">
                    <Link className="h-4 w-4" />
                    2. Crawl From URL
                </h3>
                <p className="text-sm text-muted-foreground">
                    Use this to scrape a live website. Paste either a single page URL or a sitemap URL into the input field and click "Reap Website". The tool will visit the page(s), extract the content, and clean it for you.
                </p>
            </div>
            <div>
                 <h3 className="text-md font-semibold mb-2 font-headline flex items-center gap-2">
                    <Upload className="h-4 w-4" />
                    3. Clean From File
                </h3>
                <p className="text-sm text-muted-foreground">
                    If you already have a file with raw HTML content (e.g., from a previous crawl or a saved webpage), use this option. Upload your `.txt` file, and the tool will extract and clean the main content, just like with a live crawl.
                </p>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
