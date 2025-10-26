
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { adaptiveGoNoGoAssistant, type AdaptiveGoNoGoAssistantOutput } from '@/ai/flows/adaptive-go-no-go-assistant';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertCircle, CheckCircle2, ShieldAlert, Loader2, BarChart } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';

const formSchema = z.object({
  pilotPerformanceData: z.string().min(10, { message: 'Please provide more detail about pilot performance.' }),
  weatherConditions: z.string().min(10, { message: 'Please provide more detail about weather conditions.' }),
  notams: z.string().min(10, { message: 'Please provide more detail about NOTAMs.' }),
  destinationComplexity: z.string().min(10, { message: 'Please provide more detail about destination complexity.' }),
});

export function AssistantForm() {
  const [result, setResult] = useState<AdaptiveGoNoGoAssistantOutput | null>(null);
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pilotPerformanceData: 'Recent IFR currency, 8 hours in last 30 days. Last flight 3 days ago. Average sleep 7 hours.',
      weatherConditions: 'KLAX 25012G18KT 10SM BKN080 25/15 A2992. Destination METAR: KSFO 24008KT 10SM FEW025 SCT040 18/12 A3001.',
      notams: 'KSFO RWY 10L/28R closed for construction until 2024-12-31 23:59Z. Taxiway B closed between B1 and B2.',
      destinationComplexity: 'KSFO is a high-density airport with complex STARs and frequent parallel runway operations. Marine layer fog is common, potentially requiring CAT III approaches.',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    try {
      const response = await adaptiveGoNoGoAssistant(values);
      setResult(response);
    } catch (error) {
      console.error('Error getting assessment:', error);
    } finally {
      setLoading(false);
    }
  }
  
  const riskScore = result?.riskScore || 0;
  const chartData = [{ name: 'risk', value: riskScore }, { name: 'safe', value: 100 - riskScore }];
  const riskColor = riskScore > 75 ? 'hsl(var(--destructive))' : riskScore > 40 ? 'hsl(var(--accent))' : 'hsl(var(--primary))';


  return (
    <div className="grid grid-cols-1 gap-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="pilotPerformanceData"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pilot Data</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., flight hours, recency, fatigue..." {...field} rows={3} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="weatherConditions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Weather Conditions</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., METAR, TAF, winds aloft..." {...field} rows={3} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notams"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>NOTAMs</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., runway closures, navaid outages..." {...field} rows={3} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="destinationComplexity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Destination Complexity</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., terrain, airspace class, approaches..." {...field} rows={3} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
           <Button type="submit" disabled={loading} className={cn('w-full btn-ai', loading && 'loading')}>
              <span className="shine-effect" />
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {loading ? 'Analyzing Risk...' : 'Analyze Risk'}
          </Button>
        </form>
      </Form>

      <div className="space-y-6">
        {loading && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <Card className="skeleton-ai-gradient">
                    <CardHeader><Skeleton className="h-6 w-24 bg-background/30" /></CardHeader>
                    <CardContent className="flex items-center justify-center h-40">
                        <Skeleton className="h-32 w-32 rounded-full bg-background/30" />
                    </CardContent>
                </Card>
                 <Card className="skeleton-ai-gradient">
                    <CardHeader><Skeleton className="h-6 w-32 bg-background/30" /></CardHeader>
                    <CardContent className="flex flex-col items-center justify-center text-center h-40">
                       <p className="text-muted-foreground">Analyzing...</p>
                    </CardContent>
                </Card>
            </div>
            <Card className="skeleton-ai-gradient">
                <CardHeader>
                    <Skeleton className="h-6 w-48 bg-background/30" />
                    <Skeleton className="h-4 w-full mt-2 bg-background/30" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-5 w-5/6 bg-background/30" />
                    <Skeleton className="h-5 w-4/6 bg-background/30" />
                    <Skeleton className="h-5 w-5/6 bg-background/30" />
                </CardContent>
            </Card>
          </div>
        )}
        {result && (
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
        )}
      </div>
    </div>
  );
}
