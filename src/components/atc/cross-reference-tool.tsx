
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { liveATCSpeechToTextCrossReference, type LiveATCSpeechToTextCrossReferenceOutput } from '@/ai/flows/live-atc-speech-to-text-cross-reference';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, List, Mic, Loader2, FileCheck2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const formSchema = z.object({
  flightPlan: z.string().min(20, { message: 'Please enter a valid flight plan.' }),
});

// A dummy base64 encoded silent audio WAV file to simulate voice input
const DUMMY_AUDIO_DATA_URI = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

// A simulated ATC clearance that will create a discrepancy with the default flight plan.
const SIMULATED_ATC_CLEARANCE_PROMPT_OVERRIDE = `You will act as an ATC controller. Respond with the following clearance verbatim: "November one two three alpha bravo, cleared to the Seattle-Tacoma airport via the JEMMA2 departure, then as filed. Climb and maintain six thousand feet. Squawk three four two two."`;


export function CrossReferenceTool() {
  const [result, setResult] = useState<LiveATCSpeechToTextCrossReferenceOutput | null>(null);
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      flightPlan: 'Departure: KSEA, Arrival: KPAE. Route: JEMMA2.JEMMA, V495, PAE. Altitude: 8,000 feet. Squawk: 3421.',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    try {
      // In a real app, you would get the audio from the user's microphone.
      // Here, we simulate a response that would mismatch the default flight plan by overriding the prompt.
      const response = await liveATCSpeechToTextCrossReference({
        flightPlan: values.flightPlan,
        audioDataUri: DUMMY_AUDIO_DATA_URI, 
        // prompt: SIMULATED_ATC_CLEARANCE_PROMPT_OVERRIDE
      });
      setResult(response);
    } catch (error) {
      console.error('Error getting ATC cross-reference:', error);
      // You could show a toast notification to the user here
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="flightPlan"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Current Flight Plan</FormLabel>
                <FormControl>
                  <Textarea placeholder="Enter your current flight plan details..." {...field} rows={5} className="font-mono"/>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <Button type="submit" disabled={loading} className={cn('w-full btn-ai', loading && 'loading')}>
                <span className="shine-effect" />
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Mic className="mr-2 h-4 w-4" />
                )}
                {loading ? 'Analyzing...' : 'Simulate ATC Clearance Analysis'}
          </Button>
        </form>
      </Form>

      {loading && (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card className="skeleton-ai-gradient">
                <CardHeader>
                    <Skeleton className="h-6 w-3/4 bg-background/30" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-4 w-full bg-background/30" />
                    <Skeleton className="h-4 w-5/6 mt-2 bg-background/30" />
                </CardContent>
            </Card>
            <Card className="skeleton-ai-gradient">
                 <CardHeader>
                    <Skeleton className="h-6 w-3/4 bg-background/30" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-4 w-full bg-background/30" />
                </CardContent>
            </Card>
        </div>
      )}

      {result && (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><List className="text-accent"/> Transcription</CardTitle>
            </CardHeader>
            <CardContent>
              <blockquote className="border-l-2 pl-4 italic">"{result.transcription}"</blockquote>
            </CardContent>
          </Card>
          <Card className={result.discrepancies.length > 0 ? "border-destructive" : "border-green-500"}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><AlertTriangle className={result.discrepancies.length > 0 ? "text-destructive" : "text-green-500"}/> Discrepancies</CardTitle>
            </CardHeader>
            <CardContent>
              {result.discrepancies.length > 0 ? (
                <ul className="list-disc space-y-2 pl-5 text-destructive">
                  {result.discrepancies.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-green-500">No discrepancies found. Clearance matches flight plan.</p>
              )}
            </CardContent>
          </Card>
          <Card className="lg:col-span-2 bg-secondary">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><FileCheck2 className="text-accent" /> Pilot Readback Confirmation</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-medium">{result.confirmationCheck}</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
