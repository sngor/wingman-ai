
'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, CheckCircle2, ShieldAlert, BarChart } from 'lucide-react';
import type { FlightRiskOutput } from '@/ai/flows/adaptive-go-no-go-assistant';

interface GoNoGoResultsProps {
    result: FlightRiskOutput;
}

export function GoNoGoResults({ result }: GoNoGoResultsProps) {
  const riskScore = result.riskScore || 0;
  const chartData = [{ name: 'risk', value: riskScore }, { name: 'safe', value: 100 - riskScore }];
  const riskColor = riskScore > 75 ? 'hsl(var(--destructive))' : riskScore > 40 ? 'hsl(var(--accent))' : 'hsl(var(--primary))';
  
  return (
     <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Card>
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2"><BarChart className="text-accent" />Risk Score</CardTitle>
            </CardHeader>
            <CardContent className="pb-4">
                <div className="h-40 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={chartData} dataKey="value" nameKey="name" innerRadius="60%" outerRadius="80%" startAngle={90} endAngle={450} paddingAngle={2} cornerRadius={4}>
                                <Cell key="cell-risk" fill={riskColor} />
                                <Cell key="cell-safe" fill="hsl(var(--muted))" />
                            </Pie>
                            <Tooltip contentStyle={{
                                background: 'hsl(var(--background))',
                                borderColor: 'hsl(var(--border))',
                            }}/>
                            <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-foreground text-4xl font-bold" style={{fill: riskColor}}>{riskScore}</text>
                            <text x="50%" y="68%" textAnchor="middle" dominantBaseline="middle" className="fill-muted-foreground text-sm">/ 100</text>
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
            </Card>
            <Card style={{borderColor: riskColor}} className="bg-secondary/30">
            <CardHeader>
                <CardTitle>Recommendation</CardTitle>
                <CardDescription>AI-generated go/no-go advice.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center text-center">
                {riskScore > 75 ? (
                <AlertCircle className="h-12 w-12 text-destructive" />
                ) : riskScore > 40 ? (
                <AlertCircle className="h-12 w-12 text-accent" />
                ) : (
                <CheckCircle2 className="h-12 w-12 text-green-500" />
                )}
                <p className="mt-4 text-lg font-semibold">{result.recommendation}</p>
            </CardContent>
            </Card>
        </div>

        <Card>
            <CardHeader>
            <CardTitle>Top 3 Critical Hazards</CardTitle>
            <CardDescription>Key risk factors identified for this flight.</CardDescription>
            </CardHeader>
            <CardContent>
            <ul className="space-y-3">
                {result.topHazards.map((hazard, index) => (
                <li key={index} className="flex items-start gap-3">
                    <ShieldAlert className="mt-1 h-5 w-5 flex-shrink-0 text-accent" />
                    <span>{hazard}</span>
                </li>
                ))}
            </ul>
            </CardContent>
        </Card>
    </div>
  );
}
