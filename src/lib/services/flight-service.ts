// Using a free, public API from ADSBexchange. No API key required.
const API_URL = 'https://api.adsb.lol/v2/flight';

interface FlightData {
    ac: any[]; // Aircraft data
    // Add other properties as needed from the API response
}

/**
 * Fetches live flight data from the ADSBexchange API.
 * @param flightNumber The flight number (e.g., "SWA123", "UAL452").
 * @returns The flight data or an error object.
 */
export async function getFlightData(flightNumber: string): Promise<any> {
    const fetch = (await import('node-fetch')).default;
    try {
        const response = await fetch(`${API_URL}/${flightNumber.trim()}`);
        if (!response.ok) {
            console.error(`API request failed with status ${response.status}: ${response.statusText}`);
            const errorBody = await response.text();
            console.error('Error Body:', errorBody);
            throw new Error(`Network response was not ok. Status: ${response.status}.`);
        }
        const data = await response.json() as FlightData;
        
        if (!data.ac || data.ac.length === 0) {
            console.log(`No aircraft data found for flight ${flightNumber}`);
            return { error: 'No aircraft data found for this flight number.' };
        }

        // Return the first aircraft found for simplicity
        return data.ac[0];

    } catch (error) {
        console.error(`Failed to fetch flight data for ${flightNumber}:`, error);
        return { error: 'Failed to fetch flight data.' };
    }
}
