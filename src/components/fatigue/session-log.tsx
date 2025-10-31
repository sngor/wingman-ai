
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { List } from 'lucide-react';
import { format } from 'date-fns';
import type { AnalysisLogEntry } from '@/app/fatigue/page';

interface SessionLogProps {
    analysisLog: AnalysisLogEntry[];
    isCameraEnabled: boolean;
}

export function SessionLog({ analysisLog, isCameraEnabled }: SessionLogProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><List className="text-accent" /> Session Log</CardTitle>
                <CardDescription>A running log of all fatigue analysis events during this session.</CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-64 pr-4">
                    {analysisLog.length > 0 ? (
                        <div className="space-y-3">
                            {analysisLog.map((log, index) => (
                                <div key={index} className="flex items-start gap-3 text-sm">
                                    <span className="font-mono text-muted-foreground text-xs pt-0.5">{format(log.timestamp, 'HH:mm:ss')}</span>
                                    <p className={log.focusScore < 65 ? 'text-destructive' : ''}>
                                        Focus: {log.focusScore}%
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex h-full items-center justify-center text-muted-foreground">
                            <p>{isCameraEnabled ? 'Waiting for first analysis...' : 'Analysis is disabled.'}</p>
                        </div>
                    )}
                </ScrollArea>
            </CardContent>
        </Card>
    );
}
