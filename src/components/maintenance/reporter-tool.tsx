'use client';

import { useState } from 'react';
import { automatedMaintenanceReport, type AutomatedMaintenanceReportOutput } from '@/ai/flows/automated-maintenance-reporter';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Mic, Loader2, FileText, HardHat } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// A dummy base64 encoded silent audio WAV file to simulate voice input
const DUMMY_AUDIO_DATA_URI = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

export function ReporterTool() {
  const [result, setResult] = useState<AutomatedMaintenanceReportOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  async function generateReport() {
    setLoading(true);
    setResult(null);
    try {
      // In a real app, you would capture audio from the microphone
      // and convert it to a data URI.
      const response = await automatedMaintenanceReport({
        voiceRecordingDataUri: DUMMY_AUDIO_DATA_URI,
      });
      setResult(response);
      toast({
        title: "Report Generated",
        description: "Maintenance write-up has been created.",
      });
    } catch (error) {
      console.error('Error generating maintenance report:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not generate maintenance report.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center p-8 bg-muted/50 rounded-lg border border-dashed flex flex-col items-center gap-4">
        <HardHat className="w-12 h-12 text-accent" />
        <p className="max-w-md mx-auto text-muted-foreground">
          Click the button to simulate recording a maintenance issue with your voice. The AI will generate a professional squawk report for the ground crew.
        </p>
        <Button onClick={generateReport} disabled={loading} size="lg" className={cn('btn-ai', loading && 'loading')}>
          {loading ? (
            <>
              <span className="shine-effect" />
              Generating Report...
            </>
          ) : (
            <>
              <Mic className="mr-2 h-4 w-4" />
              Simulate Voice Squawk
            </>
          )}
        </Button>
      </div>

      {loading && (
        <div className="mt-8 flex h-64 items-center justify-center rounded-lg border border-dashed">
          <div className="text-center text-muted-foreground">
            <Loader2 className="mx-auto mb-2 h-8 w-8 animate-spin" />
            <p>Generating maintenance write-up...</p>
          </div>
        </div>
      )}

      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><FileText className="text-accent" /> Generated Maintenance Report</CardTitle>
            <CardDescription>This report is ready to be sent to the maintenance crew.</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="whitespace-pre-wrap rounded-md bg-secondary p-4 font-code text-sm border">
              {result.maintenanceReport}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
