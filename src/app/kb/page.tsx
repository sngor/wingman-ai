
'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { knowledgeBaseArticles } from '@/lib/knowledge-base';
import { LifeBuoy, Search, FileText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function KnowledgeBasePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const kbImage = PlaceHolderImages.find(p => p.id === 'knowledge-base');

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
                    <LifeBuoy className="w-8 h-8 text-accent" />
                    Knowledge Base
                </CardTitle>
                <CardDescription>
                    Search for articles to learn more about Wingman AI's features.
                </CardDescription>
            </div>
        </div>
      </Card>
      
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          placeholder="Search articles..."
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
    </div>
  );
}
