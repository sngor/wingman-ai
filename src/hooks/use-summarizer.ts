
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useToast } from './use-toast';

// Define the expected interfaces based on the on-device AI package.
interface Summarizer {
  summarize(text: string): Promise<string>;
}
declare global {
    interface Window {
        ai: {
            canCreateTextSummarizer: () => Promise<'readily' | 'after-download' | 'no'>;
            createTextSummarizer: () => Promise<Summarizer>;
        }
    }
}


export function useSummarizer() {
  const [summarizer, setSummarizer] = useState<Summarizer | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isApiAvailable, setIsApiAvailable] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // This function checks for API availability and creates the summarizer instance.
    const initializeSummarizer = async () => {
      // Check if the `window.ai` object and necessary methods are available.
      if (typeof window.ai?.canCreateTextSummarizer === 'function') {
        const availability = await window.ai.canCreateTextSummarizer();
        if (availability === 'no') {
          setIsApiAvailable(false);
          return;
        }

        setIsApiAvailable(true);
        // Only create the summarizer instance if it's readily available or after download.
        if (availability === 'readily') {
            const instance = await window.ai.createTextSummarizer();
            setSummarizer(instance);
        } else if (availability === 'after-download') {
            const instance = await window.ai.createTextSummarizer();
            setSummarizer(instance);
        }
      } else {
        setIsApiAvailable(false);
      }
    };
    initializeSummarizer();
  }, []);

  const summarize = useCallback(
    async (textToSummarize: string) => {
      if (!isApiAvailable) {
        toast({
          variant: 'destructive',
          title: 'Summarizer Not Available',
          description: 'The on-device AI features are not supported by your browser.',
        });
        return;
      }
       if (!summarizer) {
        toast({
          variant: 'destructive',
          title: 'Summarizer Not Ready',
          description: 'The AI model is still being prepared. Please try again shortly.',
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
