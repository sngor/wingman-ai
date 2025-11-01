
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { KeyRound, Save, Loader2, Plug, Newspaper, Cloud, Palette, Ruler } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { testApiConnection as testAviationStackConnection } from '@/lib/services/flight-service';
import { testApiConnection as testNewsApiConnection } from '@/lib/services/news-service';
import { testApiConnection as testWeatherConnection } from '@/lib/services/weather-service';
import { useState, useEffect } from 'react';
import { Separator } from '@/components/ui/separator';
import { ThemeSwitcher } from '@/components/theme-switcher';
import { Label } from '@/components/ui/label';
import { useUser } from '@/firebase/auth/use-user';
import { useFirestore } from '@/firebase';
import { useUserProfile } from '@/firebase/auth/use-user-profile';
import { doc } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const formSchema = z.object({
  aviationStackApiKey: z.string().optional(),
  newsApiKey: z.string().optional(),
  weatherApiKey: z.string().optional(),
  preferredUnits: z.enum(['imperial', 'metric']).optional(),
});

export default function SettingsPage() {
  const { userProfile } = useUserProfile();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [isTestingAviation, setIsTestingAviation] = useState(false);
  const [isTestingNews, setIsTestingNews] = useState(false);
  const [isTestingWeather, setIsTestingWeather] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      aviationStackApiKey: '',
      newsApiKey: '',
      weatherApiKey: '',
      preferredUnits: 'imperial',
    }
  });

  useEffect(() => {
    if (userProfile) {
        form.reset({
            aviationStackApiKey: userProfile.aviationStackApiKey || '',
            newsApiKey: userProfile.newsApiKey || '',
            weatherApiKey: userProfile.weatherApiKey || '',
            preferredUnits: userProfile.preferredUnits || 'imperial',
        });
    }
  }, [userProfile, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to save settings.',
      });
      return;
    }

    const userProfileRef = doc(firestore, 'userProfiles', user.uid);
    // Ensure the 'id' field is always included in the update to satisfy security rules
    updateDocumentNonBlocking(userProfileRef, {
      id: user.uid, // Add this line
      aviationStackApiKey: values.aviationStackApiKey,
      newsApiKey: values.newsApiKey,
      weatherApiKey: values.weatherApiKey,
      preferredUnits: values.preferredUnits,
    });
    
    toast({
      title: 'Settings Saved',
      description: 'Your settings have been updated and saved to your profile.',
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

  const handleTestWeatherConnection = async () => {
    const currentApiKey = form.getValues('weatherApiKey');
    if (!currentApiKey) {
      toast({
        variant: 'destructive',
        title: 'CheckWX API Key Missing',
        description: 'Please enter an API key to test.',
      });
      return;
    }

    setIsTestingWeather(true);
    try {
      await testWeatherConnection(currentApiKey);
      toast({
        title: 'Connection Successful',
        description: 'Your CheckWX API key is valid.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Connection Failed',
        description: error.message || 'An unknown error occurred.',
      });
    } finally {
      setIsTestingWeather(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
          <CardDescription>Manage your application settings, API keys, and preferences.</CardDescription>
        </CardHeader>
        <CardContent>
          <FormProvider {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-12">
              
              {/* Appearance Section */}
              <div className="space-y-4">
                 <h3 className="text-lg font-medium flex items-center gap-2"><Palette /> Appearance</h3>
                 <div className="flex items-center space-x-2">
                    <Label>Theme</Label>
                    <ThemeSwitcher />
                 </div>
              </div>
              <Separator />

              {/* Units Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2"><Ruler /> Units &amp; Preferences</h3>
                 <FormField
                  control={form.control}
                  name="preferredUnits"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Measurement Units</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex flex-col space-y-1"
                        >
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="imperial" />
                            </FormControl>
                            <FormLabel className="font-normal">
                              Imperial (feet, knots, pounds)
                            </FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="metric" />
                            </FormControl>
                            <FormLabel className="font-normal">
                              Metric (meters, km/h, kilograms)
                            </FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Separator />
            
              {/* API Keys Section */}
              <div className="space-y-8">
                <h3 className="text-lg font-medium flex items-center gap-2"><KeyRound /> API Keys</h3>
                <div className="space-y-8 max-w-lg">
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
                          Required for the Flight Tracker feature.
                          <a href="https://aviationstack.com/signup/free" target="_blank" rel="noopener noreferrer" className="underline hover:text-accent ml-1">
                              Get a free key here.
                          </a>
                        </FormDescription>
                        <FormMessage />
                        <Button type="button" variant="outline" size="sm" onClick={handleTestAviationConnection} disabled={isTestingAviation}>
                          {isTestingAviation ? <Loader2 className="animate-spin" /> : <Plug />}
                          Test Connection
                        </Button>
                      </FormItem>
                    )}
                  />
                  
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
                          Required for the aviation news feed.
                          <a href="https://newsapi.org/register" target="_blank" rel="noopener noreferrer" className="underline hover:text-accent ml-1">
                              Get a free key here.
                          </a>
                        </FormDescription>
                        <FormMessage />
                        <Button type="button" variant="outline" size="sm" onClick={handleTestNewsConnection} disabled={isTestingNews}>
                          {isTestingNews ? <Loader2 className="animate-spin" /> : <Plug />}
                          Test Connection
                        </Button>
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="weatherApiKey"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CheckWX API Key</FormLabel>
                        <FormControl>
                          <Input icon={Cloud} type="password" placeholder="Enter your CheckWX API key" {...field} />
                        </FormControl>
                        <FormDescription>
                          Required for all weather features.
                          <a href="https://www.checkwxapi.com/" target="_blank" rel="noopener noreferrer" className="underline hover:text-accent ml-1">
                              Get a free key here.
                          </a>
                        </FormDescription>
                        <FormMessage />
                        <Button type="button" variant="outline" size="sm" onClick={handleTestWeatherConnection} disabled={isTestingWeather}>
                          {isTestingWeather ? <Loader2 className="animate-spin" /> : <Plug />}
                          Test Connection
                        </Button>
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-4">
                  <Button type="submit">
                    <Save />
                    Save All Settings
                  </Button>
              </div>
            </form>
          </FormProvider>
        </CardContent>
      </Card>
    </div>
  );
}
