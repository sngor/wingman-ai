
'use server';

import fetch from 'node-fetch';

const CHECKWX_API_URL = 'https://api.checkwx.com';

interface CheckWxResponse {
    error?: string;
    results: number;
    data: any[];
}

async function performApiRequest(path: string, apiKey: string) {
  const url = `${CHECKWX_API_URL}/${path}`;
  
  try {
    const response = await fetch(url, {
      headers: {
        'X-API-Key': apiKey,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
        // Try to parse error from CheckWX first
        try {
            const errorJson = await response.json() as { error?: string };
            if (errorJson.error) {
                throw new Error(errorJson.error);
            }
        } catch (e) {
            // Ignore if parsing fails and fall back to status text
        }
        throw new Error(`API request failed with status ${response.status} ${response.statusText}`);
    }
    
    return await response.json() as CheckWxResponse;

  } catch (error: any) {
    console.error('CheckWX API request failed:', error);
     if (error.type === 'system' && error.code === 'ENOTFOUND') {
        throw new Error('Network error: Could not connect to CheckWX API.');
    }
    throw new Error(error.message || 'An unknown error occurred while fetching weather data.');
  }
}

export async function getWeather(icaoCodes: string[], type: 'metar' | 'taf', apiKey: string) {
  if (!apiKey) {
    throw new Error('CheckWX API key is missing.');
  }
  if (!icaoCodes || icaoCodes.length === 0) {
    return [];
  }
  const path = `${type}/${icaoCodes.join(',')}/decoded`;
  const data = await performApiRequest(path, apiKey);
  return data.data;
}


export async function testApiConnection(apiKey: string) {
    if (!apiKey) {
        throw new Error('CheckWX API key is missing.');
    }
    // Test by fetching data for a known station
    await performApiRequest('metar/KLAX/decoded', apiKey);
}
