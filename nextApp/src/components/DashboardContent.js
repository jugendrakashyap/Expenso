'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { getToken } from '../app/lib/auth';

export default function DashboardContent({ children }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const token = getToken();

    if (status === 'loading') {
      // Still checking NextAuth session
      return;
    }

    if (status === 'authenticated' || token) {
      // User is properly authenticated
      setIsAuthorized(true);
    } else {
      // Guest access not allowed - redirect to login
      setIsAuthorized(false);
      router.replace('/login');
    }
  }, [status, session, router]);

  // While checking auth, prevent flashing dashboard content to guests
  if (!isAuthorized && status === 'loading') {
    return (
      <main className="flex-1 min-w-0 min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--text)', borderTopColor: 'transparent' }} />
          <p className="text-xs opacity-60">Verifying authentication...</p>
        </div>
      </main>
    );
  }

  if (!isAuthorized && status === 'unauthenticated' && !getToken()) {
    return null;
  }

  return (
    <main className="flex-1 min-w-0 min-h-screen flex flex-col overflow-x-hidden">
      {children}
    </main>
  );
}
