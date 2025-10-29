
'use server';

import fetch from 'node-fetch';

const NEWS_API_URL = 'https://newsapi.org/v2/everything';

export interface NewsArticle {
    source: {
        id: string | null;
        name: string;
    };
    author: string | null;
    title: string;
    description: string | null;
    url: string;
    urlToImage: string | null;
    publishedAt: string;
    content: string | null;
}

export interface NewsApiResponse {
    status: string;
    totalResults: number;
    articles: NewsArticle[];
    code?: string;
    message?: string;
}

async function performApiRequest(params: URLSearchParams, apiKey: string) {
  const url = `${NEWS_API_URL}?${params.toString()}`;

  try {
    const response = await fetch(url, {
        headers: {
            'X-Api-Key': apiKey,
        }
    });
    
    const responseData = await response.json() as NewsApiResponse;

    if (!response.ok || responseData.status === 'error') {
        const errorMessage = responseData.message || `API request failed with status ${response.status}`;
        throw new Error(errorMessage);
    }
    
    return responseData;

  } catch (error: any) {
    console.error('NewsAPI request failed:', error);
    if (error.type === 'system' && error.code === 'ENOTFOUND') {
        throw new Error('Network error: Could not connect to NewsAPI.');
    }
    throw new Error(error.message || 'An unknown error occurred while fetching news data.');
  }
}

export async function getAviationNews(apiKey: string, pageSize: number = 6, query?: string): Promise<NewsApiResponse> {
  if (!apiKey) {
    throw new Error('NewsAPI.org API key is missing.');
  }

  const defaultQuery = '("general aviation" OR "flight training" OR pilot OR aircraft OR FAA OR NTSB) NOT (military OR drone OR stock OR earnings OR crypto OR politics)';

  const params = new URLSearchParams({
    q: query || defaultQuery,
    language: 'en',
    sortBy: 'publishedAt',
    pageSize: pageSize.toString(),
  });

  return await performApiRequest(params, apiKey);
}

export async function testApiConnection(apiKey: string): Promise<void> {
    if (!apiKey) {
        throw new Error('NewsAPI.org API key is missing.');
    }

    const params = new URLSearchParams({
        q: 'test',
        pageSize: '1',
    });

    await performApiRequest(params, apiKey);
}
