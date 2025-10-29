
'use client';

import { useState, useEffect, useContext } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, ListChecks, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { scenarios, type ScenarioKey } from '@/lib/scenarios';
import { FlightDataContext, FlightDataProvider } from '@/lib/flight-data-provider';
import { diversionPlanner, DiversionPlannerOutput } from '@/ai/flows/diversion-planner-flow';
import { Skeleton } from '@/components/ui/skeleton';

function WhatIfContent() {
  const [selectedScenario, setSelectedScenario] = useState<ScenarioKey>('engineFailure');
  const scenarioData = scenarios[selectedScenario];
  const ScenarioIcon = scenarioData.icon;
  const flightData = useContext(FlightDataContext);

  const [diversions, setDiversions] = useState<DiversionPlannerOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    async function getDiversions() {
      if (!flightData) return;

      setIsLoading(true);
      setDiversions(null);
      try {
        const result = await diversionPlanner({
          currentLocation: {
            latitude: flightData.latitude,
            longitude: flightData.longitude,
          },
          scenario: selectedScenario,
        });
        setDiversions(result);
      } catch (error) {
        console.error("Failed to get diversions:", error);
      } finally {
        setIsLoading(false);
      }
    }
    getDiversions();
  }, [flightData, selectedScenario]);


  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>"What If" Scenario Planner</CardTitle>
          <CardDescription>
            Select a potential failure scenario to instantly see relevant diversion options and emergency checklists based on simulated current conditions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select onValueChange={(value) => setSelectedScenario(value as ScenarioKey)} defaultValue={selectedScenario}>
            <SelectTrigger className="w-full md:w-[300px]">
              <SelectValue placeholder="Select a scenario" />
            </SelectTrigger>
            <SelectContent>
              {Object.keys(scenarios).map((key) => (
                <SelectItem key={key} value={key}>{scenarios[key as ScenarioKey].title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="text-accent" /> Nearest Diversion Airports
            </CardTitle>
            <CardDescription>Dynamically calculated based on current position and scenario.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading && (
              <div className="space-y-4">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            )}
            {diversions?.airports.map(airport => (
              <div key={airport.name} className="flex items-start justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50">
                <div>
                  <p className="font-semibold">{airport.name} ({airport.icao})</p>
                  <div className="text-sm text-muted-foreground flex items-center flex-wrap gap-x-4 gap-y-1 mt-1">
                    <span>Runway: {airport.runwayLength} ft</span>
                    {airport.ils && <Badge variant="outline" className="text-green-400 border-green-400/50">ILS Available</Badge>}
                  </div>
                </div>
                <div className="text-right flex-shrink-0 ml-4">
                  <p className="font-bold text-lg">{airport.distance.toFixed(0)} NM</p>
                  <p className="text-sm text-destructive">~{airport.fuelNeeded.toFixed(0)} lbs</p>
                </div>
              </div>
            ))}
             {!isLoading && !diversions &&
                <div className="flex h-40 w-full items-center justify-center rounded-lg border-2 border-dashed bg-muted/50">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground text-center">
                        <Loader2 className="h-8 w-8 animate-spin" />
                        <p>Waiting for flight data...</p>
                    </div>
                </div>
             }
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ListChecks className="text-accent" /> Quick-Reference Checklist
            </CardTitle>
            <CardDescription className="flex items-center gap-2">
                <ScenarioIcon className="h-4 w-4" /> {scenarioData.title}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {scenarioData.checklist.map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-mono mt-0.5">{index + 1}</div>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function WhatIfPage() {
  return (
    <FlightDataProvider>
      <WhatIfContent />
    </FlightDataProvider>
  )
}
