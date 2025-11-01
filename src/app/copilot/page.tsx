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
import { BrainCircuit } from 'lucide-react';

export default function CopilotPage() {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-3xl">
          <BrainCircuit className="text-accent h-8 w-8" />
          Wingman Co-Pilot
        </CardTitle>
        <CardDescription>
          Your suite of AI-powered analysis and reporting tools for every phase of flight.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col overflow-hidden">
        <Tabs defaultValue="go-no-go" className="flex-1 flex flex-col data-[state=active]:flex">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="go-no-go">Go/No-Go</TabsTrigger>
            <TabsTrigger value="atc">ATC Cross-Reference</TabsTrigger>
            <TabsTrigger value="maint">Maintenance</TabsTrigger>
          </TabsList>
          <div className="flex-1 overflow-y-auto mt-4 pr-2 -mr-2">
            <TabsContent value="go-no-go">
              <AssistantForm />
            </TabsContent>
            <TabsContent value="atc">
              <CrossReferenceTool />
            </TabsContent>
            <TabsContent value="maint">
              <ReporterTool />
            </TabsContent>
          </div>
        </Tabs>
      </CardContent>
    </Card>
  );
}
