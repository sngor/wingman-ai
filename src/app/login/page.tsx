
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
      await createProfileIfNotExists(result.user);
      // The redirect is handled by the useEffect hook
    } catch (error) {
      console.error('Error signing in with Google:', error);
    }
  };

  const createProfileIfNotExists = async (user: User) => {
    if (!firestore) return;
    const userProfileRef = doc(firestore, 'userProfiles', user.uid);
    const userProfileSnap = await getDoc(userProfileRef);

    if (!userProfileSnap.exists()) {
      const { displayName, email, photoURL } = user;
      const [firstName, ...lastNameParts] = displayName?.split(' ') || ['', ''];
      const lastName = lastNameParts.join(' ');
      
      try {
        await setDoc(userProfileRef, {
            id: user.uid,
            firstName: firstName || '',
            lastName: lastName || '',
            profilePictureUrl: photoURL || '',
            email: email || '',
            aviationStackApiKey: '',
            newsApiKey: '',
            weatherApiKey: '',
        });
      } catch (error) {
        console.error("Error creating user profile:", error);
      }
    }
  };
  
  if (isUserLoading || user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Plane className="animate-pulse text-accent h-12 w-12" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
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
