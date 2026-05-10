'use client';
import { useSidebar } from './SidebarContext';
import Image from 'next/image';
import { signOut, useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';

export default function PageHeader({ title, children }) {
  const { collapsed } = useSidebar();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [userName, setUserName] = useState('Loading...');
  const [userEmail, setUserEmail] = useState('');
  const [userAvatar, setUserAvatar] = useState('https://ui-avatars.com/api/?name=User&background=random');
  const { data: session } = useSession();

  useEffect(() => {
    if (session?.user) {
      setUserName(session.user.name || 'User');
      setUserEmail(session.user.email || '');
      setUserAvatar(session.user.avatar || session.user.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(session.user.name || 'User')}&background=random`);
    } else {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const payloadBase64 = token.split('.')[1];
          const payload = JSON.parse(atob(payloadBase64));
          const name = payload.name || 'User';
          if (payload.name) setUserName(name);
          if (payload.email) setUserEmail(payload.email);
          setUserAvatar(`https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`);
        } catch (e) {
          console.error("Token decoding failed", e);
        }
      } else {
        setUserName('Guest');
        setUserAvatar(`https://ui-avatars.com/api/?name=Guest`);
      }
    }
  }, [session]);
  return (
    <div className="flex w-full items-center justify-between px-4 md:px-8 py-2">
      <h1 className={`text-2xl font-bold ${collapsed ? 'pl-10 md:pl-10' : 'pl-0'}`}>{title}</h1>
      {children}

      <div className="flex items-center gap-3">
        <button className="p-2 text-xl rounded-lg transition-colors hover:opacity-70">🔔</button>
        <div className="relative">
          <Image
            unoptimized
            className="rounded-full border-2 cursor-pointer hover:opacity-80 transition-opacity object-cover"
            style={{ borderColor: 'var(--border)' }}
            src={userAvatar}
            width={40} height={40} alt="profile"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
          />

          {showProfileMenu && (
            <>
              {/* Invisible overlay to catch clicks outside */}
              <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)}></div>

              <div className="absolute right-0 mt-2 w-56 rounded-xl border shadow-xl z-50 overflow-hidden" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
                  <p className="text-sm font-bold text-gray-800 dark:text-gray-100">{userName}</p>
                  <p className="text-xs text-gray-500 truncate">{userEmail}</p>
                </div>

                <div className="py-1">
                  <a href="#" className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    👤 My Profile
                  </a>
                  <a href="/dashboard/settings" className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    ⚙️ Settings
                  </a>
                </div>

                <div className="py-1 border-t" style={{ borderColor: 'var(--border)' }}>
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);

                      if (typeof window !== 'undefined') {
                        localStorage.removeItem('token');
                        localStorage.removeItem('user');
                        document.cookie = 'token=; path=/; max-age=0';
                      }

                      // Properly destroy the NextAuth session and forcefully redirect
                      signOut({ redirect: false }).finally(() => {
                        window.location.href = '/login';
                      });
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    🚪 Logout
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
