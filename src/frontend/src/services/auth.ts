import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  Auth,
  User as FirebaseUser,
} from 'firebase/auth';
import axios from 'axios';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const auth: Auth = getAuth(app);

export interface LoginResult {
  user: FirebaseUser;
  isNewUser: boolean;
}

export async function loginWithGoogle(): Promise<LoginResult> {
  const provider = new GoogleAuthProvider();

  // Restrict to UFPI domain
  provider.setCustomParameters({
    hd: 'ufpi.edu.br',
  });

  try {
    const result = await signInWithPopup(auth, provider);
    const email = result.user.email;

    // Double-check email domain
    if (!email || !email.endsWith('@ufpi.edu.br')) {
      await firebaseSignOut(auth);
      throw new Error('Use seu email UFPI (nome@ufpi.edu.br)');
    }

    // Verify token on backend and get user info
    const token = await result.user.getIdToken();
    const userExists = await verifyTokenOnBackend(token);

    return {
      user: result.user,
      isNewUser: !userExists
    };
  } catch (error: any) {
    console.error('Login error:', error);
    throw error;
  }
}

async function verifyTokenOnBackend(token: string): Promise<boolean> {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_URL}/api/auth/verify`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    console.log('Token verified on backend:', response.data);
    return true;
  } catch (error: any) {
    const status = error.response?.status;
    const errorMessage = error.response?.data?.error || error.message || 'Erro desconhecido';

    console.error('Token verification response:', {
      status,
      error: errorMessage,
    });

    // User not found - this is expected for new users, not an error
    if (status === 404 && errorMessage.includes('não encontrado')) {
      console.log('User not found - new user registration needed');
      return false;
    }

    // Other errors should be thrown
    const errorDetails = error.response?.data?.details;
    throw new Error(`Falha ao verificar credenciais: ${errorMessage}`);
  }
}

export async function registerUser(
  token: string,
  name: string,
  role: 'professor' | 'student'
) {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_URL}/api/auth/register`,
      {
        email: auth.currentUser?.email,
        name,
        role,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error: any) {
    console.error('Registration error:', error);
    throw error.response?.data?.error || 'Erro ao registrar usuário';
  }
}

export async function logout() {
  try {
    const token = await auth.currentUser?.getIdToken();
    if (token) {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/api/auth/logout`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    }
    await firebaseSignOut(auth);
  } catch (error) {
    console.error('Logout error:', error);
    await firebaseSignOut(auth);
  }
}

export function onAuthChange(callback: (user: FirebaseUser | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export async function getToken() {
  return auth.currentUser?.getIdToken() || null;
}

export async function forceRefreshUser() {
  const currentUser = auth.currentUser;
  if (currentUser) {
    // Force token refresh
    await currentUser.getIdToken(true);
  }
}
