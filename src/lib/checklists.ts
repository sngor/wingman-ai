
export interface ChecklistItem {
  id: string;
  title: string;
  action: string;
}

export interface Checklist {
  id: string;
  title: string;
  items: ChecklistItem[];
}

export interface ChecklistGroup {
  id: string;
  title: string;
  checklists: Checklist[];
}

export const aircraftChecklists: ChecklistGroup[] = [
  {
    id: 'c172-pre-flight',
    title: 'Pre-Flight',
    checklists: [
      {
        id: 'c172-inspection',
        title: 'Pre-Flight Inspection',
        items: [
          { id: 'cabin-docs', title: '1. Cabin', action: 'ARROW Docs - Check' },
          { id: 'cabin-hobbs', title: '2. Cabin', action: 'Hobbs/Tach - Record' },
          { id: 'control-lock', title: '3. Cabin', action: 'Control Lock - Remove' },
          { id: 'ignition', title: '4. Cabin', action: 'Ignition - OFF' },
          { id: 'avionics', title: '5. Cabin', action: 'Avionics Master - OFF' },
          { id: 'master-switch', title: '6. Cabin', action: 'Master Switch - ON' },
          { id: 'fuel-qty', title: '7. Cabin', action: 'Fuel Quantity - Check' },
          { id: 'flaps-down', title: '8. Cabin', action: 'Flaps - Extend' },
          { id: 'master-off', title: '9. Cabin', action: 'Master Switch - OFF' },
          { id: 'empennage', title: '10. Empennage', action: 'Check surfaces, tie-down - Secure, Remove' },
          { id: 'right-wing-trailing', title: '11. Right Wing', action: 'Flap, Aileron - Check' },
          { id: 'right-wing-tip', title: '12. Right Wing', action: 'Tip, Nav Light - Check' },
          { id: 'right-wing-leading', title: '13. Right Wing', action: 'Leading Edge, Stall Horn - Check' },
          { id: 'right-fuel', title: '14. Right Wing', action: 'Fuel Tank - Sump & Check Qty' },
          { id: 'right-gear', title: '15. Right Wing', action: 'Tire, Strut, Brakes - Check' },
          { id: 'nose', title: '16. Nose', action: 'Propeller, Spinner, Air Inlets - Check' },
          { id: 'oil', title: '17. Nose', action: 'Engine Oil - Check Level (6-8qts)' },
          { id: 'nose-fuel', title: '18. Nose', action: 'Fuel Strainer - Sump' },
          { id: 'nose-gear', title: '19. Nose', action: 'Tire, Strut - Check' },
          { id: 'left-gear', title: '20. Left Wing', action: 'Tire, Strut, Brakes - Check' },
          { id: 'left-fuel', title: '21. Left Wing', action: 'Fuel Tank - Sump & Check Qty' },
          { id: 'left-wing-leading', title: '22. Left Wing', action: 'Pitot Tube, Leading Edge - Remove Cover, Check' },
          { id: 'left-wing-tip', title: '23. Left Wing', action: 'Tip, Nav Light, Tie-Down - Check, Remove' },
          { id: 'left-wing-trailing', title: '24. Left Wing', action: 'Aileron, Flap - Check' },
        ],
      },
      {
        id: 'c172-before-start',
        title: 'Before Starting Engine',
        items: [
            { id: 'preflight-complete', title: '1. Preflight Inspection', action: 'Complete' },
            { id: 'seats', title: '2. Seats, Belts, Harnesses', action: 'Adjust and Lock' },
            { id: 'fuel-selector', title: '3. Fuel Selector', action: 'Both' },
            { id: 'circuit-breakers', title: '4. Circuit Breakers', action: 'Check In' },
            { id: 'avionics-masters', title: '5. Avionics Master Switches', action: 'OFF' },
        ]
      }
    ]
  },
  {
    id: 'c172-in-flight',
    title: 'In-Flight',
    checklists: [
        {
        id: 'c172-takeoff',
        title: 'Normal Takeoff',
        items: [
            { id: 'brake-test', title: '1. Brake Test', action: 'Perform during initial taxi.' },
            { id: 'flaps-takeoff', title: '2. Flaps', action: 'Set to 0° - 10°' },
            { id: 'trim', title: '3. Trim', action: 'Set for Takeoff' },
            { id: 'throttle', title: '4. Throttle', action: 'Full Power' },
            { id: 'airspeed-alive', title: '5. Airspeed', action: 'Indicator is alive' },
            { id: 'rotate', title: '6. Rotation', action: 'Rotate at 55 KIAS' },
            { id: 'climb', title: '7. Climb Speed', action: 'Establish Vy (79 KIAS)' },
            { id: 'flaps-retract', title: '8. Flaps', action: 'Retract after clearing obstacles' },
        ]
      },
      {
        id: 'c172-cruise',
        title: 'Cruise',
        items: [
            { id: 'cruise-power', title: '1. Power', action: 'Set as required (e.g., 2300 RPM)' },
            { id: 'cruise-trim', title: '2. Trim', action: 'Adjust for level flight' },
            { id: 'cruise-mixture', title: '3. Mixture', action: 'Lean for cruise' },
            { id: 'cruise-instruments', title: '4. Engine Instruments', action: 'Monitor' },
            { id: 'cruise-fuel', title: '5. Fuel Selector', action: 'Both (or as required)' },
        ]
      },
      {
        id: 'c172-descent',
        title: 'Descent',
        items: [
            { id: 'desc-briefing', title: '1. Approach Briefing', action: 'Complete' },
            { id: 'desc-fuel', title: '2. Fuel Selector', action: 'Both' },
            { id: 'desc-mixture', title: '3. Mixture', action: 'Enrich as required' },
            { id: 'desc-power', title: '4. Power', action: 'Reduce as required' },
            { id: 'desc-instruments', title: '5. Brakes', action: 'Check pressure' },
        ]
      },
       {
        id: 'c172-before-landing',
        title: 'Before Landing',
        items: [
            { id: 'land-seats', title: '1. Seats, Belts', action: 'Upright and secure' },
            { id: 'land-gear', title: '2. Landing Gear', action: 'Down (if applicable, confirm)' },
            { id: 'land-mixture', title: '3. Mixture', action: 'Full Rich' },
            { id: 'land-prop', title: '4. Propeller', action: 'High RPM (if applicable)' },
            { id: 'land-flaps', title: '5. Flaps', action: 'As required' },
        ]
      }
    ]
  },
  {
    id: 'c172-post-flight',
    title: 'Post-Flight',
    checklists: [
      {
        id: 'c172-after-landing',
        title: 'After Landing',
        items: [
          { id: 'post-flaps', title: '1. Flaps', action: 'Retract' },
          { id: 'post-trim', title: '2. Trim', action: 'Reset to neutral' },
          { id: 'post-lights', title: '3. Lights', action: 'As required (Strobe OFF)' },
        ]
      },
      {
        id: 'c172-shutdown',
        title: 'Shutdown',
        items: [
          { id: 'shut-parking-brake', title: '1. Parking Brake', action: 'Set' },
          { id: 'shut-avionics', title: '2. Avionics', action: 'OFF' },
          { id: 'shut-mixture', title: '3. Mixture', action: 'Idle Cut-Off' },
          { id: 'shut-ignition', title: '4. Ignition', action: 'OFF' },
          { id: 'shut-master', title: '5. Master Switch', action: 'OFF' },
          { id: 'shut-hobbs', title: '6. Hobbs/Tach', action: 'Record end time' },
          { id: 'shut-controls', title: '7. Control Lock', action: 'Install' },
        ]
      }
    ]
  }
];
