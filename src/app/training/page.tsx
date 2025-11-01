'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { BrainCircuit, Loader2, BookOpen, Library, Search, Sparkles, FileText, Bot } from 'lucide-react';
import { cn } from '@/lib/utils';
import { generateTestPrepQuestion, type TestPrepQuestionOutput } from '@/ai/flows/test-prep-flow';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { InteractiveQuiz } from '@/components/training/interactive-quiz';
import { Skeleton } from '@/components/ui/skeleton';
import { pilotLessons } from '@/lib/lessons';
import { LessonCard } from '@/components/training/lesson-card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { farAimData } from '@/lib/far-aim';
import { useSummarizer } from '@/hooks/use-summarizer';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export type ExamType = 'Private Pilot' | 'Instrument Rating' | 'Commercial Pilot';

interface FlashcardProps {
    question?: string;
    answer?: string;
    isLoading: boolean;
}

function FarAimAccordionItem({ item }: { item: typeof farAimData[0] }) {
  const { summarize, summary, isSummarizing, isApiAvailable } = useSummarizer();
  const [isSummarized, setIsSummarized] = useState(false);

  const handleSummarize = () => {
    summarize(item.content);
    setIsSummarized(true);
  };

  return (
    <AccordionItem value={item.id} key={item.id}>
      <AccordionTrigger>{item.title}</AccordionTrigger>
      <AccordionContent className="space-y-4">
        <pre className="whitespace-pre-line font-code text-sm">{item.content}</pre>
        {isApiAvailable && (
          <div className="space-y-2 rounded-lg border bg-muted/30 p-4">
            {!isSummarized && (
              <Button onClick={handleSummarize} disabled={isSummarizing} size="sm" variant="secondary">
                {isSummarizing ? <Sparkles className="mr-2 animate-spin" /> : <Sparkles className="mr-2" />}
                {isSummarizing ? "Summarizing..." : "Summarize with On-Device AI"}
              </Button>
            )}
            {isSummarizing && <Skeleton className="h-16 w-full" />}
            {summary && (
              <div>
                <h4 className="font-semibold flex items-center gap-2"><Bot className="text-accent" /> AI Summary</h4>
                <p className="text-sm text-muted-foreground mt-2 italic">"{summary}"</p>
              </div>
            )}
          </div>
        )}
      </AccordionContent>
    </AccordionItem>
  );
}


function Flashcard({ question, answer, isLoading }: FlashcardProps) {
    const [isFlipped, setIsFlipped] = useState(false);

    React.useEffect(() => {
        setIsFlipped(false);
    }, [question]);
  
    if (isLoading) {
        return (
            <div className="group h-56 w-full [perspective:1000px]">
                <div className="relative h-full w-full rounded-xl border bg-card p-6 shadow-lg skeleton-ai-gradient">
                    <div className="flex flex-col items-center justify-center h-full">
                        <Skeleton className="h-4 w-20 mb-4 bg-background/30" />
                        <Skeleton className="h-6 w-3/4 mb-2 bg-background/30" />
                        <Skeleton className="h-6 w-1/2 bg-background/30" />
                    </div>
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
      <div className="group h-56 w-full [perspective:1000px]" onClick={() => setIsFlipped(!isFlipped)}>
        <div className={cn("relative h-full w-full rounded-xl shadow-lg transition-transform duration-700 [transform-style:preserve-3d]", isFlipped && "[transform:rotateY(180deg)]")}>
          {/* Front */}
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl border bg-card p-6 text-center [backface-visibility:hidden]">
            <div>
              <p className="text-sm font-semibold text-accent">Question</p>
              <p className="mt-2 text-lg font-semibold">{question}</p>
            </div>
            <div className="absolute bottom-4 text-xs text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">Click to flip</div>
          </div>
          {/* Back */}
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl border bg-secondary p-6 text-center [transform:rotateY(180deg)] [backface-visibility:hidden]">
             <div>
              <p className="text-sm font-semibold text-accent">Answer</p>
              <p className="mt-2 text-sm md:text-base">{answer}</p>
            </div>
            <div className="absolute bottom-4 text-xs text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">Click to flip</div>
          </div>
        </div>
      </div>
    );
}

function AiTestPrep() {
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
        <Tabs defaultValue="flashcards">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="flashcards">
            <BrainCircuit className="mr-2" />
            AI Flashcards
          </TabsTrigger>
          <TabsTrigger value="quiz">
            <BrainCircuit className="mr-2" />
            Interactive Quiz
          </TabsTrigger>
        </TabsList>
        <TabsContent value="flashcards" className="mt-6">
            <Card>
                <CardHeader>
                    <CardTitle>AI-Powered Flashcards</CardTitle>
                    <CardDescription>Generate practice questions for various FAA written exams on specific topics.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                        <div className="grid grid-cols-2 gap-4 flex-1">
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
                        <Button onClick={handleGenerateQuestion} disabled={isLoading} className={cn('w-full sm:w-auto btn-ai', isLoading && 'loading')}>
                            <span className="shine-effect" />
                            {isLoading ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <BrainCircuit className="mr-2" />
                            )}
                            {isLoading ? 'Generating...' : 'Generate Question'}
                        </Button>
                    </div>

                    <div className="max-w-2xl mx-auto">
                        <Flashcard question={generatedQuestion?.question} answer={generatedQuestion?.answer} isLoading={isLoading} />
                         <p className="text-center text-sm text-muted-foreground mt-4">Generated questions may not always be accurate.</p>
                    </div>
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="quiz" className="mt-6">
          <InteractiveQuiz />
        </TabsContent>
      </Tabs>
    );
}

function FarAimLibrary() {
  const [farAimSearchTerm, setFarAimSearchTerm] = useState('');
  const { isApiAvailable: isSummarizerApiAvailable } = useSummarizer();

  const filteredFarAimData = useMemo(() => {
    if (!farAimSearchTerm) return farAimData;
    const lowercasedTerm = farAimSearchTerm.toLowerCase();
    return farAimData.filter(item => 
        item.title.toLowerCase().includes(lowercasedTerm) ||
        item.content.toLowerCase().includes(lowercasedTerm)
    );
  }, [farAimSearchTerm]);

  return (
    <Card>
        <CardHeader>
            <CardTitle>FAR/AIM Library</CardTitle>
            <CardDescription>Search key Federal Aviation Regulations and the Aeronautical Information Manual.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="mb-6 space-y-4">
                <div className="relative">
                    <Input 
                        icon={Search}
                        placeholder="Search regulations & manuals..." 
                        value={farAimSearchTerm}
                        onChange={(e) => setFarAimSearchTerm(e.target.value)}
                        />
                </div>
                {!isSummarizerApiAvailable && (
                    <Alert variant="default" className="bg-blue-950/50 border-blue-400/30 text-blue-300">
                        <Sparkles className="h-4 w-4 !text-blue-400" />
                        <AlertTitle>On-Device AI Not Available</AlertTitle>
                        <AlertDescription>
                            Your browser does not support the built-in AI Summarizer API. Update to the latest Chrome to use this feature.
                        </AlertDescription>
                    </Alert>
                )}
            </div>
             {filteredFarAimData.length > 0 ? (
                <Accordion type="single" collapsible className="w-full">
                    {filteredFarAimData.map((item) => (
                        <FarAimAccordionItem item={item} key={item.id} />
                    ))}
                </Accordion>
            ) : (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-40 rounded-lg border-2 border-dashed bg-muted/50">
                    <FileText className="h-8 w-8 mb-2" />
                    <p className="font-semibold">No Results Found</p>
                    <p className="text-sm">Try adjusting your search term.</p>
                </div>
            )}
        </CardContent>
    </Card>
  )
}

export default function TrainingPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Training Hub</CardTitle>
          <CardDescription>
            A comprehensive resource hub for lessons, test prep, and regulatory knowledge.
          </CardDescription>
        </CardHeader>
      </Card>
      
      <Tabs defaultValue="lessons" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="lessons">
            <BookOpen className="mr-2" />
            Lessons
          </TabsTrigger>
          <TabsTrigger value="test-prep">
            <BrainCircuit className="mr-2" />
            AI Test Prep
          </TabsTrigger>
          <TabsTrigger value="far-aim">
            <Library className="mr-2" />
            FAR/AIM Library
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="lessons" className="mt-6">
            <Card>
                <CardHeader>
                    <CardTitle>Ground School Lessons</CardTitle>
                    <CardDescription>Structured lessons covering key topics for your pilot training.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {pilotLessons.map((lesson) => (
                            <LessonCard key={lesson.id} lesson={lesson} />
                        ))}
                    </div>
                </CardContent>
            </Card>
        </TabsContent>

        <TabsContent value="test-prep" className="mt-6">
            <AiTestPrep />
        </TabsContent>

        <TabsContent value="far-aim" className="mt-6">
          <FarAimLibrary />
        </TabsContent>
      </Tabs>
    </div>
  );
}
