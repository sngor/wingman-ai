
'use client';

import { useUserProfile } from './use-user-profile';

export function useAviationStackApiKey() {
  const { userProfile } = useUserProfile();
  const apiKey = userProfile?.aviationStackApiKey || null;

  return {
    apiKey,
    isApiKeySet: !!apiKey,
  };
}
