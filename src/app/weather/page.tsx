
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader2, AlertTriangle, Cloud, Thermometer, Wind, Eye } from 'lucide-react';
import { useWeatherApiKey } from '@/hooks/use-weather-api-key';
import Link from 'next/link';
import { getWeather } from '@/lib/services/weather-service';
import { Skeleton } from '@/components/ui/skeleton';

interface WeatherResult {
    icao: string;
    metar?: any;
    taf?: any;
}

function WeatherCard({ result }: { result: WeatherResult }) {
    const { metar, taf } = result;

    const formatTime = (dateString: string) => {
        try {
            return new Date(dateString).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC', timeZoneName: 'short' });
        } catch {
            return 'Invalid time';
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>{result.icao.toUpperCase()}</CardTitle>
                <CardDescription>
                    Latest METAR and TAF reports for {metar?.station?.name || result.icao.toUpperCase()}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {metar && (
                    <div className="space-y-3">
                         <h3 className="font-semibold text-lg flex items-center gap-2"><Cloud className="text-accent"/>METAR</h3>
                         <div className="p-4 rounded-md bg-muted/50 border font-mono text-sm">
                            {metar.raw_text}
                         </div>
                         <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div className="flex items-center gap-2"><Wind className="text-muted-foreground" /> <span>{metar.wind?.degrees}° @ {metar.wind?.speed_kts} kts</span></div>
                            <div className="flex items-center gap-2"><Eye className="text-muted-foreground" /> <span>{metar.visibility?.miles} SM</span></div>
                            <div className="flex items-center gap-2"><Cloud className="text-muted-foreground" /> <span>{metar.clouds?.map((c: any) => c.text).join(', ')}</span></div>
                            <div className="flex items-center gap-2"><Thermometer className="text-muted-foreground" /> <span>{metar.temperature?.celsius}°C</span></div>
                         </div>
                    </div>
                )}
                 {taf && (
                    <div className="space-y-3">
                         <h3 className="font-semibold text-lg flex items-center gap-2"><Cloud className="text-accent"/>TAF</h3>
                         <div className="p-4 rounded-md bg-muted/50 border font-mono text-sm">
                            {taf.raw_text}
                         </div>
                         <div className="text-sm text-muted-foreground">
                            Valid from {formatTime(taf.timestamp?.from)} to {formatTime(taf.timestamp?.to)}
                         </div>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

export default function WeatherPage() {
    const { apiKey, isApiKeySet } = useWeatherApiKey();
    const [icaoCodes, setIcaoCodes] = useState('KSEA,KLAX');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [weatherData, setWeatherData] = useState<WeatherResult[]>([]);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        const codes = icaoCodes.split(',').map(c => c.trim()).filter(c => c);
        if (codes.length === 0) {
            setError("Please enter at least one ICAO code.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setWeatherData([]);

        try {
            const [metars, tafs] = await Promise.all([
                getWeather(codes, 'metar', apiKey!),
                getWeather(codes, 'taf', apiKey!)
            ]);
            
            const combinedResults: WeatherResult[] = codes.map(code => {
                const icaoUpper = code.toUpperCase();
                return {
                    icao: icaoUpper,
                    metar: metars.find((m: any) => m.icao === icaoUpper),
                    taf: tafs.find((t: any) => t.icao === icaoUpper)
                }
            });

            setWeatherData(combinedResults);

        } catch (err: any) {
            console.error(err);
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Aviation Weather Center</CardTitle>
          <CardDescription>
            Enter one or more airport ICAO codes (comma-separated) to get the latest METAR and TAF reports.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isApiKeySet ? (
            <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-destructive/50 bg-destructive/10 p-8 text-center">
              <AlertTriangle className="h-10 w-10 text-destructive" />
              <p className="font-semibold text-destructive">CheckWX API Key Required</p>
              <p className="max-w-md text-sm text-destructive/80">
                You need to set your CheckWX API key to use the weather feature. You can get a free key from their website.
              </p>
              <Button asChild>
                <Link href="/settings">Go to Settings</Link>
              </Button>
            </div>
          ) : (
             <form onSubmit={handleSearch} className="flex items-end gap-2">
                <div className="flex-1">
                    <label htmlFor="icao-codes" className="text-sm font-medium text-muted-foreground">ICAO Codes</label>
                    <Input 
                        id="icao-codes"
                        icon={Cloud}
                        value={icaoCodes}
                        onChange={(e) => setIcaoCodes(e.target.value)}
                        placeholder="e.g., KSEA,KLAX,KJFK"
                        className="mt-1"
                    />
                </div>
                <Button type="submit" disabled={isLoading || !icaoCodes}>
                    {isLoading ? <Loader2 className="animate-spin" /> : <Search />}
                    Get Weather
                </Button>
            </form>
          )}
        </CardContent>
      </Card>

    {isLoading && (
        <div className="space-y-4">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
        </div>
    )}

    {error && (
         <Card className="border-destructive bg-destructive/10">
            <CardHeader className="flex-row gap-4 items-center">
                <AlertTriangle className="h-8 w-8 text-destructive" />
                <div>
                    <CardTitle className="text-destructive">Error</CardTitle>
                    <CardDescription className="text-destructive/80">{error}</CardDescription>
                </div>
            </CardHeader>
        </Card>
    )}

    <div className="space-y-6">
        {weatherData.map(result => (
            <WeatherCard key={result.icao} result={result} />
        ))}
    </div>

    </div>
  );
}
