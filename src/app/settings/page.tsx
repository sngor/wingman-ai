
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAviationStackApiKey } from '@/hooks/use-aviationstack-api-key';
import { useNewsApiKey } from '@/hooks/use-news-api-key';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormDescription, FormMessage } from '@/components/ui/form';
import { KeyRound, Save, Loader2, Plug, Newspaper } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { testApiConnection as testAviationStackConnection } from '@/lib/services/flight-service';
import { testApiConnection as testNewsApiConnection } from '@/lib/services/news-service';
import { useState } from 'react';
import { Separator } from '@/components/ui/separator';

const formSchema = z.object({
  aviationStackApiKey: z.string().min(1, { message: 'API key cannot be empty.' }),
  newsApiKey: z.string().min(1, { message: 'API key cannot be empty.' }),
});

export default function SettingsPage() {
  const { apiKey: aviationStackApiKey, setApiKey: setAviationStackApiKey } = useAviationStackApiKey();
  const { apiKey: newsApiKey, setApiKey: setNewsApiKey } = useNewsApiKey();
  const { toast } = useToast();
  const [isTestingAviation, setIsTestingAviation] = useState(false);
  const [isTestingNews, setIsTestingNews] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    values: {
      aviationStackApiKey: aviationStackApiKey || '',
      newsApiKey: newsApiKey || '',
    },
    defaultValues: {
      aviationStackApiKey: '',
      newsApiKey: '',
    }
  });

   const onSubmit = (values: z.infer<typeof formSchema>) => {
    setAviationStackApiKey(values.aviationStackApiKey);
    setNewsApiKey(values.newsApiKey);
    toast({
      title: 'Settings Saved',
      description: 'Your API keys have been updated.',
    });
  };

  const handleTestAviationConnection = async () => {
    const currentApiKey = form.getValues('aviationStackApiKey');
    if (!currentApiKey) {
        toast({
            variant: 'destructive',
            title: 'AviationStack API Key Missing',
            description: 'Please enter an API key to test.',
        });
        return;
    }

    setIsTestingAviation(true);
    try {
        await testAviationStackConnection(currentApiKey);
        toast({
            title: 'Connection Successful',
            description: 'Your AviationStack API key is valid.',
        });
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Connection Failed',
            description: error.message || 'An unknown error occurred.',
        });
    } finally {
        setIsTestingAviation(false);
    }
  };

  const handleTestNewsConnection = async () => {
    const currentApiKey = form.getValues('newsApiKey');
    if (!currentApiKey) {
        toast({
            variant: 'destructive',
            title: 'News API Key Missing',
            description: 'Please enter an API key to test.',
        });
        return;
    }

    setIsTestingNews(true);
    try {
        await testNewsApiConnection(currentApiKey);
        toast({
            title: 'Connection Successful',
            description: 'Your News API key is valid.',
        });
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Connection Failed',
            description: error.message || 'An unknown error occurred.',
        });
    } finally {
        setIsTestingNews(false);
    }
  };


  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
          <CardDescription>Manage your application settings and API keys.</CardDescription>
        </CardHeader>
        <CardContent>
            <FormProvider {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-lg">
                <FormField
                  control={form.control}
                  name="aviationStackApiKey"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>AviationStack API Key</FormLabel>
                      <FormControl>
                        <Input icon={KeyRound} type="password" placeholder="Enter your AviationStack API key" {...field} />
                      </FormControl>
                      <FormDescription>
                        Required for the Flight Tracker feature. Stored locally in your browser.
                      </FormDescription>
                      <FormMessage />
                       <Button type="button" variant="outline" size="sm" onClick={handleTestAviationConnection} disabled={isTestingAviation}>
                        {isTestingAviation ? <Loader2 className="animate-spin" /> : <Plug />}
                        Test Connection
                      </Button>
                    </FormItem>
                  )}
                />
                <Separator />
                 <FormField
                  control={form.control}
                  name="newsApiKey"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>NewsAPI.org API Key</FormLabel>
                      <FormControl>
                        <Input icon={Newspaper} type="password" placeholder="Enter your NewsAPI.org API key" {...field} />
                      </FormControl>
                      <FormDescription>
                        Required for the aviation news feed on the dashboard. Get a free key from NewsAPI.org.
                      </FormDescription>
                      <FormMessage />
                      <Button type="button" variant="outline" size="sm" onClick={handleTestNewsConnection} disabled={isTestingNews}>
                        {isTestingNews ? <Loader2 className="animate-spin" /> : <Plug />}
                        Test Connection
                      </Button>
                    </FormItem>
                  )}
                />
                
                <div className="flex flex-wrap gap-2">
                    <Button type="submit">
                      <Save />
                      Save All Keys
                    </Button>
                </div>
              </form>
            </FormProvider>
        </CardContent>
      </Card>
    </div>
  );
}
