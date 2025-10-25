
'use client';

// Using aviationstack.com API. Requires an API key provided from the client.
const API_URL = 'https://api.aviationstack.com/v1/flights';

interface GetFlightDataParams {
    flightNumber: string;
    apiKey: string;
    airlineName?: string;
    date?: string;
}

/**
 * Fetches live flight data from the aviationstack.com API using a client-provided key.
 * This function is intended to be called from the client-side.
 * @param flightNumber The IATA flight number (e.g., "UA452").
 * @param apiKey The user's AviationStack API key.
 * @returns The flight data or null if not found.
 */
export async function getFlightData({ flightNumber, apiKey, airlineName, date }: GetFlightDataParams): Promise<any> {
    if (!apiKey) {
        throw new Error('AviationStack API key is missing. Please add it in Settings.');
    }

    try {
        const params = new URLSearchParams({
            access_key: apiKey,
            flight_iata: flightNumber.trim(),
            limit: '1',
        });
        
        if (airlineName) {
            params.append('airline_name', airlineName);
        }
        if (date) {
            params.append('flight_date', date);
        }

        // This fetch call happens on the client.
        const response = await fetch(`${API_URL}?${params.toString()}`);
        
        if (!response.ok) {
            let message = `API request failed with status ${response.status}.`;
            try {
                const errorData = await response.json();
                console.error('AviationStack API error:', errorData);
                 if (errorData?.error?.message) {
                    message = errorData.error.message;
                 }
            } catch (e) {
                // If parsing JSON fails, use the status text.
                message = response.statusText || message;
                console.error('AviationStack API error could not be parsed as JSON.', {status: response.status, statusText: response.statusText});
            }

            if (response.status === 404) {
                return null;
            }
            
            throw new Error(message);
        }

        const data = await response.json() as any;

        if (!data.data || data.data.length === 0) {
           console.log(`No aircraft data in response for flight ${flightNumber}.`);
           return null;
        }

        // Return the first flight found
        return data.data[0];

    } catch (error) {
        console.error(`Failed to fetch flight data for ${flightNumber}:`, error);
        // Re-throwing the error to be handled by the caller.
        if (error instanceof TypeError) {
            throw new Error('A network error occurred. If you are on a free plan, it may not support HTTPS. Check your internet connection.');
        }
        throw error;
    }
}


/**
 * Tests the AviationStack API key by making a lightweight request.
 * @param apiKey The API key to test.
 * @returns An object with success status and a message.
 */
export async function testAviationStackApiKey(apiKey: string): Promise<{ success: boolean; message: string }> {
  if (!apiKey) {
    return { success: false, message: 'API key is empty.' };
  }

  const params = new URLSearchParams({
    access_key: apiKey,
    limit: '1',
  });

  try {
    const response = await fetch(`${API_URL}?${params.toString()}`);
    const data = await response.json();

    if (!response.ok || data.error) {
      const errorCode = data?.error?.code;
      if (errorCode === 'invalid_access_key') {
        return { success: false, message: 'Invalid API Key. Please check the key and try again.' };
      }
      if (errorCode === 'inactive_subscription') {
        return { success: false, message: 'This API key is associated with an inactive subscription.' };
      }
       return { success: false, message: data?.error?.message || 'An unknown API error occurred.' };
    }

    if (data.data) {
        return { success: true, message: 'Connection successful!' };
    }

    return { success: false, message: 'API response was not in the expected format.' };
  } catch (error) {
    console.error('Failed to test API key:', error);
    if (error instanceof TypeError) {
        return { success: false, message: 'A network error occurred. Check your internet connection or if your API plan supports HTTPS.' };
    }
    return { success: false, message: 'An unexpected error occurred during the test.' };
  }
}
