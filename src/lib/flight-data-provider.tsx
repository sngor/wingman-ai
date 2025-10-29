
'use client';

import React, { createContext, useState, useEffect, ReactNode } from 'react';

export interface FlightData {
  altitude: number;
  speed: number;
  heading: number;
  vSpeed: number;
  latitude: number;
  longitude: number;
}

export const FlightDataContext = createContext<FlightData | null>(null);

const START_LAT = 47.6062; // Seattle
const START_LON = -122.3321;
const DEGREES_PER_SECOND = 0.0001; 

export function FlightDataProvider({ children }: { children: ReactNode }) {
  const [flightData, setFlightData] = useState<FlightData | null>(null);

  useEffect(() => {
    // Start with initial data
    const initialData = {
        altitude: 10000,
        speed: 250,
        heading: 360,
        vSpeed: 0,
        latitude: START_LAT,
        longitude: START_LON,
    };
    setFlightData(initialData);

    const simulationInterval = setInterval(() => {
      setFlightData(prevData => {
        if (!prevData) return null;

        // Simulate a gentle turn
        const newHeading = (prevData.heading + 0.5) % 360;
        
        // Simulate minor altitude and speed fluctuations
        const altitudeChange = (Math.random() - 0.5) * 20;
        const speedChange = (Math.random() - 0.5) * 2;
        const vSpeedChange = (Math.random() - 0.5) * 50;

        // Convert heading to radians for position calculation
        const headingRad = (newHeading * Math.PI) / 180;

        // Update position
        const newLatitude = prevData.latitude + DEGREES_PER_SECOND * Math.cos(headingRad);
        const newLongitude = prevData.longitude + DEGREES_PER_SECOND * Math.sin(headingRad);

        return {
          altitude: Math.max(5000, prevData.altitude + altitudeChange),
          speed: Math.max(200, prevData.speed + speedChange),
          heading: newHeading,
          vSpeed: prevData.vSpeed + vSpeedChange,
          latitude: newLatitude,
          longitude: newLongitude
        };
      });
    }, 2000); // Update every 2 seconds

    return () => clearInterval(simulationInterval);
  }, []);

  return (
    <FlightDataContext.Provider value={flightData}>
      {children}
    </FlightDataContext.Provider>
  );
}
