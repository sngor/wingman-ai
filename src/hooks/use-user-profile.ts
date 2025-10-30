
'use client';

import { useMemo } from 'react';
import { doc } from 'firebase/firestore';
import { useFirestore, useUser, useDoc, type WithId } from '@/firebase';

// Define the shape of the user profile data
export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  profilePictureUrl: string;
  email: string;
  preferredUnits?: 'imperial' | 'metric';
  aviationStackApiKey?: string;
  newsApiKey?: string;
  weatherApiKey?: string;
}

export function useUserProfile() {
  const firestore = useFirestore();
  const { user } = useUser();

  const userProfileRef = useMemo(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'userProfiles', user.uid);
  }, [user, firestore]);

  const { data: userProfile, ...rest } = useDoc<UserProfile>(userProfileRef);

  return {
    userProfile,
    ...rest,
  };
}
