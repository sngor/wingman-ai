
// Using a free, public API from ADSBexchange. No API key required.
const API_URL = 'https://api.adsb.lol/v2/flight';

interface FlightData {
    ac: any[]; // Aircraft data
    // Add other properties as needed from the API response
}

/**
 * Fetches live flight data from the ADSBexchange API.
 * @param flightNumber The flight number (e.g., "SWA123", "UAL452").
 * @returns The flight data or null if not found.
 */
export async function getFlightData(flightNumber: string): Promise<any> {
    const fetch = (await import('node-fetch')).default;
    try {
        const response = await fetch(`${API_URL}/${flightNumber.trim()}`);
        if (!response.ok) {
            if (response.status === 404) {
                 console.log(`No aircraft data found for flight ${flightNumber}.`);
                 return null;
            }
            throw new Error(`API request failed with status ${response.status}.`);
        }
        const data = await response.json() as FlightData;
        
        if (!data.ac || data.ac.length === 0) {
           console.log(`No aircraft data in response for flight ${flightNumber}.`);
           return null;
        }

        // Return the first aircraft found for simplicity
        return data.ac[0];

    } catch (error) {
        console.error(`Failed to fetch flight data for ${flightNumber}:`, error);
        // Re-throwing the error to be handled by the caller, which will then show an error in the UI.
        // This is better than returning null, as it indicates a system failure, not just a not-found flight.
        throw error;
    }
}
