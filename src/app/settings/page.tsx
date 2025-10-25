
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAviationStackApiKey } from '@/hooks/use-aviationstack-api-key';
import { testAviationStackApiKey } from '@/lib/services/flight-service';
import { Loader2, CheckCircle, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  apiKey: z.string().min(1, 'API key is required.'),
});

type TestStatus = 'idle' | 'testing' | 'success' | 'error';

export default function SettingsPage() {
  const { apiKey, setApiKey } = useAviationStackApiKey();
  const { toast } = useToast();

  const [isTesting, setIsTesting] = useState(false);
  const [testStatus, setTestStatus] = useState<TestStatus>('idle');
  const [testMessage, setTestMessage] = useState('');

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    values: {
      apiKey: apiKey || '',
    },
    mode: 'onChange',
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    setApiKey(data.apiKey);
    toast({
      title: 'Settings Saved',
      description: 'Your AviationStack API key has been updated.',
    });
    setTestStatus('idle');
    setTestMessage('');
  };

  const handleTestConnection = async () => {
    const currentApiKey = form.getValues('apiKey');
    if (!currentApiKey) {
      form.trigger('apiKey');
      return;
    }

    setIsTesting(true);
    setTestStatus('testing');
    setTestMessage('');

    const result = await testAviationStackApiKey(currentApiKey);

    if (result.success) {
      setTestStatus('success');
      setTestMessage(result.message);
    } else {
      setTestStatus('error');
      setTestMessage(result.message);
    }
    setIsTesting(false);
  };

  // Reset test status when the API key changes
  const apiKeyInForm = form.watch('apiKey');
  useEffect(() => {
    if (apiKeyInForm !== apiKey) {
        setTestStatus('idle');
    }
  }, [apiKeyInForm, apiKey]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
          <CardDescription>Manage your application settings and API keys.</CardDescription>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>AviationStack API Key</CardTitle>
          <CardDescription>
            Provide your API key to enable the Flight Tracker feature. You can get a free key from{' '}
            <a
              href="https://aviationstack.com/signup/free"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              aviationstack.com
            </a>
            .
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="apiKey"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>API Key</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Your AviationStack API Key" {...field} />
                    </FormControl>
                    <FormDescription>
                      Your API key is stored securely in your browser and never leaves your device.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {testStatus !== 'idle' && (
                <div
                  className={cn(
                    'flex items-center gap-2 text-sm p-3 rounded-md',
                    testStatus === 'success' && 'bg-green-500/10 text-green-500',
                    testStatus === 'error' && 'bg-destructive/10 text-destructive',
                    testStatus === 'testing' && 'bg-muted/50 text-muted-foreground'
                  )}
                >
                  {testStatus === 'success' && <CheckCircle className="h-5 w-5" />}
                  {testStatus === 'error' && <AlertTriangle className="h-5 w-5" />}
                  {testStatus === 'testing' && <Loader2 className="h-5 w-5 animate-spin" />}
                  <span>{testMessage || (isTesting && 'Testing connection...')}</span>
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-2">
                <Button type="submit">Save API Key</Button>
                <Button type="button" variant="outline" onClick={handleTestConnection} disabled={isTesting}>
                  {isTesting && <Loader2 className="mr-2" />}
                  Test Connection
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
