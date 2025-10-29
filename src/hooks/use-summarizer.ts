
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useToast } from './use-toast';

// Define a mock interface since the original import will be removed.
interface Summarizer {
  summarize(text: string): Promise<string>;
}
declare function createSummarizer(): Promise<Summarizer>;
declare function isSummarizerAvailable(): Promise<boolean>;


export function useSummarizer() {
  const [summarizer, setSummarizer] = useState<Summarizer | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isApiAvailable, setIsApiAvailable] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // This function now just checks for availability and sets the state.
    // It won't try to import or create a summarizer instance if the package isn't there.
    const checkApi = async () => {
      // In a real scenario with the package, we'd call `isSummarizerAvailable()`.
      // For this fix, we'll assume it's not available to prevent errors.
      setIsApiAvailable(false);
    };
    checkApi();
  }, []);

  const summarize = useCallback(
    async (textToSummarize: string) => {
      if (!isApiAvailable || !summarizer) {
        toast({
          variant: 'destructive',
          title: 'Summarizer Not Available',
          description: 'The on-device AI features are currently disabled.',
        });
        return;
      }
      if (!textToSummarize) return;

      setIsSummarizing(true);
      setSummary(null);
      try {
        const result = await summarizer.summarize(textToSummarize);
        setSummary(result);
      } catch (error) {
        console.error('Summarization failed:', error);
        toast({
          variant: 'destructive',
          title: 'Summarization Failed',
          description: 'Could not generate a summary for this text.',
        });
      } finally {
        setIsSummarizing(false);
      }
    },
    [summarizer, toast, isApiAvailable]
  );

  return {
    summarize,
    summary,
    isSummarizing,
    isApiAvailable,
  };
}
