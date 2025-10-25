

// Using aviationstack.com API. Requires an API key.
const API_URL = 'http://api.aviationstack.com/v1/flights';

/**
 * Fetches live flight data from the aviationstack.com API.
 * @param flightNumber The IATA flight number (e.g., "UA452").
 * @returns The flight data or null if not found.
 */
export async function getFlightData(flightNumber: string): Promise<any> {
    const accessKey = process.env.AVIATIONSTACK_API_KEY;

    if (!accessKey || accessKey === 'YOUR_AVIATIONSTACK_API_KEY') {
        console.error('AviationStack API key is missing. Please add it to your .env file.');
        throw new Error('AviationStack API key is missing. Please sign up for a free key at aviationstack.com and add it to the .env file.');
    }

    const fetch = (await import('node-fetch')).default;
    try {
        const params = new URLSearchParams({
            access_key: accessKey,
            flight_iata: flightNumber.trim(),
            limit: '1',
        });
        const response = await fetch(`${API_URL}?${params.toString()}`);

        if (!response.ok) {
            // aviationstack API returns error details in the body
            const errorData = await response.json();
            console.error('AviationStack API error:', errorData);
            throw new Error(`API request failed with status ${response.status}.`);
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
