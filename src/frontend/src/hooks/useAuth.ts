import { useEffect, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { onAuthChange } from '../services/auth';
import { User } from '../types';
import axios from 'axios';

export function useAuth() {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthChange(async (fbUser) => {
      setFirebaseUser(fbUser);

      if (fbUser) {
        try {
          const token = await fbUser.getIdToken();
          setError(null);

          // Fetch user data from backend
          const response = await axios.post(
            `${import.meta.env.VITE_API_URL}/api/auth/verify`,
            {},
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          console.log('User data fetched from backend:', response.data);

          setUser({
            uid: fbUser.uid,
            email: fbUser.email || '',
            name: response.data.name || fbUser.displayName || '',
            role: response.data.role || 'student',
          });
        } catch (err: any) {
          console.error('Auth error:', err.message, err.response?.status);
          // If user is not found, that's okay - they haven't registered yet
          // Just set basic info
          console.log('User not registered yet, using default role');
          setUser({
            uid: fbUser.uid,
            email: fbUser.email || '',
            name: fbUser.displayName || '',
            role: 'student',
          });
        }
      } else {
        setUser(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { firebaseUser, user, loading, error };
}
