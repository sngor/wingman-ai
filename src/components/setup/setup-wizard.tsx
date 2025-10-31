
'use client';

import { useState, useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { KeyRound, Newspaper, Cloud, CheckCircle2, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { testApiConnection as testAviationStack } from '@/lib/services/flight-service';
import { testApiConnection as testNewsApi } from '@/lib/services/news-service';
import { testApiConnection as testWeather } from '@/lib/services/weather-service';

const TOTAL_STEPS = 4;

const formSchema = z.object({
  aviationStackApiKey: z.string().optional(),
  newsApiKey: z.string().optional(),
  weatherApiKey: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export function SetupWizard() {
  const [isOpen, setIsOpen] = useState(true);
  const [currentStep, setCurrentStep] = useState(1);
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isTesting, setIsTesting] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      aviationStackApiKey: '',
      newsApiKey: '',
      weatherApiKey: '',
    },
  });

  const finishSetup = () => {
    if (!user || !firestore) return;
    const userProfileRef = doc(firestore, 'userProfiles', user.uid);
    updateDocumentNonBlocking(userProfileRef, { hasCompletedSetup: true });
    setIsOpen(false);
    toast({
      title: 'Setup Complete!',
      description: "You're all set. Welcome to Wingman AI!",
    });
  };

  const handleNext = async () => {
    let isValid = true;
    setIsTesting(true);

    try {
      if (currentStep === 1) {
        const key = form.getValues('aviationStackApiKey');
        if (key) await testAviationStack(key);
      } else if (currentStep === 2) {
        const key = form.getValues('newsApiKey');
        if (key) await testNewsApi(key);
      } else if (currentStep === 3) {
        const key = form.getValues('weatherApiKey');
        if (key) await testWeather(key);
      }
    } catch (error: any) {
      isValid = false;
      toast({
        variant: 'destructive',
        title: 'API Key Invalid',
        description: error.message || 'Please check the key and try again.',
      });
    } finally {
      setIsTesting(false);
    }

    if (isValid) {
      const values = form.getValues();
       if (!user || !firestore) return;
        const userProfileRef = doc(firestore, 'userProfiles', user.uid);
        updateDocumentNonBlocking(userProfileRef, {
            aviationStackApiKey: values.aviationStackApiKey,
            newsApiKey: values.newsApiKey,
            weatherApiKey: values.weatherApiKey,
        });

      if (currentStep < TOTAL_STEPS) {
        setCurrentStep(currentStep + 1);
      } else {
        finishSetup();
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[480px]" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Welcome to Wingman AI!</DialogTitle>
          <DialogDescription>Let's get your API keys configured for the full experience.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Progress value={(currentStep / TOTAL_STEPS) * 100} />
          <FormProvider {...form}>
            <form className="space-y-4">
              {currentStep === 1 && (
                <FormField
                  control={form.control}
                  name="aviationStackApiKey"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><KeyRound /> AviationStack API Key</FormLabel>
                      <FormControl><Input type="password" placeholder="Required for Flight Tracker" {...field} /></FormControl>
                      <FormMessage />
                      <p className="text-xs text-muted-foreground">Get a free key from <a href="https://aviationstack.com" target="_blank" rel="noopener noreferrer" className="underline">aviationstack.com</a>.</p>
                    </FormItem>
                  )}
                />
              )}
              {currentStep === 2 && (
                <FormField
                  control={form.control}
                  name="newsApiKey"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><Newspaper /> NewsAPI.org API Key</FormLabel>
                      <FormControl><Input type="password" placeholder="Required for News Feed" {...field} /></FormControl>
                      <FormMessage />
                       <p className="text-xs text-muted-foreground">Get a free key from <a href="https://newsapi.org" target="_blank" rel="noopener noreferrer" className="underline">newsapi.org</a>.</p>
                    </FormItem>
                  )}
                />
              )}
              {currentStep === 3 && (
                <FormField
                  control={form.control}
                  name="weatherApiKey"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><Cloud /> CheckWX API Key</FormLabel>
                      <FormControl><Input type="password" placeholder="Required for Weather features" {...field} /></FormControl>
                      <FormMessage />
                       <p className="text-xs text-muted-foreground">Get a free key from <a href="https://www.checkwxapi.com" target="_blank" rel="noopener noreferrer" className="underline">checkwx.com</a>.</p>
                    </FormItem>
                  )}
                />
              )}
               {currentStep === 4 && (
                    <div className="text-center p-8 flex flex-col items-center gap-4">
                        <CheckCircle2 className="w-16 h-16 text-green-500" />
                        <h3 className="text-xl font-semibold">All Done!</h3>
                        <p className="text-muted-foreground">
                            You're ready to use all the features of Wingman AI. Click Finish to get started.
                        </p>
                    </div>
                )}
            </form>
          </FormProvider>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={finishSetup}>Skip for Now</Button>
          <Button onClick={handleNext} disabled={isTesting}>
            {isTesting && <Loader2 className="animate-spin mr-2" />}
            {currentStep === TOTAL_STEPS ? 'Finish' : 'Save and Continue'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
