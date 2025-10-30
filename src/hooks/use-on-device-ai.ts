
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useToast } from './use-toast';
import { z } from 'zod';

// Define the expected AI capabilities on the window object
declare global {
    interface Window {
        ai: {
            canCreateGenericSession: () => Promise<'readily' | 'after-download' | 'no'>;
            createGenericSession: () => Promise<AIGenericSession>;
        }
    }
    interface AIGenericSession {
        prompt: (text: string) => Promise<string>;
    }
}

interface UseOnDeviceAiProps<T> {
    schema?: z.ZodType<T>;
}

// Custom hook for interacting with the on-device Prompt API
export function useOnDeviceAi<T>({ schema }: UseOnDeviceAiProps<T>) {
  const [session, setSession] = useState<AIGenericSession | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isApiAvailable, setIsApiAvailable] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Initialize the AI session when the component mounts
    const initializeSession = async () => {
      if (typeof window.ai?.canCreateGenericSession === 'function') {
        const availability = await window.ai.canCreateGenericSession();
        if (availability === 'no') {
          setIsApiAvailable(false);
          return;
        }

        setIsApiAvailable(true);
        if (availability === 'readily') {
          const instance = await window.ai.createGenericSession();
          setSession(instance);
        } else if (availability === 'after-download') {
          const instance = await window.ai.createGenericSession();
          setSession(instance);
        }
      } else {
        setIsApiAvailable(false);
      }
    };
    initializeSession();
  }, []);

  // Function to send a prompt to the AI and get a response
  const generate = useCallback(
    async (promptText: string): Promise<T | null> => {
      if (!isApiAvailable || !session) {
        toast({
          variant: 'destructive',
          title: 'On-Device AI Not Available',
          description: 'This feature is not supported by your browser or the model is not ready.',
        });
        return null;
      }

      setIsGenerating(true);
      try {
        const resultString = await session.prompt(promptText);
        
        // Clean the string if it's wrapped in markdown code blocks
        const cleanedString = resultString.replace(/^```json\n|```$/g, '').trim();
        
        const resultJson = JSON.parse(cleanedString);

        if (schema) {
            const parsed = schema.safeParse(resultJson);
            if (parsed.success) {
                return parsed.data;
            } else {
                console.error("On-device AI response failed Zod validation:", parsed.error);
                throw new Error("The AI returned data in an unexpected format.");
            }
        }

        return resultJson as T;

      } catch (error) {
        console.error('On-device AI generation failed:', error);
        toast({
          variant: 'destructive',
          title: 'Generation Failed',
          description: 'Could not generate a response from the on-device AI.',
        });
        return null;
      } finally {
        setIsGenerating(false);
      }
    },
    [session, toast, isApiAvailable, schema]
  );

  return {
    generate,
    isGenerating,
    isApiAvailable,
  };
}
