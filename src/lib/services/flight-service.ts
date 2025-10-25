
// Using a free, public API from ADSBexchange. No API key required.
const API_URL = 'https://api.adsb.lol/v2/flight';

interface FlightData {
    ac: any[]; // Aircraft data
    // Add other properties as needed from the API response
}

/**
 * Fetches live flight data from the ADSBexchange API.
 * @param flightNumber The flight number (e.g., "SWA123", "UAL452").
 * @returns The flight data or throws an error.
 */
export async function getFlightData(flightNumber: string): Promise<any> {
    const fetch = (await import('node-fetch')).default;
    try {
        const response = await fetch(`${API_URL}/${flightNumber.trim()}`);
        if (!response.ok) {
            if (response.status === 404) {
                 throw new Error(`No aircraft data found for flight ${flightNumber}.`);
            }
            throw new Error(`API request failed with status ${response.status}.`);
        }
        const data = await response.json() as FlightData;
        
        if (!data.ac || data.ac.length === 0) {
           throw new Error(`No aircraft data found for flight ${flightNumber}.`);
        }

        // Return the first aircraft found for simplicity
        return data.ac[0];

    } catch (error) {
        console.error(`Failed to fetch flight data for ${flightNumber}:`, error);
        if (error instanceof Error) {
            throw error;
        }
        throw new Error('Failed to fetch flight data.');
    }
}
