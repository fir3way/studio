"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Loader2, Swords } from "lucide-react";

const formSchema = z.object({
  url: z.string().url({ message: "Please provide a valid https:// URL to scrape." }).min(1, "URL cannot be empty."),
});

type UrlFormProps = {
  onCrawl: (url: string) => void;
  isCrawling: boolean;
};

export default function UrlForm({ onCrawl, isCrawling }: UrlFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      url: "https://moreplatesmoredates.com/post-sitemap.xml",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    onCrawl(values.url);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col md:flex-row items-start gap-4">
        <FormField
          control={form.control}
          name="url"
          render={({ field }) => (
            <FormItem className="w-full">
              <FormLabel className="sr-only">Website URL</FormLabel>
              <FormControl>
                <Input placeholder="https://example.com/sitemap.xml" {...field} disabled={isCrawling} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isCrawling} className="w-full md:w-auto bg-primary hover:bg-primary/90 text-primary-foreground">
          {isCrawling ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Scraping...
            </>
          ) : (
            <>
              <Swords className="mr-2 h-4 w-4" />
              Scrape Website
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}
