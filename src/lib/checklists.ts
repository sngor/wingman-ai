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

export const aircraftChecklists: Checklist[] = [
  {
    id: 'c172-preflight',
    title: 'Cessna 172 - Pre-Flight Inspection',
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
    id: 'c172-takeoff',
    title: 'Cessna 172 - Normal Takeoff',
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
  }
];
