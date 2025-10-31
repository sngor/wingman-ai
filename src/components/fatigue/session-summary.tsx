
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ClipboardCheck } from 'lucide-react';
import type { AnalysisLogEntry } from '@/app/fatigue/page';

interface SessionSummaryProps {
    analysisLog: AnalysisLogEntry[];
    analysisIntervalMs: number;
}

export function SessionSummary({ analysisLog, analysisIntervalMs }: SessionSummaryProps) {
    const sessionSummary = (() => {
        if (analysisLog.length === 0) {
            return null;
        }
        const totalScore = analysisLog.reduce((sum, log) => sum + log.focusScore, 0);
        const averageScore = totalScore / analysisLog.length;
        const alerts = analysisLog.filter(log => log.focusScore < 65).length;
        const durationInSeconds = (analysisLog.length * analysisIntervalMs) / 1000;
        const duration = durationInSeconds > 60 ? `${(durationInSeconds / 60).toFixed(1)} min` : `${Math.round(durationInSeconds)} sec`;

        return {
            averageScore: Math.round(averageScore),
            alerts,
            duration,
        }
    })();
    
    return (
         <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><ClipboardCheck className="text-accent" /> Session Summary</CardTitle>
                <CardDescription>An overview of your cognitive performance this session.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {sessionSummary ? (
                     <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                            <p className="text-2xl font-bold">{sessionSummary.averageScore}%</p>
                            <p className="text-xs text-muted-foreground">Avg. Focus</p>
                        </div>
                         <div>
                            <p className="text-2xl font-bold">{sessionSummary.alerts}</p>
                            <p className="text-xs text-muted-foreground">Alerts</p>
                        </div>
                         <div>
                            <p className="text-2xl font-bold">{sessionSummary.duration}</p>
                            <p className="text-xs text-muted-foreground">Duration</p>
                        </div>
                     </div>
                ) : (
                    <div className="flex h-full min-h-[50px] items-center justify-center text-muted-foreground">
                        <p>No data to summarize.</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
