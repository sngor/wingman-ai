
import { Wind, Zap, Droplets, Flame, CloudSnow, MicOff } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface Scenario {
    title: string;
    icon: LucideIcon;
    checklist: string[];
}

export type ScenarioKey = keyof typeof scenarios;

export const scenarios: Record<string, Scenario> = {
  engineFailure: {
    title: 'Engine 1 Failure',
    icon: Wind,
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
  },
  icingConditions: {
    title: 'Icing Conditions Encountered',
    icon: CloudSnow,
    checklist: [
        'Exit icing conditions immediately. Descend, climb, or turn to an area of warmer air.',
        'Activate all available anti-icing and de-icing equipment (pitot heat, wing/prop de-ice).',
        'Increase engine power to maintain airspeed and prevent stall.',
        'Monitor airspeed indicator and be aware of potential stall warnings.',
        'Avoid abrupt maneuvers. Fly the aircraft smoothly.',
        'If performance is degrading, declare an emergency and inform ATC.',
        'Plan for a higher-speed approach and landing, as stall speed will be increased.',
        'Avoid using flaps for landing unless specified by the POH, as it can change stall characteristics.',
    ]
  },
  commFailure: {
    title: 'Loss of Communications',
    icon: MicOff,
    checklist: [
        'Troubleshoot the radio: Check volume, frequency, circuit breakers, and connections.',
        'Attempt to use a secondary radio or handheld transceiver if available.',
        'Set transponder to squawk 7600 to alert ATC of radio failure.',
        'Follow IFR lost comms procedures (AVE-F and MEA) if in IMC.',
        'If in VMC, remain VMC and land as soon as practicable.',
        'Monitor for ATC instructions via light gun signals from the control tower.',
        'Acknowledge light gun signals by rocking wings (day) or flashing nav lights (night).',
        'Fly a standard traffic pattern and be predictable.',
    ]
  }
};
