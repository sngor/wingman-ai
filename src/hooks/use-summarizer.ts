
'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  createSummarizer,
  isSummarizerAvailable,
  type Summarizer,
} from '@google-ai/prompt-api';
import { useToast } from './use-toast';

export function useSummarizer() {
  const [summarizer, setSummarizer] = useState<Summarizer | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isApiAvailable, setIsApiAvailable] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const checkAndCreate = async () => {
      if (await isSummarizerAvailable()) {
        setIsApiAvailable(true);
        try {
          const newSummarizer = await createSummarizer();
          setSummarizer(newSummarizer);
        } catch (e) {
          console.error('Failed to create summarizer:', e);
          setIsApiAvailable(false);
        }
      } else {
        setIsApiAvailable(false);
      }
    };
    checkAndCreate();
  }, []);

  const summarize = useCallback(
    async (textToSummarize: string) => {
      if (!summarizer) {
        toast({
          variant: 'destructive',
          title: 'Summarizer Not Ready',
          description: 'The on-device AI is not available or still loading.',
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
    [summarizer, toast]
  );

  return {
    summarize,
    summary,
    isSummarizing,
    isApiAvailable,
  };
}

    