
'use client';

import Link from 'next/link';
import Image from 'next/image';
import type { Lesson } from '@/lib/lessons';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LessonCardProps {
  lesson: Lesson;
  className?: string;
}

export function LessonCard({ lesson, className }: LessonCardProps) {
  const imagePlaceholder = PlaceHolderImages.find(p => p.id === lesson.coverImageId);

  return (
    <Card className={cn("flex flex-col overflow-hidden transition-transform transform hover:-translate-y-1 hover:shadow-2xl", className)}>
      {imagePlaceholder && (
        <div className="relative aspect-video w-full overflow-hidden">
            <Image
                src={imagePlaceholder.imageUrl}
                alt={lesson.title}
                fill
                style={{ objectFit: 'cover' }}
                data-ai-hint={imagePlaceholder.imageHint}
            />
        </div>
      )}
      <CardHeader>
        <CardTitle>{lesson.title}</CardTitle>
        <CardDescription>{lesson.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow flex items-end">
        <Button asChild className="w-full">
          <Link href={`/training/lessons/${lesson.id}`}>
            Start Lesson <ArrowRight className="ml-2" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
