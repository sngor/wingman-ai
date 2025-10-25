'use client';

import { useState } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Fuel, Wind, Zap, ListChecks } from 'lucide-react';

const scenarios = {
  engineFailure: {
    title: 'Engine 1 Failure',
    diversions: [
      { name: 'KPAE - Paine Field', distance: '25 NM', runway: '11,000 ft', fuel: '-250 lbs' },
      { name: 'KBFI - Boeing Field', distance: '35 NM', runway: '10,000 ft', fuel: '-350 lbs' },
    ],
    checklist: [
      'Maintain directional control',
      'Set max thrust on operative engine',
      'Pitch for Vyse (best single-engine speed)',
      'Retract gear and flaps',
      'Identify and verify failed engine',
      'Feather and secure failed engine',
    ],
  },
  electricalFailure: {
    title: 'Total Electrical Failure',
    diversions: [
      { name: 'KTIW - Tacoma Narrows', distance: '15 NM', runway: '5,000 ft', fuel: '-150 lbs' },
      { name: 'KSEA - SeaTac Intl', distance: '28 NM', runway: '12,000 ft', fuel: '-280 lbs' },
    ],
    checklist: [
      'Check circuit breakers',
      'Attempt to reset main generator',
      'Activate standby alternator/battery',
      'Shed non-essential electrical load',
      'Use standby instruments',
      'Inform ATC of situation if comms available',
    ],
  },
};

type ScenarioKey = keyof typeof scenarios;

export default function WhatIfPage() {
  const [selectedScenario, setSelectedScenario] = useState<ScenarioKey>('engineFailure');
  const scenarioData = scenarios[selectedScenario];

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
              <SelectItem value="engineFailure">Engine 1 Failure</SelectItem>
              <SelectItem value="electricalFailure">Total Electrical Failure</SelectItem>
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
            <CardDescription>Calculated based on current winds, terrain, and performance.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {scenarioData.diversions.map(airport => (
              <div key={airport.name} className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="font-semibold">{airport.name}</p>
                  <p className="text-sm text-muted-foreground">Runway: {airport.runway}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold font-headline">{airport.distance}</p>
                  <p className="text-sm text-destructive">{airport.fuel}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ListChecks className="text-accent" /> Quick-Reference Checklist
            </CardTitle>
            <CardDescription>{scenarioData.title}</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {scenarioData.checklist.map((item, index) => (
                <li key={index} className="flex items-center gap-3">
                  <div className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs">{index + 1}</div>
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
