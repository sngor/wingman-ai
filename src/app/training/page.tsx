
'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, BrainCircuit, Loader2, BookOpen, FileText, Bot, Sparkles, Library } from 'lucide-react';
import { cn } from '@/lib/utils';
import { generateTestPrepQuestion, type TestPrepQuestionOutput } from '@/ai/flows/test-prep-flow';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { farAimData } from '@/lib/far-aim';
import { InteractiveQuiz } from '@/components/training/interactive-quiz';
import { Skeleton } from '@/components/ui/skeleton';
import { useSummarizer } from '@/hooks/use-summarizer';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { pilotLessons } from '@/lib/lessons';
import { LessonCard } from '@/components/training/lesson-card';

export type ExamType = 'Private Pilot' | 'Instrument Rating' | 'Commercial Pilot';

interface FlashcardProps {
    question?: string;
    answer?: string;
    isLoading: boolean;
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
        <pre className="whitespace-pre-line font-body text-sm">{item.content}</pre>
        {isApiAvailable && (
          <div className="space-y-2 rounded-lg border bg-muted/30 p-4">
            {!isSummarized && (
              <Button onClick={handleSummarize} disabled={isSummarizing} size="sm" variant="secondary">
                {isSummarizing ? <Loader2 className="mr-2 animate-spin" /> : <Sparkles className="mr-2" />}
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


export default function TrainingPage() {
    const [selectedExam, setSelectedExam] = useState<ExamType>('Private Pilot');
    const [topic, setTopic] = useState('Airspace');
    const [generatedQuestion, setGeneratedQuestion] = useState<TestPrepQuestionOutput | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();
    const [searchTerm, setSearchTerm] = useState('');
    const { isApiAvailable: isSummarizerApiAvailable } = useSummarizer();

    const filteredFarAimData = useMemo(() => {
        if (!searchTerm) return farAimData;
        return farAimData.filter(item => 
            item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.content.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm]);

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
          <CardTitle>Training &amp; Knowledge Hub</CardTitle>
          <CardDescription>
            A comprehensive resource hub for student pilots and for continued professional development.
          </CardDescription>
        </CardHeader>
      </Card>
      
      <Tabs defaultValue="lessons" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="lessons">Lessons</TabsTrigger>
          <TabsTrigger value="far-aim">FAR/AIM Library</TabsTrigger>
          <TabsTrigger value="test-prep">AI Flashcards</TabsTrigger>
          <TabsTrigger value="quiz">Interactive Quiz</TabsTrigger>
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
        
        <TabsContent value="far-aim" className="mt-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Library className="text-accent"/> FAR/AIM &amp; Document Library</CardTitle>
                    <CardDescription>A searchable, digital version of the Federal Aviation Regulations and Aeronautical Information Manual.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="mb-6 space-y-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input 
                                placeholder="Search regulations & manuals..." 
                                className="pl-10"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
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
        </TabsContent>
        <TabsContent value="test-prep" className="mt-6">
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
    </div>
  );
}
