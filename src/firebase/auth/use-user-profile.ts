
'use client';

import { useMemoFirebase } from '@/firebase/provider';
import { doc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { useUser } from './use-user';
import { useDoc } from '../firestore/use-doc';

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
  hasCompletedSetup?: boolean;
}

export function useUserProfile() {
  const firestore = useFirestore();
  const { user } = useUser();

  const userProfileRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'userProfiles', user.uid);
  }, [user, firestore]);

  const { data: userProfile, ...rest } = useDoc<UserProfile>(userProfileRef);

  return {
    userProfile,
    ...rest,
  };
}
