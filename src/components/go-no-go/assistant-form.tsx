
'use client';

import { useState } from 'react';
import { z } from 'zod';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { GoNoGoForm } from './go-no-go-form';
import { GoNoGoResults } from './go-no-go-results';
import { useGoNoGoAssistant, type GoNoGoFormValues } from '@/hooks/use-go-no-go-assistant';
import type { FlightRiskOutput } from '@/ai/flows/adaptive-go-no-go-assistant';

export function AssistantForm() {
  const [result, setResult] = useState<FlightRiskOutput | null>(null);
  
  const {
    analyze,
    isAnalyzing,
    isFetching,
  } = useGoNoGoAssistant({
    onAnalysisComplete: (res) => setResult(res)
  });

  const loading = isAnalyzing || isFetching;

  const handleSubmit = async (values: GoNoGoFormValues) => {
    setResult(null);
    await analyze(values);
  };

  return (
    <div className="grid grid-cols-1 gap-6">
      <GoNoGoForm 
        isAnalyzing={isAnalyzing}
        isFetching={isFetching}
        onSubmit={handleSubmit}
      />

      <div className="space-y-6">
        {loading && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <Card className="skeleton-ai-gradient">
                    <CardHeader><Skeleton className="h-6 w-24 bg-background/30" /></CardHeader>
                    <CardContent className="flex items-center justify-center h-40">
                        <Skeleton className="h-32 w-32 rounded-full bg-background/30" />
                    </CardContent>
                </Card>
                 <Card className="skeleton-ai-gradient">
                    <CardHeader><Skeleton className="h-6 w-32 bg-background/30" /></CardHeader>
                    <CardContent className="flex flex-col items-center justify-center text-center h-40">
                       <p className="text-muted-foreground">Analyzing...</p>
                    </CardContent>
                </Card>
            </div>
            <Card className="skeleton-ai-gradient">
                <CardHeader>
                    <Skeleton className="h-6 w-48 bg-background/30" />
                    <Skeleton className="h-4 w-full mt-2 bg-background/30" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-5 w-5/6 bg-background/30" />
                    <Skeleton className="h-5 w-4/6 bg-background/30" />
                    <Skeleton className="h-5 w-5/6 bg-background/30" />
                </CardContent>
            </Card>
          </div>
        )}
        {result && <GoNoGoResults result={result} />}
      </div>
    </div>
  );
}
