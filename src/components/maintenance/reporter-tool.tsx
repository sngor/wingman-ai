'use client';

import { useState } from 'react';
import { automatedMaintenanceReport, type AutomatedMaintenanceReportOutput } from '@/ai/flows/automated-maintenance-reporter';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mic, Loader2, FileText } from 'lucide-react';

// A dummy base64 encoded silent audio WAV file
const DUMMY_AUDIO_DATA_URI = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

export function ReporterTool() {
  const [result, setResult] = useState<AutomatedMaintenanceReportOutput | null>(null);
  const [loading, setLoading] = useState(false);

  async function generateReport() {
    setLoading(true);
    setResult(null);
    try {
      const response = await automatedMaintenanceReport({
        voiceRecordingDataUri: DUMMY_AUDIO_DATA_URI,
      });
      setResult(response);
    } catch (error) {
      console.error('Error generating maintenance report:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-center">
        <Button onClick={generateReport} disabled={loading} size="lg">
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Mic className="mr-2 h-4 w-4" />
          )}
          {loading ? 'Generating Report...' : 'Simulate Voice Squawk'}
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
          </CardHeader>
          <CardContent>
            <pre className="whitespace-pre-wrap rounded-md bg-secondary p-4 font-code text-sm">
              {result.maintenanceReport}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
