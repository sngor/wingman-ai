
'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, BrainCircuit, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { generateTestPrepQuestion, type TestPrepQuestionOutput } from '@/ai/flows/test-prep-flow';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';


const farAimData = [
  {
    id: 'far-91-3',
    title: '§ 91.3 Responsibility and authority of the pilot in command.',
    content: '(a) The pilot in command of an aircraft is directly responsible for, and is the final authority as to, the operation of that aircraft.\n(b) In an in-flight emergency requiring immediate action, the pilot in command may deviate from any rule of this part to the extent required to meet that emergency.\n(c) Each pilot in command who deviates from a rule under paragraph (b) of this section shall, upon the request of the Administrator, send a written report of that deviation to the Administrator.',
  },
  {
    id: 'far-91-103',
    title: '§ 91.103 Preflight action.',
    content: 'Each pilot in command shall, before beginning a flight, become familiar with all available information concerning that flight. This information must include—\n(a) For a flight under IFR or a flight not in the vicinity of an airport, weather reports and forecasts, fuel requirements, alternatives available if the planned flight cannot be completed, and any known traffic delays of which the pilot in command has been advised by ATC;\n(b) For any flight, runway lengths at airports of intended use, and the following takeoff and landing distance information...',
  },
];

type ExamType = 'Private Pilot' | 'Instrument Rating' | 'Commercial Pilot';

interface FlashcardProps {
    question?: string;
    answer?: string;
    isLoading: boolean;
}

function Flashcard({ question, answer, isLoading }: FlashcardProps) {
    const [isFlipped, setIsFlipped] = useState(false);

    useEffect(() => {
        setIsFlipped(false);
    }, [question]);
  
    if (isLoading) {
        return (
            <div className="flex h-56 w-full items-center justify-center rounded-lg border-2 border-dashed bg-muted/50">
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-8 w-8 animate-spin text-accent" />
                    <p>Generating question...</p>
                </div>
            </div>
        )
    }

    if (!question) {
        return (
             <div className="flex h-56 w-full items-center justify-center rounded-lg border-2 border-dashed bg-muted/50">
                <div className="flex flex-col items-center gap-2 text-muted-foreground text-center">
                    <BrainCircuit className="h-8 w-8 text-accent" />
                    <p>Select an exam and topic to generate a question.</p>
                </div>
            </div>
        )
    }

    return (
      <div className="[perspective:1000px] min-h-[14rem]" onClick={() => setIsFlipped(!isFlipped)}>
        <div className={cn("relative h-full w-full rounded-lg shadow-md transition-transform duration-500 [transform-style:preserve-3d]", isFlipped && "[transform:rotateY(180deg)]")}>
          <div className="absolute inset-0 flex items-center justify-center rounded-lg border bg-card p-6 text-center [backface-visibility:hidden]">
            <div>
              <p className="text-sm font-semibold text-muted-foreground">Question</p>
              <p className="mt-2 text-lg">{question}</p>
            </div>
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-lg border bg-secondary p-6 text-center [transform:rotateY(180deg)] [backface-visibility:hidden]">
             <div>
              <p className="text-sm font-semibold text-accent">Answer</p>
              <p className="mt-2 text-sm md:text-base">{answer}</p>
            </div>
          </div>
        </div>
      </div>
    );
}

export default function TrainingPage() {
    const [selectedExam, setSelectedExam] = useState<ExamType>('Private Pilot');
    const [topic, setTopic] = useState('Airspace');
    const [generatedQuestion, setGeneratedQuestion] = useState<TestPrepQuestionOutput | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    const handleGenerateQuestion = async () => {
        if (!topic) {
            toast({
                variant: 'destructive',
                title: 'Topic Required',
                description: 'Please enter a topic to generate a question.',
            });
            return;
        }

        setIsLoading(true);
        setGeneratedQuestion(null);

        try {
            const result = await generateTestPrepQuestion({ examType: selectedExam, topic });
            setGeneratedQuestion(result);
        } catch (error) {
            console.error("Failed to generate question:", error);
            toast({
                variant: 'destructive',
                title: 'Generation Failed',
                description: 'Could not generate a question at this time.',
            });
        } finally {
            setIsLoading(false);
        }
    };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Training &amp; Knowledge</CardTitle>
          <CardDescription>
            A comprehensive resource hub for student pilots and for continued professional development.
          </CardDescription>
        </CardHeader>
      </Card>
      
      <Tabs defaultValue="test-prep" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="far-aim">FAR/AIM Library</TabsTrigger>
          <TabsTrigger value="test-prep">AI Test Prep</TabsTrigger>
        </TabsList>
        <TabsContent value="far-aim" className="mt-6">
            <Card>
                <CardHeader>
                    <CardTitle>FAR/AIM &amp; Document Library</CardTitle>
                    <CardDescription>A searchable, digital version of the Federal Aviation Regulations and Aeronautical Information Manual.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="mb-6">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input placeholder="Search regulations & manuals..." className="pl-10" />
                        </div>
                         <p className="text-xs text-muted-foreground mt-2">Feature in development. Search is currently disabled.</p>
                    </div>
                    <Accordion type="single" collapsible className="w-full">
                        {farAimData.map((item) => (
                             <AccordionItem value={item.id} key={item.id}>
                                <AccordionTrigger>{item.title}</AccordionTrigger>
                                <AccordionContent>
                                    <pre className="whitespace-pre-line font-body text-sm">{item.content}</pre>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="test-prep" className="mt-6">
            <Card>
                <CardHeader>
                    <CardTitle>AI-Powered Test Prep</CardTitle>
                    <CardDescription>Generate practice questions for various FAA written exams on specific topics.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Exam</Label>
                                <Select onValueChange={(value) => setSelectedExam(value as ExamType)} defaultValue={selectedExam}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select an exam" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Private Pilot">Private Pilot</SelectItem>
                                        <SelectItem value="Instrument Rating">Instrument Rating</SelectItem>
                                        <SelectItem value="Commercial Pilot">Commercial Pilot</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="topic-input">Topic</Label>
                                <Input id="topic-input" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g., Weather" />
                            </div>
                        </div>
                        <Button onClick={handleGenerateQuestion} disabled={isLoading} className="w-full sm:w-auto">
                            {isLoading ? <Loader2 className="mr-2" /> : <BrainCircuit className="mr-2" />}
                            Generate Question
                        </Button>
                    </div>

                    <div className="max-w-2xl mx-auto">
                        <Flashcard question={generatedQuestion?.question} answer={generatedQuestion?.answer} isLoading={isLoading} />
                         <p className="text-center text-sm text-muted-foreground mt-4">Click card to flip. Generated questions may not always be accurate.</p>
                    </div>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
