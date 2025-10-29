
'use client';

import { useLocalStorage } from './use-local-storage';

const API_KEY_STORAGE_KEY = 'weatherApiKey';

export function useWeatherApiKey() {
  const [apiKey, setApiKey] = useLocalStorage<string | null>(API_KEY_STORAGE_KEY, null);

  return {
    apiKey,
    setApiKey,
    isApiKeySet: !!apiKey,
  };
}
