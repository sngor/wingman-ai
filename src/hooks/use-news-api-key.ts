
'use client';

import { useUserProfile } from '@/firebase/auth/use-user-profile';

export function useNewsApiKey() {
  const { userProfile } = useUserProfile();
  const apiKey = userProfile?.newsApiKey || null;

  return {
    apiKey,
    isApiKeySet: !!apiKey,
  };
}
