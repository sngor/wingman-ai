
'use server';

/**
 * @fileOverview This flow processes raw flight data from the AviationStack API into a structured format.
 * 
 * - processFlightData - A function that transforms raw AviationStack API data into a clean, structured format for the UI.
 * - ProcessedFlightData - The output type for the processFlightData function, representing the cleaned flight data.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { format, parseISO, differenceInMinutes } from 'date-fns';

// Zod schema for the raw data we expect from the AviationStack API
const AviationStackFlightDataSchema = z.object({
  pagination: z.any(),
  data: z.array(z.any()),
});

// The final, cleaned-up data structure we want our flow to return
const ProcessedFlightDataSchema = z.object({
  flight: z.object({
    iata: z.string().nullable(),
    status: z.string(),
  }),
  departure: z.object({
    airport: z.string().nullable(),
    timezone: z.string().nullable(),
    iata: z.string().nullable(),
    icao: z.string().nullable(),
    gate: z.string().nullable(),
    scheduled: z.string(),
    actual: z.string().nullable(),
  }),
  arrival: z.object({
    airport: z.string().nullable(),
    timezone: z.string().nullable(),
    iata: z.string().nullable(),
    icao: z.string().nullable(),
    gate: z.string().nullable(),
    scheduled: z.string(),
    estimated: z.string().nullable(),
  }),
  airline: z.object({
    name: z.string().nullable(),
  }),
  aircraft: z.object({
    type: z.string().nullable(),
    registration: z.string().nullable(),
  }),
  live: z
    .object({
      latitude: z.number(),
      longitude: z.number(),
      altitude: z.number(),
      direction: z.number(),
      speed_horizontal: z.number(),
      is_ground: z.boolean(),
    })
    .nullable(),
  progress: z
    .object({
      elapsedMinutes: z.number(),
      totalMinutes: z.number(),
      percentage: z.number(),
    })
    .nullable(),
});

export type ProcessedFlightData = z.infer<typeof ProcessedFlightDataSchema>;

function calculateProgress(flightData: any) {
  const depScheduled = flightData.departure.scheduled;
  const arrScheduled = flightData.arrival.scheduled;
  const depActual = flightData.departure.actual || flightData.departure.scheduled; // Fallback to scheduled if not available

  if (!depScheduled || !arrScheduled) {
    return null;
  }

  try {
    const depScheduledDate = parseISO(depScheduled);
    const arrScheduledDate = parseISO(arrScheduled);
    const depActualDate = parseISO(depActual);
    const now = new Date();

    const totalMinutes = differenceInMinutes(arrScheduledDate, depScheduledDate);
    const elapsedMinutes = differenceInMinutes(now, depActualDate);

    if (totalMinutes <= 0 || elapsedMinutes < 0) {
      return null;
    }

    const percentage = Math.min(Math.max((elapsedMinutes / totalMinutes) * 100, 0), 100);

    return {
      totalMinutes,
      elapsedMinutes,
      percentage,
    };
  } catch (error) {
    console.error("Error calculating flight progress:", error);
    return null;
  }
}

const processFlightDataFlow = ai.defineFlow(
  {
    name: 'processFlightDataFlow',
    inputSchema: AviationStackFlightDataSchema,
    outputSchema: ProcessedFlightDataSchema,
  },
  async (apiResponse) => {
    // This flow now only transforms data, it doesn't fetch it.
    const flightData = apiResponse.data[0];

    const formatDate = (date: string | null | undefined, timezone: string | null) => {
        if (!date) return 'N/A';
        try {
            // We can't format with a timezone identifier directly in date-fns v2 without helpers,
            // so we'll show the local time and the timezone name if available.
            return `${format(parseISO(date), 'MMM d, HH:mm')}${timezone ? ` (${timezone})` : ''}`;
        } catch {
            return 'Invalid Date';
        }
    };

    const progress = calculateProgress(flightData);
    
    const convertedLive = flightData.live ? {
        ...flightData.live,
        // Convert meters to feet for altitude
        altitude: flightData.live.altitude * 3.28084,
        // Convert km/h to knots for speed
        speed_horizontal: flightData.live.speed_horizontal * 0.539957,
    } : null;

    // Transform the raw data into our desired clean format
    const processedData: ProcessedFlightData = {
      flight: {
        iata: flightData.flight?.iata || 'N/A',
        status: flightData.flight_status,
      },
      departure: {
        airport: flightData.departure?.airport || 'N/A',
        timezone: flightData.departure?.timezone || null,
        iata: flightData.departure?.iata || 'N/A',
        icao: flightData.departure?.icao || 'N/A',
        gate: flightData.departure?.gate || null,
        scheduled: formatDate(flightData.departure?.scheduled, flightData.departure?.timezone),
        actual: flightData.departure?.actual ? formatDate(flightData.departure.actual, flightData.departure.timezone) : 'Not departed',
      },
      arrival: {
        airport: flightData.arrival?.airport || 'N/A',
        timezone: flightData.arrival?.timezone || null,
        iata: flightData.arrival?.iata || 'N/A',
        icao: flightData.arrival?.icao || 'N/A',
        gate: flightData.arrival?.gate || null,
        scheduled: formatDate(flightData.arrival?.scheduled, flightData.arrival?.timezone),
        estimated: flightData.arrival?.estimated ? formatDate(flightData.arrival.estimated, flightData.arrival.timezone) : 'N/A',
      },
      airline: {
        name: flightData.airline?.name || 'N/A',
      },
      aircraft: {
        type: flightData.aircraft?.icao24 || flightData.aircraft?.icao || 'N/A',
        registration: flightData.aircraft?.registration || 'N/A',
      },
      live: convertedLive,
      progress: progress,
    };

    return processedData;
  }
);


export async function processFlightData(
  input: z.infer<typeof AviationStackFlightDataSchema>
): Promise<ProcessedFlightData> {
  return await processFlightDataFlow(input);
}
