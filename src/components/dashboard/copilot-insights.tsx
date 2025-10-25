'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AssistantForm } from '@/components/go-no-go/assistant-form';
import { CrossReferenceTool } from '@/components/atc/cross-reference-tool';
import { ReporterTool } from '@/components/maintenance/reporter-tool';

export function CopilotInsights() {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>C2P Co-Pilot</CardTitle>
        <CardDescription>
          Your suite of AI-powered analysis and reporting tools.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <Tabs defaultValue="go-no-go" className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="go-no-go">Go/No-Go</TabsTrigger>
            <TabsTrigger value="atc">ATC</TabsTrigger>
            <TabsTrigger value="maint">Maintenance</TabsTrigger>
          </TabsList>
          <TabsContent value="go-no-go" className="flex-1 overflow-y-auto mt-4">
            <AssistantForm />
          </TabsContent>
          <TabsContent value="atc" className="flex-1 overflow-y-auto mt-4">
            <CrossReferenceTool />
          </TabsContent>
          <TabsContent value="maint" className="flex-1 overflow-y-auto mt-4">
            <ReporterTool />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
