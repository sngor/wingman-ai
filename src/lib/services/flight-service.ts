
'use server';

import fetch from 'node-fetch';

const AVIATIONSTACK_API_URL = 'http://api.aviationstack.com/v1/flights';

async function performApiRequest(params: URLSearchParams) {
  const url = `${AVIATIONSTACK_API_URL}?${params.toString()}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
        const errorData = await response.json() as any;
        const errorMessage = errorData?.error?.message || `API request failed with status ${response.status}`;
        throw new Error(errorMessage);
    }
    
    return await response.json() as any;

  } catch (error: any) {
    console.error('AviationStack API request failed:', error);
    if (error.type === 'system' && error.code === 'ENOTFOUND') {
        throw new Error('Network error: Could not connect to AviationStack API.');
    }
    // Also handle potential CORS issues or other network problems if running client-side
     if (error instanceof TypeError) {
      throw new Error('Network or CORS error. Check your internet connection and API plan capabilities (e.g. HTTPS).');
    }
    throw new Error(error.message || 'An unknown error occurred while fetching flight data.');
  }
}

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

  const data = await performApiRequest(params);

  // The API returns a 200 OK with an empty data array if the flight is not found
  if (!data.data || data.data.length === 0) {
    return null;
  }
    
  return data;
}

export async function testApiConnection(apiKey: string) {
    if (!apiKey) {
        throw new Error('AviationStack API key is missing.');
    }

    const params = new URLSearchParams({
        access_key: apiKey,
        limit: '1',
    });

    // This will throw an error if the request fails, which is what we want.
    // If it succeeds, we don't need to do anything with the data.
    await performApiRequest(params);
}
