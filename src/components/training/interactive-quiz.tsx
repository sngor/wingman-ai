
'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, BrainCircuit, Check, X, ArrowRight, BookOpen, GraduationCap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { generateQuiz, type QuizOutput, type QuizQuestion } from '@/ai/flows/quiz-flow';
import type { ExamType } from '@/app/training/page';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { pilotLessons, type Lesson } from '@/lib/lessons';
import { LessonCard } from './lesson-card';

export function InteractiveQuiz() {
  const [selectedExam, setSelectedExam] = useState<ExamType>('Private Pilot');
  const [topic, setTopic] = useState('Weather');
  const [quizData, setQuizData] = useState<QuizOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [incorrectQuestions, setIncorrectQuestions] = useState<QuizQuestion[]>([]);
  const { toast } = useToast();

  const recommendedLessons = useMemo(() => {
    if (incorrectQuestions.length === 0) return [];
    
    const weakTopics = new Set(incorrectQuestions.map(q => q.topic.toLowerCase().trim()));
    const recommended = new Set<Lesson>();

    pilotLessons.forEach(lesson => {
        // Check if the lesson title itself is a weak topic
        if (weakTopics.has(lesson.title.toLowerCase().trim())) {
             recommended.add(lesson);
        }
        // Check if any of the lesson's defined topics are related
        lesson.topics.forEach(lessonTopic => {
            const lowerLessonTopic = lessonTopic.toLowerCase().trim();
            for (const weak of weakTopics) {
                if (weak.includes(lowerLessonTopic) || lowerLessonTopic.includes(weak)) {
                    recommended.add(lesson);
                }
            }
        });
    });
    
    return Array.from(recommended);
  }, [incorrectQuestions]);

  const handleGenerateQuiz = async () => {
    if (!topic) {
      toast({
        variant: 'destructive',
        title: 'Topic Required',
        description: 'Please enter a topic to generate a quiz.',
      });
      return;
    }

    setIsLoading(true);
    setQuizData(null);
    setCurrentQuestionIndex(0);
    setScore(0);
    setIsAnswered(false);
    setSelectedAnswer(null);
    setIncorrectQuestions([]);

    try {
      const result = await generateQuiz({ examType: selectedExam, topic });
      setQuizData(result);
    } catch (error) {
      console.error('Failed to generate quiz:', error);
      toast({
        variant: 'destructive',
        title: 'Quiz Generation Failed',
        description: 'Could not generate a quiz at this time. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerSubmit = () => {
    if (!selectedAnswer || !quizData) return;

    const currentQuestion = quizData.questions[currentQuestionIndex];
    if (selectedAnswer === currentQuestion.answer) {
      setScore(s => s + 1);
    } else {
        setIncorrectQuestions(prev => [...prev, currentQuestion]);
    }
    setIsAnswered(true);
  };

  const handleNextQuestion = () => {
    setIsAnswered(false);
    setSelectedAnswer(null);
    setCurrentQuestionIndex(i => i + 1);
  };

  const handleRestartQuiz = () => {
    setQuizData(null);
    setCurrentQuestionIndex(0);
    setScore(0);
    setIsAnswered(false);
    setSelectedAnswer(null);
    setIncorrectQuestions([]);
  };

  const currentQuestion = quizData?.questions[currentQuestionIndex];
  const isQuizFinished = quizData && currentQuestionIndex >= quizData.questions.length;
  const finalPercentage = quizData ? (score / quizData.questions.length) * 100 : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI-Powered Interactive Quiz</CardTitle>
        <CardDescription>Test your knowledge with a dynamically generated quiz on any topic.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!quizData && !isLoading && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div className="grid grid-cols-2 gap-4 flex-1">
                <div className="space-y-2">
                  <Label>Exam</Label>
                  <Select onValueChange={value => setSelectedExam(value as ExamType)} defaultValue={selectedExam}>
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
                  <Label htmlFor="topic-input-quiz">Topic</Label>
                  <Input id="topic-input-quiz" value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g., Aerodynamics" />
                </div>
              </div>
              <Button onClick={handleGenerateQuiz} disabled={isLoading} className={cn('w-full sm:w-auto btn-ai', isLoading && 'loading')}>
                <span className="shine-effect" />
                {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <BrainCircuit className="mr-2" />
                )}
                {isLoading ? 'Generating...' : 'Generate Quiz'}
              </Button>
            </div>
            <div className="flex h-64 w-full items-center justify-center rounded-lg border-2 border-dashed bg-muted/50">
              <div className="flex flex-col items-center gap-2 text-muted-foreground text-center">
                <BookOpen className="h-8 w-8 text-accent" />
                <p>Select an exam and topic to start your quiz.</p>
              </div>
            </div>
          </>
        )}

        {isLoading && (
            <div className="space-y-6 skeleton-ai-gradient p-6 rounded-lg">
                <div className="space-y-2">
                    <Skeleton className="h-4 w-1/4 bg-background/30" />
                    <Skeleton className="h-4 w-full bg-background/30" />
                </div>
                 <Skeleton className="h-6 w-3/4 bg-background/30" />
                <div className="space-y-4">
                    <Skeleton className="h-12 w-full bg-background/30" />
                    <Skeleton className="h-12 w-full bg-background/30" />
                    <Skeleton className="h-12 w-full bg-background/30" />
                    <Skeleton className="h-12 w-full bg-background/30" />
                </div>
            </div>
        )}

        {quizData && !isQuizFinished && currentQuestion && (
          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm font-medium text-muted-foreground">Question {currentQuestionIndex + 1} of {quizData.questions.length}</p>
                <p className="text-sm font-medium">Score: {score}</p>
              </div>
              <Progress value={((currentQuestionIndex + 1) / quizData.questions.length) * 100} />
            </div>

            <p className="text-lg font-semibold">{currentQuestion.question}</p>

            <RadioGroup value={selectedAnswer ?? ''} onValueChange={setSelectedAnswer} disabled={isAnswered} className="space-y-2">
              {currentQuestion.options.map((option, index) => {
                const isCorrect = option === currentQuestion.answer;
                const isSelected = option === selectedAnswer;
                let itemClass = '';
                if (isAnswered) {
                  if (isCorrect) itemClass = 'border-green-500 bg-green-500/10 text-green-500';
                  else if (isSelected && !isCorrect) itemClass = 'border-destructive bg-destructive/10 text-destructive';
                }

                return (
                  <Label key={index} className={cn('flex items-center gap-3 rounded-lg border p-4 cursor-pointer transition-colors hover:bg-muted/50', itemClass)}>
                    <RadioGroupItem value={option} id={`q${currentQuestionIndex}-opt${index}`} />
                    <span>{option}</span>
                  </Label>
                );
              })}
            </RadioGroup>

            {isAnswered && (
              <Alert className={cn(selectedAnswer === currentQuestion.answer ? "border-green-500/50 text-green-700 dark:text-green-400" : "border-destructive/50 text-destructive dark:text-destructive")}>
                 {selectedAnswer === currentQuestion.answer ? 
                  <Check className="h-4 w-4" /> : 
                  <X className="h-4 w-4" />
                }
                <AlertTitle>{selectedAnswer === currentQuestion.answer ? "Correct!" : "Incorrect"}</AlertTitle>
                <AlertDescription>
                  {currentQuestion.explanation}
                </AlertDescription>
              </Alert>
            )}

            <div className="flex justify-end">
              {!isAnswered ? (
                <Button onClick={handleAnswerSubmit} disabled={!selectedAnswer}>
                  Submit Answer
                </Button>
              ) : (
                <Button onClick={handleNextQuestion}>
                  Next Question <ArrowRight className="ml-2" />
                </Button>
              )}
            </div>
          </div>
        )}
        
        {isQuizFinished && (
            <div className="space-y-8">
                <div className="text-center space-y-4 flex flex-col items-center">
                    <CardTitle>Quiz Complete!</CardTitle>
                    <p className="text-muted-foreground">You scored {score} out of {quizData.questions.length}.</p>
                    <div className="relative h-32 w-32">
                        <svg className="h-full w-full" viewBox="0 0 36 36">
                            <path
                                className="stroke-current text-muted/50"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                fill="none"
                                strokeWidth="3"
                            />
                            <path
                                className={cn("stroke-current", finalPercentage >= 70 ? "text-green-500" : "text-destructive")}
                                strokeDasharray={`${finalPercentage}, 100`}
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                fill="none"
                                strokeWidth="3"
                                strokeLinecap="round"
                            />
                        </svg>
                         <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-3xl font-bold">{finalPercentage.toFixed(0)}%</span>
                        </div>
                    </div>
                     <Alert className={cn("max-w-md", finalPercentage >= 70 ? "border-green-500/50 bg-green-500/10 text-green-700 dark:text-green-400" : "border-destructive/50 bg-destructive/10 text-destructive")}>
                       <AlertDescription>{finalPercentage >= 70 ? "Great job! You passed." : "Good try. Review the recommended lessons below and try again!"}</AlertDescription>
                    </Alert>
                </div>

                {recommendedLessons.length > 0 && (
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold flex items-center gap-2"><GraduationCap className="text-accent" /> Recommended Lessons</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {recommendedLessons.map(lesson => (
                                <LessonCard key={lesson.id} lesson={lesson} className="shadow-none" />
                            ))}
                        </div>
                    </div>
                )}
                
                <div className="text-center pt-4">
                    <Button onClick={handleRestartQuiz} variant="outline">
                        Take a New Quiz
                    </Button>
                </div>
            </div>
        )}

      </CardContent>
    </Card>
  );
}
