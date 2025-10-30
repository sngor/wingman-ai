
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser, useFirestore } from '@/firebase';
import { GoogleAuthProvider, signInWithPopup, User } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plane } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

export default function LoginPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.replace('/dashboard');
    }
  }, [user, isUserLoading, router]);

  const handleSignIn = async () => {
    if (!auth || !firestore) return;
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      await createOrUpdateProfile(result.user);
      // The redirect is handled by the useEffect hook
    } catch (error) {
      console.error('Error signing in with Google:', error);
    }
  };

  const createOrUpdateProfile = async (user: User) => {
    if (!firestore) return;
    const userProfileRef = doc(firestore, 'userProfiles', user.uid);
    const userProfileSnap = await getDoc(userProfileRef);

    const { displayName, email, photoURL } = user;
    const [firstName, ...lastNameParts] = displayName?.split(' ') || ['', ''];
    const lastName = lastNameParts.join(' ');
    
    const profileData = {
      id: user.uid,
      firstName: firstName || '',
      lastName: lastName || '',
      profilePictureUrl: photoURL || '',
      email: email || '',
    };

    try {
        if (!userProfileSnap.exists()) {
            // If the profile doesn't exist, create it with default empty API keys
            await setDoc(userProfileRef, {
                ...profileData,
                aviationStackApiKey: '',
                newsApiKey: '',
                weatherApiKey: '',
            });
        } else {
            // If it exists, just update the core profile info, preserving the API keys
             await setDoc(userProfileRef, profileData, { merge: true });
        }
    } catch (error) {
      console.error("Error creating or updating user profile:", error);
    }
  };
  
  if (isUserLoading || user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <FirebaseErrorListener />
        <Plane className="animate-pulse text-accent h-12 w-12" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <FirebaseErrorListener />
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <Plane className="mx-auto h-10 w-10 text-accent" />
          <CardTitle className="mt-4 text-2xl">Wingman AI</CardTitle>
          <CardDescription>Sign in to access your dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleSignIn} className="w-full" variant="outline">
            <FcGoogle className="mr-2 h-5 w-5" />
            Sign in with Google
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
