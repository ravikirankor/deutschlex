'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { insforge, restoreStoredAccessToken } from '@/lib/insforge';
import { ensureLearningStats } from '@/lib/learning';

export interface AuthUser {
  id: string;
  email: string;
  name?: string | null;
  emailVerified?: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name?: string) => Promise<{ needsVerification: boolean; message?: string }>;
  verifyEmail: (email: string, otp: string) => Promise<void>;
  resendVerificationEmail: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function normalizeUser(user: any): AuthUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name ?? user.profile?.displayName ?? null,
    emailVerified: user.emailVerified,
  };
}

function storeAccessToken(accessToken?: string | null) {
  if (typeof window === 'undefined') return;

  if (accessToken) {
    window.localStorage.setItem('deutschlex_token', accessToken);
    insforge.setAccessToken(accessToken);
  } else {
    window.localStorage.removeItem('deutschlex_token');
    insforge.setAccessToken(null);
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadCurrentUser = useCallback(async () => {
    restoreStoredAccessToken();
    const { data, error } = await insforge.auth.getCurrentUser();

    if (error || !data?.user) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    const currentUser = normalizeUser(data.user);
    setUser(currentUser);
    await ensureLearningStats(currentUser.id, currentUser.name || undefined);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadCurrentUser().catch(() => {
      setUser(null);
      setIsLoading(false);
    });
  }, [loadCurrentUser]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data, error } = await insforge.auth.signInWithPassword({ email, password });
    if (error || !data?.user) {
      throw new Error(error?.message || 'Could not sign in.');
    }

    storeAccessToken(data.accessToken);
    const signedInUser = normalizeUser(data.user);
    setUser(signedInUser);
    await ensureLearningStats(signedInUser.id, signedInUser.name || undefined);
  }, []);

  const signUp = useCallback(async (email: string, password: string, name?: string) => {
    const { data, error } = await insforge.auth.signUp({
      email,
      password,
      name,
      redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/auth` : undefined,
    });

    if (error || !data?.user) {
      const message = error?.message || (data as any)?.message || 'Check your email for the verification code.';
      if (/already exists/i.test(message)) {
        throw new Error('This account already exists. Login, or verify the email code if you just signed up.');
      }
      return {
        needsVerification: true,
        message,
      };
    }

    storeAccessToken(data.accessToken);
    const signedUpUser = normalizeUser(data.user);
    setUser(signedUpUser);
    await ensureLearningStats(signedUpUser.id, name || signedUpUser.name || undefined);
    return { needsVerification: false };
  }, []);

  const verifyEmail = useCallback(async (email: string, otp: string) => {
    const { data, error } = await insforge.auth.verifyEmail({ email, otp });
    if (error || !data?.user) {
      throw new Error(error?.message || 'Could not verify email.');
    }

    storeAccessToken(data.accessToken);
    const verifiedUser = normalizeUser(data.user);
    setUser(verifiedUser);
    await ensureLearningStats(verifiedUser.id, verifiedUser.name || undefined);
  }, []);

  const resendVerificationEmail = useCallback(async (email: string) => {
    const { error } = await insforge.auth.resendVerificationEmail({
      email,
      redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/auth` : undefined,
    });
    if (error) {
      throw new Error(error.message || 'Could not resend verification email.');
    }
  }, []);

  const signOut = useCallback(async () => {
    await insforge.auth.signOut();
    storeAccessToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isLoading, signIn, signUp, verifyEmail, resendVerificationEmail, signOut }),
    [user, isLoading, signIn, signUp, verifyEmail, resendVerificationEmail, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
