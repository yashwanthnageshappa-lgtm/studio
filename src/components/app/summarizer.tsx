"use client";

import * as React from 'react';
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Loader2, FileUp, Search } from 'lucide-react';

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { summarizeUrlAction, summarizeFileAction, type SummaryResult } from '@/app/actions';
import SummaryCard from './summary-card';
import { Card, CardContent } from '../ui/card';

const articleNameSchema = z.object({
  articleName: z.string().min(1, { message: "Please enter an article name." }),
})

const fileSchema = z.object({
  file: z.custom<FileList>().refine(files => files?.length > 0, 'File is required.'),
})

export default function Summarizer() {
  const [summaries, setSummaries] = React.useState<SummaryResult[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();

  const articleNameForm = useForm<z.infer<typeof articleNameSchema>>({
    resolver: zodResolver(articleNameSchema),
    defaultValues: { articleName: "" },
  });

  const fileForm = useForm<z.infer<typeof fileSchema>>({
    resolver: zodResolver(fileSchema),
  });
  
  const fileRef = fileForm.register("file");

  async function onArticleNameSubmit(values: z.infer<typeof articleNameSchema>) {
    setIsLoading(true);
    try {
      const result = await summarizeUrlAction(values.articleName);
      setSummaries(prev => [result, ...prev]);
      articleNameForm.reset();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      toast({
        variant: "destructive",
        title: "Summarization Failed",
        description: errorMessage,
      });
    }
    setIsLoading(false);
  }

  async function onFileSubmit() {
    const fileList = fileForm.getValues("file");
    if (!fileList || fileList.length === 0) {
      fileForm.setError("file", { type: "manual", message: "Please select a file to summarize." });
      return;
    }
    
    const file = fileList[0];
    const reader = new FileReader();

    setIsLoading(true);

    reader.onload = async () => {
      const fileContent = reader.result as string;
      const fileType = file.name.split('.').pop()?.toUpperCase() ?? '';

      try {
        const result = await summarizeFileAction(file.name, fileType, fileContent);
        setSummaries(prev => [result, ...prev]);
        fileForm.reset();
      } catch (error) {
         const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
         toast({
           variant: "destructive",
           title: "Summarization Failed",
           description: errorMessage,
         });
      }
      setIsLoading(false);
    };

    reader.onerror = () => {
      toast({
        variant: "destructive",
        title: "File Reading Error",
        description: "Could not read the selected file.",
      });
      setIsLoading(false);
    };

    reader.readAsDataURL(file);
  }

  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardContent className="p-6">
          <Tabs defaultValue="articleName" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-secondary mb-6">
              <TabsTrigger value="articleName"><Search className="mr-2" />From Article Name</TabsTrigger>
              <TabsTrigger value="file"><FileUp className="mr-2" />From File</TabsTrigger>
            </TabsList>
            <TabsContent value="articleName">
              <Form {...articleNameForm}>
                <form onSubmit={articleNameForm.handleSubmit(onArticleNameSubmit)} className="space-y-4">
                  <FormField
                    control={articleNameForm.control}
                    name="articleName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="sr-only">Article Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. 'The History of Artificial Intelligence'" {...field} disabled={isLoading} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? <Loader2 className="animate-spin" /> : "Generate Summary"}
                  </Button>
                </form>
              </Form>
            </TabsContent>
            <TabsContent value="file">
              <Form {...fileForm}>
                <form onSubmit={fileForm.handleSubmit(onFileSubmit)} className="space-y-4">
                  <FormField
                    control={fileForm.control}
                    name="file"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="sr-only">Upload Document</FormLabel>
                        <FormControl>
                          <Input type="file" accept=".txt,.pdf,.doc,.docx" {...fileRef} disabled={isLoading} />
                        </FormControl>
                        <FormDescription>
                          Supported: .txt. Experimental: .pdf, .doc, .docx.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? <Loader2 className="animate-spin" /> : "Generate Summary"}
                  </Button>
                </form>
              </Form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      
      {isLoading && summaries.length === 0 && (
        <div className="text-center p-8">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">Generating your first insight... this may take a moment.</p>
        </div>
      )}

      <div className="space-y-6">
        {summaries.map(summary => (
          <SummaryCard key={summary.id} {...summary} />
        ))}
      </div>
    </div>
  );
}
