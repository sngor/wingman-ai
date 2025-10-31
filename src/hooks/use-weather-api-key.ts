
'use client';

import { useUserProfile } from '@/firebase/auth/use-user-profile';

export function useWeatherApiKey() {
  const { userProfile } = useUserProfile();
  const apiKey = userProfile?.weatherApiKey || null;

  return {
    apiKey,
    isApiKeySet: !!apiKey,
  };
}
