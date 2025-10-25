import { ReporterTool } from '@/components/maintenance/reporter-tool';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function MaintenancePage() {
  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Automated Maintenance Reporter</CardTitle>
        <CardDescription>
          Simulate reporting a maintenance squawk with your voice. The AI will transcribe, categorize, and format a professional maintenance write-up for ground crews.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ReporterTool />
      </CardContent>
    </Card>
  );
}
