
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, RotateCw } from 'lucide-react';
import { cn } from '@/lib/utils';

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

const testPrepQuestions = {
  private: [
    { question: 'What is the minimum visibility for a private pilot to operate in Class G airspace during the day?', answer: '1 statute mile' },
    { question: 'What does the acronym "ARROW" stand for?', answer: 'Airworthiness Certificate, Registration Certificate, Radio Station License (international), Operating Limitations, Weight and Balance' },
  ],
  instrument: [
    { question: 'What are the required instruments for IFR flight?', answer: 'GRABCARDD: Generator/Alternator, Radios, Altimeter (sensitive), Ball (inclinometer), Clock, Attitude Indicator, Rate-of-turn Indicator, Directional Gyro, DME (above FL240).' },
    { question: 'When can you descend below the MDA or DA?', answer: 'All three conditions must be met: 1. The aircraft is continuously in a position from which a descent to a landing on the intended runway can be made at a normal rate of descent using normal maneuvers. 2. The flight visibility is not less than the visibility prescribed in the standard instrument approach being used. 3. At least one of the visual references for the intended runway is distinctly visible and identifiable to the pilot.' },
  ],
};

type ExamType = keyof typeof testPrepQuestions;

function Flashcard({ question, answer }: { question: string, answer: string }) {
    const [isFlipped, setIsFlipped] = useState(false);
  
    return (
      <div className="[perspective:1000px]" onClick={() => setIsFlipped(!isFlipped)}>
        <div className={cn("relative h-48 w-full rounded-lg shadow-md transition-transform duration-500 [transform-style:preserve-3d]", isFlipped && "[transform:rotateY(180deg)]")}>
          <div className="absolute inset-0 flex items-center justify-center rounded-lg border bg-card p-6 text-center [backface-visibility:hidden]">
            <div>
              <p className="text-sm font-semibold text-muted-foreground">Question</p>
              <p className="mt-2 text-lg">{question}</p>
            </div>
          </div>
          <div className="absolute inset-0 flex items-center justify-center rounded-lg border bg-secondary p-6 text-center [transform:rotateY(180deg)] [backface-visibility:hidden]">
             <div>
              <p className="text-sm font-semibold text-accent">Answer</p>
              <p className="mt-2">{answer}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

export default function TrainingPage() {
    const [selectedExam, setSelectedExam] = useState<ExamType>('private');
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

    const questions = testPrepQuestions[selectedExam];
    const currentQuestion = questions[currentQuestionIndex];

    const handleNextQuestion = () => {
        setCurrentQuestionIndex((prev) => (prev + 1) % questions.length);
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
          <TabsTrigger value="test-prep">Test Prep &amp; Flashcards</TabsTrigger>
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
                            <Input placeholder="Search regulations &amp; manuals..." className="pl-10" />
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
                    <CardTitle>Test Prep &amp; Flashcards</CardTitle>
                    <CardDescription>Study guides and practice questions for various FAA written exams.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <Select onValueChange={(value) => {
                            setSelectedExam(value as ExamType);
                            setCurrentQuestionIndex(0);
                        }} defaultValue={selectedExam}>
                            <SelectTrigger className="w-full sm:w-[240px]">
                                <SelectValue placeholder="Select an exam" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="private">Private Pilot Written</SelectItem>
                                <SelectItem value="instrument">Instrument Rating Written</SelectItem>
                            </SelectContent>
                        </Select>
                        <Button onClick={handleNextQuestion} variant="outline">
                            <RotateCw className="mr-2" /> Next Question
                        </Button>
                    </div>

                    <div className="max-w-xl mx-auto">
                        <Flashcard question={currentQuestion.question} answer={currentQuestion.answer} />
                        <p className="text-center text-sm text-muted-foreground mt-4">Click card to flip</p>
                    </div>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
