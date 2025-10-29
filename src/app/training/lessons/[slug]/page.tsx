
'use client';

import { useParams } from 'next/navigation';
import { pilotLessons } from '@/lib/lessons';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Link from 'next/link';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LessonPage() {
  const params = useParams();
  const { slug } = params;

  const lesson = pilotLessons.find((l) => l.id === slug);

  if (!lesson) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center">
        <Card className="max-w-lg">
            <CardHeader>
                <CardTitle>Lesson Not Found</CardTitle>
                <CardDescription>The lesson you are looking for does not exist.</CardDescription>
            </CardHeader>
            <CardContent>
                <Button asChild>
                    <Link href="/training">
                        <ArrowLeft className="mr-2" />
                        Back to Training Hub
                    </Link>
                </Button>
            </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
        <Button asChild variant="outline">
            <Link href="/training">
                <ArrowLeft className="mr-2" />
                Back to All Lessons
            </Link>
        </Button>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-3xl">
            <BookOpen className="text-accent w-8 h-8" />
            {lesson.title}
          </CardTitle>
          <CardDescription className="text-lg">{lesson.description}</CardDescription>
        </CardHeader>
      </Card>

      <Accordion type="multiple" defaultValue={lesson.sections.map((s, i) => `section-${i}`)} className="space-y-4">
        {lesson.sections.map((section, index) => {
          const placeholder = section.imageId ? PlaceHolderImages.find(p => p.id === section.imageId) : null;
          return (
            <AccordionItem value={`section-${index}`} key={index} className="border-b-0 rounded-lg border overflow-hidden">
              <AccordionTrigger className="bg-muted/50 px-6 py-4 text-lg font-medium hover:bg-muted/80">
                {section.title}
              </AccordionTrigger>
              <AccordionContent className="p-6">
                <div className="prose prose-invert max-w-none prose-p:text-muted-foreground prose-headings:text-foreground">
                    <p>{section.content}</p>
                    {placeholder && (
                        <div className="relative aspect-video mt-6 w-full max-w-2xl mx-auto overflow-hidden rounded-lg border">
                             <Image
                                src={placeholder.imageUrl}
                                alt={placeholder.description}
                                fill
                                style={{ objectFit: 'cover' }}
                                data-ai-hint={placeholder.imageHint}
                            />
                        </div>
                    )}
                </div>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </div>
  );
}
