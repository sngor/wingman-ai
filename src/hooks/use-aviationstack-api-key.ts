'use client';

import { useLocalStorage } from './use-local-storage';

export function useAviationStackApiKey() {
  const [apiKey, setApiKey] = useLocalStorage<string | null>('aviationstack-api-key', null);

  return { apiKey, setApiKey };
}
