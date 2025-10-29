
'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { knowledgeBaseArticles } from '@/lib/knowledge-base';
import { LifeBuoy, Search, FileText, Library, Sparkles, Bot } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { farAimData } from '@/lib/far-aim';
import { useSummarizer } from '@/hooks/use-summarizer';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

function FarAimAccordionItem({ item }: { item: typeof farAimData[0] }) {
  const { summarize, summary, isSummarizing, isApiAvailable } = useSummarizer();
  const [isSummarized, setIsSummarized] = useState(false);

  const handleSummarize = () => {
    summarize(item.content);
    setIsSummarized(true);
  };

  return (
    <AccordionItem value={item.id} key={item.id}>
      <AccordionTrigger>{item.title}</AccordionTrigger>
      <AccordionContent className="space-y-4">
        <pre className="whitespace-pre-line font-body text-sm">{item.content}</pre>
        {isApiAvailable && (
          <div className="space-y-2 rounded-lg border bg-muted/30 p-4">
            {!isSummarized && (
              <Button onClick={handleSummarize} disabled={isSummarizing} size="sm" variant="secondary">
                {isSummarizing ? <Sparkles className="mr-2 animate-spin" /> : <Sparkles className="mr-2" />}
                {isSummarizing ? "Summarizing..." : "Summarize with On-Device AI"}
              </Button>
            )}
            {isSummarizing && <Skeleton className="h-16 w-full" />}
            {summary && (
              <div>
                <h4 className="font-semibold flex items-center gap-2"><Bot className="text-accent" /> AI Summary</h4>
                <p className="text-sm text-muted-foreground mt-2 italic">"{summary}"</p>
              </div>
            )}
          </div>
        )}
      </AccordionContent>
    </AccordionItem>
  );
}


export default function KnowledgeBasePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [farAimSearchTerm, setFarAimSearchTerm] = useState('');
  const kbImage = PlaceHolderImages.find(p => p.id === 'knowledge-base');
  const { isApiAvailable: isSummarizerApiAvailable } = useSummarizer();

  const filteredArticles = useMemo(() => {
    if (!searchTerm) {
      return knowledgeBaseArticles;
    }
    const lowercasedTerm = searchTerm.toLowerCase();
    return knowledgeBaseArticles.filter(
      (article) =>
        article.title.toLowerCase().includes(lowercasedTerm) ||
        article.content.toLowerCase().includes(lowercasedTerm) ||
        article.tags.some((tag) => tag.toLowerCase().includes(lowercasedTerm))
    );
  }, [searchTerm]);

  const filteredFarAimData = useMemo(() => {
    if (!farAimSearchTerm) return farAimData;
    const lowercasedTerm = farAimSearchTerm.toLowerCase();
    return farAimData.filter(item => 
        item.title.toLowerCase().includes(lowercasedTerm) ||
        item.content.toLowerCase().includes(lowercasedTerm)
    );
  }, [farAimSearchTerm]);


  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <div className="relative h-48 w-full">
            {kbImage && (
                 <Image
                    src={kbImage.imageUrl}
                    alt={kbImage.description}
                    fill
                    style={{ objectFit: 'cover' }}
                    data-ai-hint={kbImage.imageHint}
                    className="opacity-20"
                />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
            <div className="absolute bottom-0 left-0 p-6">
                <CardTitle className="text-3xl flex items-center gap-3">
                    <Library className="w-8 h-8 text-accent" />
                    Knowledge Base & Library
                </CardTitle>
                <CardDescription>
                    Search for articles, regulations, and reference materials.
                </CardDescription>
            </div>
        </div>
      </Card>
      
      <Tabs defaultValue="features">
        <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="features">App Features</TabsTrigger>
            <TabsTrigger value="far-aim">FAR/AIM Library</TabsTrigger>
        </TabsList>
        <TabsContent value="features" className="mt-6">
            <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                placeholder="Search feature articles..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            {filteredArticles.length > 0 ? (
                <Accordion type="single" collapsible className="w-full space-y-4">
                {filteredArticles.map((article) => {
                    const ArticleIcon = article.icon;
                    return (
                    <AccordionItem value={article.id} key={article.id} className="border-b-0 rounded-lg border overflow-hidden">
                        <AccordionTrigger className="bg-muted/30 p-4 text-left hover:bg-muted/50">
                            <div className="flex items-center gap-4">
                                <div className="p-2 bg-secondary rounded-md">
                                    <ArticleIcon className="w-6 h-6 text-accent" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold text-lg">{article.title}</h3>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                        {article.tags.map(tag => <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>)}
                                    </div>
                                </div>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="p-6">
                        <div className="prose prose-invert max-w-none prose-p:text-muted-foreground prose-headings:text-foreground prose-a:text-accent hover:prose-a:text-accent/80">
                            <p>{article.content}</p>
                        </div>
                        </AccordionContent>
                    </AccordionItem>
                    )
                })}
                </Accordion>
            ) : (
                <div className="flex h-40 flex-col items-center justify-center rounded-lg border-2 border-dashed bg-muted/50 text-center text-muted-foreground">
                <FileText className="h-8 w-8" />
                <p className="mt-2 font-semibold">No Articles Found</p>
                <p className="mt-1 text-sm">Try adjusting your search term.</p>
                </div>
            )}
        </TabsContent>
        <TabsContent value="far-aim" className="mt-6">
            <div className="mb-6 space-y-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                        placeholder="Search regulations & manuals..." 
                        className="pl-10"
                        value={farAimSearchTerm}
                        onChange={(e) => setFarAimSearchTerm(e.target.value)}
                        />
                </div>
                {!isSummarizerApiAvailable && (
                    <Alert variant="default" className="bg-blue-950/50 border-blue-400/30 text-blue-300">
                        <Sparkles className="h-4 w-4 !text-blue-400" />
                        <AlertTitle>On-Device AI Not Available</AlertTitle>
                        <AlertDescription>
                            Your browser does not support the built-in AI Summarizer API. Update to the latest Chrome to use this feature.
                        </AlertDescription>
                    </Alert>
                )}
            </div>
             {filteredFarAimData.length > 0 ? (
                <Accordion type="single" collapsible className="w-full">
                    {filteredFarAimData.map((item) => (
                        <FarAimAccordionItem item={item} key={item.id} />
                    ))}
                </Accordion>
            ) : (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-40 rounded-lg border-2 border-dashed bg-muted/50">
                    <FileText className="h-8 w-8 mb-2" />
                    <p className="font-semibold">No Results Found</p>
                    <p className="text-sm">Try adjusting your search term.</p>
                </div>
            )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
