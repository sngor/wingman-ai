
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAviationStackApiKey } from '@/hooks/use-aviationstack-api-key';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormDescription, FormMessage } from '@/components/ui/form';
import { KeyRound, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  apiKey: z.string().min(1, { message: 'API key cannot be empty.' }),
});


export default function SettingsPage() {
  const { apiKey, setApiKey } = useAviationStackApiKey();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    values: {
      apiKey: apiKey || '',
    }
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    setApiKey(values.apiKey);
    toast({
      title: 'API Key Saved',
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
        <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-w-lg">
                <FormField
                  control={form.control}
                  name="apiKey"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>AviationStack API Key</FormLabel>
                      <FormControl>
                        <Input icon={KeyRound} type="password" placeholder="Enter your API key" {...field} />
                      </FormControl>
                      <FormDescription>
                        Your API key is stored locally in your browser and is required for the Flight Tracker feature.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit">
                  <Save />
                  Save API Key
                </Button>
              </form>
            </Form>
        </CardContent>
      </Card>
    </div>
  );
}
