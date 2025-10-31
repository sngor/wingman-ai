
export interface ChecklistItem {
  id: string;
  title: string;
  action: string;
  rationale?: string;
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
          { id: 'cabin-docs', title: '1. Cabin', action: 'ARROW Docs - Check', rationale: 'Ensures all required legal documents (Airworthiness, Registration, Radio, Operating Handbook, Weight & Balance) are on board.' },
          { id: 'cabin-hobbs', title: '2. Cabin', action: 'Hobbs/Tach - Record', rationale: 'Records flight time for maintenance tracking and billing.' },
          { id: 'control-lock', title: '3. Cabin', action: 'Control Lock - Remove', rationale: 'Unlocks flight controls (ailerons, elevator, rudder) to allow for flight.' },
          { id: 'ignition', title: '4. Cabin', action: 'Ignition - OFF', rationale: 'Confirms the magnetos are off to prevent accidental engine start.' },
          { id: 'avionics', title: '5. Cabin', action: 'Avionics Master - OFF', rationale: 'Protects sensitive electronics from voltage spikes during engine start.' },
          { id: 'master-switch', title: '6. Cabin', action: 'Master Switch - ON', rationale: 'Powers the electrical system to check fuel gauges and extend flaps.' },
          { id: 'fuel-qty', title: '7. Cabin', action: 'Fuel Quantity - Check', rationale: 'Verifies the amount of fuel in the tanks via the gauges.' },
          { id: 'flaps-down', title: '8. Cabin', action: 'Flaps - Extend', rationale: 'Allows for a full inspection of the flaps and their mechanisms.' },
          { id: 'master-off', title: '9. Cabin', action: 'Master Switch - OFF', rationale: 'Conserves battery power during the rest of the walk-around.' },
          { id: 'empennage', title: '10. Empennage', action: 'Check surfaces, tie-down - Secure, Remove', rationale: 'Inspects the tail section for damage and removes the tie-down rope.' },
          { id: 'right-wing-trailing', title: '11. Right Wing', action: 'Flap, Aileron - Check', rationale: 'Checks for damage, proper movement, and security of the control surfaces.' },
          { id: 'right-wing-tip', title: '12. Right Wing', action: 'Tip, Nav Light - Check', rationale: 'Inspects for damage to the wingtip and navigation light.' },
          { id: 'right-wing-leading', title: '13. Right Wing', action: 'Leading Edge, Stall Horn - Check', rationale: 'Inspects for dents or damage and ensures the stall warning vent is clear.' },
          { id: 'right-fuel', title: '14. Right Wing', action: 'Fuel Tank - Sump & Check Qty', rationale: 'Visually confirms fuel level and sumps tank to check for water or contaminants.' },
          { id: 'right-gear', title: '15. Right Wing', action: 'Tire, Strut, Brakes - Check', rationale: 'Checks for proper tire inflation, oleo strut extension, and brake line integrity.' },
          { id: 'nose', title: '16. Nose', action: 'Propeller, Spinner, Air Inlets - Check', rationale: 'Inspects for nicks, cracks, and security. Ensures cooling inlets are clear.' },
          { id: 'oil', title: '17. Nose', action: 'Engine Oil - Check Level (6-8qts)', rationale: 'Ensures sufficient oil for engine lubrication and cooling. C172S typically requires 6-8 quarts.' },
          { id: 'nose-fuel', title: '18. Nose', action: 'Fuel Strainer - Sump', rationale: 'Drains the lowest point of the fuel system to check for contaminants.' },
          { id: 'nose-gear', title: '19. Nose', action: 'Tire, Strut - Check', rationale: 'Checks for proper tire inflation and oleo strut extension.' },
          { id: 'left-gear', title: '20. Left Wing', action: 'Tire, Strut, Brakes - Check', rationale: 'Checks for proper tire inflation, oleo strut extension, and brake line integrity.' },
          { id: 'left-fuel', title: '21. Left Wing', action: 'Fuel Tank - Sump & Check Qty', rationale: 'Visually confirms fuel level and sumps tank to check for water or contaminants.' },
          { id: 'left-wing-leading', title: '22. Left Wing', action: 'Pitot Tube, Leading Edge - Remove Cover, Check', rationale: 'Ensures pitot tube and static port are clear for accurate airspeed and altitude readings.' },
          { id: 'left-wing-tip', title: '23. Left Wing', action: 'Tip, Nav Light, Tie-Down - Check, Remove', rationale: 'Inspects for damage, checks light, and removes tie-down rope.' },
          { id: 'left-wing-trailing', title: '24. Left Wing', action: 'Aileron, Flap - Check', rationale: 'Checks for damage, proper movement, and security of the control surfaces.' },
        ],
      },
      {
        id: 'c172-before-start',
        title: 'Before Starting Engine',
        items: [
            { id: 'preflight-complete', title: '1. Preflight Inspection', action: 'Complete', rationale: 'Final confirmation that the external walk-around inspection is finished.' },
            { id: 'seats', title: '2. Seats, Belts, Harnesses', action: 'Adjust and Lock', rationale: 'Ensures occupants are secure and pilot can reach all controls.' },
            { id: 'fuel-selector', title: '3. Fuel Selector', action: 'Both', rationale: 'Ensures fuel is drawn from both wing tanks to prevent imbalance.' },
            { id: 'circuit-breakers', title: '4. Circuit Breakers', action: 'Check In', rationale: 'Verifies that all electrical circuits are active and ready.' },
            { id: 'avionics-masters', title: '5. Avionics Master Switches', action: 'OFF', rationale: 'Protects sensitive electronics from voltage spikes during engine start.' },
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
            { id: 'brake-test', title: '1. Brake Test', action: 'Perform during initial taxi.', rationale: 'Confirms braking effectiveness before increasing speed.' },
            { id: 'flaps-takeoff', title: '2. Flaps', action: 'Set to 0° - 10°', rationale: 'Increases lift for a shorter takeoff roll, especially on short or soft fields.' },
            { id: 'trim', title: '3. Trim', action: 'Set for Takeoff', rationale: 'Reduces control pressure needed to maintain a climb attitude after liftoff.' },
            { id: 'throttle', title: '4. Throttle', action: 'Full Power', rationale: 'Ensures maximum available power is used for takeoff.' },
            { id: 'airspeed-alive', title: '5. Airspeed', action: 'Indicator is alive', rationale: 'Confirms the pitot-static system is working before committing to takeoff.' },
            { id: 'rotate', title: '6. Rotation', action: 'Rotate at 55 KIAS', rationale: 'Initiates liftoff at a safe speed with sufficient control authority.' },
            { id: 'climb', title: '7. Climb Speed', action: 'Establish Vy (79 KIAS)', rationale: 'Vy (Best Rate of Climb) provides the greatest altitude gain in a given time.' },
            { id: 'flaps-retract', title: '8. Flaps', action: 'Retract after clearing obstacles', rationale: 'Reduces drag to improve climb performance once flaps are no longer needed.' },
        ]
      },
      {
        id: 'c172-cruise',
        title: 'Cruise',
        items: [
            { id: 'cruise-power', title: '1. Power', action: 'Set as required (e.g., 2300 RPM)', rationale: 'Adjusts engine output for the desired cruise speed and fuel burn.' },
            { id: 'cruise-trim', title: '2. Trim', action: 'Adjust for level flight', rationale: 'Relieves control pressures, reducing pilot workload.' },
            { id: 'cruise-mixture', title: '3. Mixture', action: 'Lean for cruise', rationale: 'Optimizes the fuel-air ratio for better fuel efficiency and engine performance at altitude.' },
            { id: 'cruise-instruments', title: '4. Engine Instruments', action: 'Monitor', rationale: 'Regularly checks temperatures and pressures to ensure the engine is operating normally.' },
            { id: 'cruise-fuel', title: '5. Fuel Selector', action: 'Both (or as required)', rationale: 'Ensures continuous fuel flow and helps manage fuel balance.' },
        ]
      },
      {
        id: 'c172-descent',
        title: 'Descent',
        items: [
            { id: 'desc-briefing', title: '1. Approach Briefing', action: 'Complete', rationale: 'Mentally prepares the pilot for the landing phase, reviewing airport info, frequencies, and procedures.' },
            { id: 'desc-fuel', title: '2. Fuel Selector', action: 'Both', rationale: 'Confirms fuel is available from both tanks for the approach and potential go-around.' },
            { id: 'desc-mixture', title: '3. Mixture', action: 'Enrich as required', rationale: 'Prepares the engine for higher power settings needed during approach or a go-around.' },
            { id: 'desc-power', title: '4. Power', action: 'Reduce as required', rationale: 'Controls the rate of descent to follow the desired glide path.' },
            { id: 'desc-instruments', title: '5. Brakes', action: 'Check pressure', rationale: 'Confirms that the brake system has hydraulic pressure before landing.' },
        ]
      },
       {
        id: 'c172-before-landing',
        title: 'Before Landing',
        items: [
            { id: 'land-seats', title: '1. Seats, Belts', action: 'Upright and secure', rationale: 'Ensures occupants are in the safest position for landing.' },
            { id: 'land-gear', title: '2. Landing Gear', action: 'Down (if applicable, confirm)', rationale: 'The most critical step for retractable-gear aircraft to ensure the wheels are ready for landing.' },
            { id: 'land-mixture', title: '3. Mixture', action: 'Full Rich', rationale: 'Provides maximum power availability for a potential go-around.' },
            { id: 'land-prop', title: '4. Propeller', action: 'High RPM (if applicable)', rationale: 'Sets the propeller to a low pitch/high RPM setting for maximum thrust in a go-around.' },
            { id: 'land-flaps', title: '5. Flaps', action: 'As required', rationale: 'Increases lift and drag, allowing for a steeper approach and slower landing speed.' },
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
          { id: 'post-flaps', title: '1. Flaps', action: 'Retract', rationale: 'Cleans up the aircraft configuration and prevents damage to the flaps while taxiing.' },
          { id: 'post-trim', title: '2. Trim', action: 'Reset to neutral', rationale: 'Sets the aircraft up for the next flight with the trim in a takeoff position.' },
          { id: 'post-lights', title: '3. Lights', action: 'As required (Strobe OFF)', rationale: 'Turns off high-intensity strobe lights to avoid blinding other pilots on the ground.' },
        ]
      },
      {
        id: 'c172-shutdown',
        title: 'Shutdown',
        items: [
          { id: 'shut-parking-brake', title: '1. Parking Brake', action: 'Set', rationale: 'Secures the aircraft and prevents it from rolling.' },
          { id: 'shut-avionics', title: '2. Avionics', action: 'OFF', rationale: 'Safely powers down all sensitive electronics before cutting main power.' },
          { id: 'shut-mixture', title: '3. Mixture', action: 'Idle Cut-Off', rationale: 'Shuts off fuel flow to the engine, stopping combustion.' },
          { id: 'shut-ignition', title: '4. Ignition', action: 'OFF', rationale: 'Deactivates the magnetos to ensure the engine cannot accidentally start.' },
          { id: 'shut-master', title: '5. Master Switch', action: 'OFF', rationale: 'Cuts all power from the battery to the electrical bus, preventing battery drain.' },
          { id: 'shut-hobbs', title: '6. Hobbs/Tach', action: 'Record end time', rationale: 'Records the final time for maintenance and logging purposes.' },
          { id: 'shut-controls', title: '7. Control Lock', action: 'Install', rationale: 'Secures the flight controls to prevent wind damage while parked.' },
        ]
      }
    ]
  }
];
