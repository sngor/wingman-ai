import { InteractiveChecklist } from '@/components/checklists/interactive-checklist';
import { aircraftChecklists } from '@/lib/checklists';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

export default function ChecklistsPage() {
  const preflightChecklist = aircraftChecklists.find(c => c.id === 'c172-preflight');
  const takeoffChecklist = aircraftChecklists.find(c => c.id === 'c172-takeoff');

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
          <p className="text-muted-foreground">
            This section provides interactive checklists for a Cessna 172. You can tap or click each item to mark it as complete. The state is saved locally in your browser.
          </p>
        </CardContent>
      </Card>
      
      <Accordion type="single" collapsible defaultValue="item-1" className="w-full">
        {preflightChecklist && (
          <AccordionItem value="item-1">
            <AccordionTrigger className="text-lg font-medium">{preflightChecklist.title}</AccordionTrigger>
            <AccordionContent>
              <InteractiveChecklist checklist={preflightChecklist} />
            </AccordionContent>
          </AccordionItem>
        )}
        {takeoffChecklist && (
            <AccordionItem value="item-2">
                <AccordionTrigger className="text-lg font-medium">{takeoffChecklist.title}</AccordionTrigger>
                <AccordionContent>
                    <InteractiveChecklist checklist={takeoffChecklist} />
                </AccordionContent>
            </AccordionItem>
        )}
      </Accordion>
    </div>
  );
}
