
import { Wind, Zap, Droplets, Flame } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface Scenario {
    title: string;
    icon: LucideIcon;
    diversions: {
        name: string;
        distance: string;
        runway: string;
        fuel: string;
        ils: boolean;
    }[];
    checklist: string[];
}

export type ScenarioKey = keyof typeof scenarios;

export const scenarios: Record<string, Scenario> = {
  engineFailure: {
    title: 'Engine 1 Failure',
    icon: Wind,
    diversions: [
      { name: 'KPAE - Paine Field', distance: '25 NM', runway: '11,000 ft', fuel: '-250 lbs', ils: true },
      { name: 'KBFI - Boeing Field', distance: '35 NM', runway: '10,000 ft', fuel: '-350 lbs', ils: true },
       { name: 'S43 - Harvey Field', distance: '18 NM', runway: '2,671 ft', fuel: '-180 lbs', ils: false },
    ],
    checklist: [
      'Maintain directional control and level flight.',
      'Set max continuous thrust on operative engine.',
      'Pitch for Vyse (best single-engine speed).',
      'Retract landing gear and flaps when clear.',
      'Identify, verify, and feather failed engine.',
      'Execute engine securing procedure.',
      'Declare an emergency and communicate with ATC.',
      'Plan and execute diversion to nearest suitable airport.',
    ],
  },
  electricalFailure: {
    title: 'Total Electrical Failure',
    icon: Zap,
    diversions: [
      { name: 'KTIW - Tacoma Narrows', distance: '15 NM', runway: '5,002 ft', fuel: '-150 lbs', ils: true },
      { name: 'KSEA - SeaTac Intl', distance: '28 NM', runway: '11,901 ft', fuel: '-280 lbs', ils: true },
      { name: 'KOLM - Olympia Regional', distance: '40 NM', runway: '5,501 ft', fuel: '-400 lbs', ils: true },
    ],
    checklist: [
      'Check master switch and circuit breakers.',
      'Attempt to reset main alternator/generator.',
      'Activate standby battery/alternator if available.',
      'Shed non-essential electrical load immediately.',
      'Transition to standby flight instruments.',
      'Inform ATC of situation if comms are available.',
      'Prepare for a no-flaps, gear-down landing if manual extension is required.',
      'Use visual approach procedures for landing.',
    ],
  },
  hydraulicFailure: {
    title: 'Complete Hydraulic Failure',
    icon: Droplets,
    diversions: [
        { name: 'KAWO - Arlington Municipal', distance: '22 NM', runway: '5,332 ft', fuel: '-220 lbs', ils: true },
        { name: 'KBLI - Bellingham Intl', distance: '55 NM', runway: '6,701 ft', fuel: '-550 lbs', ils: true },
        { name: 'KNUW - Whidbey Island NAS', distance: '30 NM', runway: '8,000 ft', fuel: '-300 lbs', ils: true },
    ],
    checklist: [
        'Maintain aircraft control; higher control forces expected.',
        'Check hydraulic fluid quantity and pressure gauges.',
        'Attempt to isolate leak by turning off pumps one by one.',
        'If pressure is lost, deploy manual/alternate systems for flight controls.',
        'Use alternate landing gear extension procedure.',
        'Plan for a long, straight-in approach.',
        'Braking may be limited or unavailable; use aerodynamic braking.',
        'Declare an emergency and inform ATC of control difficulties.',
    ]
  },
  cabinFire: {
    title: 'Cabin Fire In-Flight',
    icon: Flame,
    diversions: [
      { name: 'KSEA - SeaTac Intl', distance: '28 NM', runway: '11,901 ft', fuel: '-280 lbs', ils: true },
      { name: 'KPAE - Paine Field', distance: '25 NM', runway: '11,000 ft', fuel: '-250 lbs', ils: true },
      { name: 'KOLM - Olympia Regional', distance: '40 NM', runway: '5,501 ft', fuel: '-400 lbs', ils: true },
    ],
    checklist: [
        'Don oxygen masks immediately and establish communication.',
        'Identify the source of the fire or smoke.',
        'Turn off all non-essential electrical equipment.',
        'Close cabin vents and air conditioning to stop smoke spread.',
        'Use the fire extinguisher on the base of the fire.',
        'Initiate an emergency descent to the nearest suitable airport.',
        'Declare "Mayday" and inform ATC of the fire and your intentions.',
        'Prepare for an emergency evacuation after landing.',
    ]
  }
};
