'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { liveATCSpeechToTextCrossReference, type LiveATCSpeechToTextCrossReferenceOutput } from '@/ai/flows/live-atc-speech-to-text-cross-reference';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, List, Mic, Loader2, FileCheck2 } from 'lucide-react';

const formSchema = z.object({
  flightPlan: z.string().min(20, { message: 'Please enter a valid flight plan.' }),
});

// A dummy base64 encoded silent audio WAV file
const DUMMY_AUDIO_DATA_URI = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

export function CrossReferenceTool() {
  const [result, setResult] = useState<LiveATCSpeechToTextCrossReferenceOutput | null>(null);
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      flightPlan: 'Departure: KLAX, Arrival: KSFO. Route: VNY J1 IRN J110 BFL J80 AVE. Altitude: 12,000 feet. Squawk: 4521.',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    try {
      const response = await liveATCSpeechToTextCrossReference({
        flightPlan: values.flightPlan,
        audioDataUri: DUMMY_AUDIO_DATA_URI,
      });
      setResult(response);
    } catch (error) {
      console.error('Error getting ATC cross-reference:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="flightPlan"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Current Flight Plan</FormLabel>
                <FormControl>
                  <Textarea placeholder="Enter your current flight plan details..." {...field} rows={5} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={loading}>
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Mic className="mr-2 h-4 w-4" />
            )}
            {loading ? 'Analyzing...' : 'Simulate ATC Clearance Recording'}
          </Button>
        </form>
      </Form>

      {loading && (
        <div className="mt-8 flex h-64 items-center justify-center rounded-lg border border-dashed">
          <div className="text-center text-muted-foreground">
            <Loader2 className="mx-auto mb-2 h-8 w-8 animate-spin" />
            <p>Transcribing and cross-referencing...</p>
          </div>
        </div>
      )}

      {result && (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><List className="text-accent"/> Transcription</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="italic">"{result.transcription}"</p>
            </CardContent>
          </Card>
          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><AlertTriangle /> Discrepancies</CardTitle>
            </CardHeader>
            <CardContent>
              {result.discrepancies.length > 0 ? (
                <ul className="list-disc space-y-2 pl-5">
                  {result.discrepancies.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground">No discrepancies found.</p>
              )}
            </CardContent>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><FileCheck2 className="text-accent" /> Confirmation Check</CardTitle>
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
