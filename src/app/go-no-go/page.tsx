import { AssistantForm } from '@/components/go-no-go/assistant-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function GoNoGoPage() {
  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle>Adaptive Go/No-Go Assistant</CardTitle>
        <CardDescription>
          Enter flight details to receive a personalized risk assessment. The AI analyzes pilot data, weather, and other factors to provide a comprehensive go/no-go recommendation.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AssistantForm />
      </CardContent>
    </Card>
  );
}
