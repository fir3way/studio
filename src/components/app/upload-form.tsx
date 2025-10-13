"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Loader2, FileUp, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  file: z
    .any()
    .refine((files) => files?.length === 1, "File is required.")
    .refine((files) => files?.[0]?.type === "text/plain", "Only .txt files are accepted.")
    .refine((files) => files?.[0]?.size <= 100 * 1024 * 1024, "Max file size is 100MB."),
});

type UploadFormProps = {
  onFileClean: (content: string) => void;
  isCleaning: boolean;
};

export default function UploadForm({ onFileClean, isCleaning }: UploadFormProps) {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const file = values.file[0];
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (!content) {
        toast({
            variant: "destructive",
            title: "File Read Error",
            description: "Could not read the content of the file.",
        });
        return;
      }
      onFileClean(content);
    };
    reader.onerror = () => {
        toast({
            variant: "destructive",
            title: "File Read Error",
            description: "An error occurred while reading the file.",
        });
    }
    reader.readAsText(file);
  };
  
  const fileRef = form.register("file");

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col md:flex-row items-start gap-4">
        <FormField
          control={form.control}
          name="file"
          render={({ field }) => (
            <FormItem className="w-full">
              <FormLabel className="sr-only">File Upload</FormLabel>
              <FormControl>
                <Input type="file" accept=".txt" {...fileRef} disabled={isCleaning} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isCleaning} className="w-full md:w-auto bg-primary hover:bg-primary/90 text-primary-foreground">
          {isCleaning ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Cleaning...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              Clean File
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}
