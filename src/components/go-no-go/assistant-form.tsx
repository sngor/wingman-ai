'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { adaptiveGoNoGoAssistant, type AdaptiveGoNoGoAssistantOutput } from '@/ai/flows/adaptive-go-no-go-assistant';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, CheckCircle2, ShieldAlert, Loader2 } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ChartConfig, ChartContainer } from '@/components/ui/chart';

const formSchema = z.object({
  pilotPerformanceData: z.string().min(10, { message: 'Please provide more detail about pilot performance.' }),
  weatherConditions: z.string().min(10, { message: 'Please provide more detail about weather conditions.' }),
  notams: z.string().min(10, { message: 'Please provide more detail about NOTAMs.' }),
  destinationComplexity: z.string().min(10, { message: 'Please provide more detail about destination complexity.' }),
});

const chartConfig = {
  risk: { label: 'Risk' },
  safe: { label: 'Safe' },
} satisfies ChartConfig;

export function AssistantForm() {
  const [result, setResult] = useState<AdaptiveGoNoGoAssistantOutput | null>(null);
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pilotPerformanceData: 'Recent IFR currency, 8 hours in last 30 days. Last flight 3 days ago. Average sleep 7 hours.',
      weatherConditions: 'KLAX 25012G18KT 10SM BKN080 25/15 A2992. Destination METAR: KSFO 24008KT 10SM FEW025 SCT040 18/12 A3001.',
      notams: 'KSFO RWY 10L/28R closed. Taxiway B closed between B1 and B2.',
      destinationComplexity: 'KSFO is a high-density airport with complex STARs and potential for marine layer fog.',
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
  const chartData = [{ name: 'risk', value: riskScore, fill: 'hsl(var(--destructive))' }, { name: 'safe', value: 100 - riskScore, fill: 'hsl(var(--secondary))' }];

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="pilotPerformanceData"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Pilot Performance Data</FormLabel>
                <FormControl>
                  <Textarea placeholder="e.g., flight hours, recency, fatigue..." {...field} rows={4} />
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
                  <Textarea placeholder="e.g., METAR, TAF, winds aloft..." {...field} rows={4} />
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
                  <Textarea placeholder="e.g., runway closures, navaid outages..." {...field} rows={4} />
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
                  <Textarea placeholder="e.g., terrain, airspace class, approaches..." {...field} rows={4} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Analyze Risk
          </Button>
        </form>
      </Form>

      <div className="space-y-6">
        {loading && (
          <div className="flex h-full items-center justify-center rounded-lg border border-dashed">
            <div className="text-center text-muted-foreground">
              <Loader2 className="mx-auto mb-2 h-8 w-8 animate-spin" />
              <p>Analyzing risk profile...</p>
            </div>
          </div>
        )}
        {result && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Risk Score</CardTitle>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="mx-auto aspect-square h-48">
                    <PieChart>
                      <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={70} startAngle={90} endAngle={450}>
                        {chartData.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-foreground text-3xl font-bold font-headline">{riskScore}</text>
                    </PieChart>
                  </ChartContainer>
                </CardContent>
              </Card>
              <Card className={riskScore > 50 ? 'border-destructive' : riskScore > 25 ? 'border-yellow-500' : 'border-green-500'}>
                <CardHeader>
                  <CardTitle>Recommendation</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center text-center">
                  {riskScore > 50 ? <AlertCircle className="h-12 w-12 text-destructive" /> : <CheckCircle2 className="h-12 w-12 text-green-500" />}
                  <p className="mt-4 text-lg font-semibold">{result.recommendation}</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Top 3 Critical Hazards</CardTitle>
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
