
'use server';

import fetch from 'node-fetch';

const AVIATIONSTACK_API_URL = 'http://api.aviationstack.com/v1/flights';

// This function is designed to be called from a server-side component or API route.
// Never expose the API key to the client.
export async function getFlightData(flightIata: string, apiKey: string) {
  if (!apiKey) {
    throw new Error('AviationStack API key is missing.');
  }

  const params = new URLSearchParams({
    access_key: apiKey,
    flight_iata: flightIata,
  });

  const url = `${AVIATIONSTACK_API_URL}?${params.toString()}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
        // Try to parse the error from the API response
        const errorData = await response.json() as any;
        const errorMessage = errorData?.error?.message || `API request failed with status ${response.status}`;
        throw new Error(errorMessage);
    }
    
    const data = await response.json() as any;

    // The API returns a 200 OK with an empty data array if the flight is not found
    if (!data.data || data.data.length === 0) {
      return null;
    }
    
    return data;
  } catch (error: any) {
    console.error('AviationStack API request failed:', error);
    // Re-throw a more user-friendly error
    if (error.type === 'system' && error.code === 'ENOTFOUND') {
        throw new Error('Network error: Could not connect to AviationStack API.');
    }
    throw new Error(error.message || 'An unknown error occurred while fetching flight data.');
  }
}
