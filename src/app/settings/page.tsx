'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAviationStackApiKey } from '@/hooks/use-aviationstack-api-key';

const formSchema = z.object({
  apiKey: z.string().min(1, 'API key is required.'),
});

export default function SettingsPage() {
  const { apiKey, setApiKey } = useAviationStackApiKey();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    values: {
      apiKey: apiKey || '',
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    setApiKey(data.apiKey);
    toast({
      title: 'Settings Saved',
      description: 'Your AviationStack API key has been updated.',
    });
  };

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
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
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
              <Button type="submit">Save API Key</Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
