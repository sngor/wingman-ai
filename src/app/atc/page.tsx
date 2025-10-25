import { CrossReferenceTool } from '@/components/atc/cross-reference-tool';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AtcPage() {
  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Live ATC Speech-to-Text &amp; Cross-Reference</CardTitle>
        <CardDescription>
          Provide your flight plan and simulate recording an ATC clearance. The AI will transcribe the audio, compare it to your plan, and highlight any discrepancies.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <CrossReferenceTool />
      </CardContent>
    </Card>
  );
}
