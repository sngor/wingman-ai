'use client';

// Using aviationstack.com API. Requires an API key provided from the client.
const API_URL = 'https://api.aviationstack.com/v1/flights';

/**
 * Fetches live flight data from the aviationstack.com API using a client-provided key.
 * This function is intended to be called from the client-side.
 * @param flightNumber The IATA flight number (e.g., "UA452").
 * @param apiKey The user's AviationStack API key.
 * @returns The flight data or null if not found.
 */
export async function getFlightData(flightNumber: string, apiKey: string): Promise<any> {
    if (!apiKey) {
        throw new Error('AviationStack API key is missing. Please add it in Settings.');
    }

    try {
        const params = new URLSearchParams({
            access_key: apiKey,
            flight_iata: flightNumber.trim(),
            limit: '1',
        });

        // This fetch call happens on the client.
        const response = await fetch(`${API_URL}?${params.toString()}`);
        
        if (!response.ok) {
            // aviationstack API returns error details in the body
            const errorData = await response.json();
            console.error('AviationStack API error:', errorData);

            if (response.status === 404) {
                return null;
            }

            const message = errorData?.error?.message || `API request failed with status ${response.status}.`;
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
        throw error;
    }
}
