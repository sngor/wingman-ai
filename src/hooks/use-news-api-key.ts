
'use client';

import { useUserProfile } from './use-user-profile';

export function useNewsApiKey() {
  const { userProfile } = useUserProfile();
  const apiKey = userProfile?.newsApiKey || null;

  return {
    apiKey,
    isApiKeySet: !!apiKey,
  };
}
