
import { InteractiveChecklist } from '@/components/checklists/interactive-checklist';
import { aircraftChecklists } from '@/lib/checklists';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Plane } from 'lucide-react';

export default function ChecklistsPage() {
  return (
    <div className="space-y-6">
       <Card>
        <CardHeader>
          <CardTitle>Interactive Checklists</CardTitle>
          <CardDescription>
            Customizable, interactive checklists for every phase of flight. Never miss a step.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-4 rounded-lg border bg-muted/30 p-4">
              <Plane className="h-8 w-8 text-accent flex-shrink-0 mt-1" />
              <div className="space-y-1">
                <h3 className="font-semibold">Cessna 172 Skyhawk</h3>
                <p className="text-sm text-muted-foreground">
                    This section provides interactive checklists for a Cessna 172. Tap each item to mark it as complete. Your progress is saved in your browser.
                </p>
              </div>
          </div>
        </CardContent>
      </Card>
      
      <Accordion type="multiple" defaultValue={['group-0']} className="w-full space-y-4">
        {aircraftChecklists.map((group, index) => (
          <AccordionItem key={group.id} value={`group-${index}`} className="border-b-0 rounded-lg border overflow-hidden">
            <AccordionTrigger className="bg-muted/50 px-6 py-4 text-lg font-medium hover:bg-muted/80">
              {group.title}
            </AccordionTrigger>
            <AccordionContent className="p-4 md:p-6">
              <Accordion type="single" collapsible className="w-full space-y-2">
                {group.checklists.map((checklist, checklistIndex) => (
                  <AccordionItem key={checklist.id} value={`checklist-${checklistIndex}`} className="border-b-0 rounded-lg border">
                    <AccordionTrigger className="px-4 text-base">
                      {checklist.title}
                    </AccordionTrigger>
                    <AccordionContent className="px-4">
                      <InteractiveChecklist checklist={checklist} />
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
