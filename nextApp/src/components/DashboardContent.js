'use client';

import { useEffect, useRef, useState } from 'react';
import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { getToken, setToken, removeToken } from '../app/lib/auth';

export default function DashboardContent({ children }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const signingOutRef = useRef(false);

  useEffect(() => {
    const token = getToken();

    if (status === 'loading') {
      return;
    }

    // If NextAuth session exists but Google access token expired / cannot refresh -> force logout
    if (
      status === 'authenticated' &&
      (session?.error === 'RefreshAccessTokenError' || !session?.accessToken)
    ) {
      if (!signingOutRef.current) {
        signingOutRef.current = true;
        setIsAuthorized(false);
        removeToken();
        document.cookie = 'token=; path=/; max-age=0';
        signOut({ callbackUrl: '/login?reason=reauth' });
      }
      return;
    }

    if (status === 'authenticated' && session?.appToken) {
      if (token !== session.appToken) {
        setToken(session.appToken);
      }
      setIsAuthorized(true);
      return;
    }

    if (status === 'authenticated' || token) {
      setIsAuthorized(true);
    } else {
      setIsAuthorized(false);
      router.replace('/login');
    }
  }, [status, session, router]);

  // Prevent flashing dashboard content while verifying or signing out
  if (!isAuthorized) {
    return (
      <main className="flex-1 min-w-0 min-h-screen flex items-center justify-center bg-bg">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-text border-t-transparent animate-spin" />
          <p className="text-xs text-text-muted">
            {signingOutRef.current ? 'Session expired. Redirecting to login...' : 'Verifying authentication...'}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 min-w-0 min-h-screen flex flex-col overflow-x-hidden">
      {children}
    </main>
  );
}
