'use client';

import { useSidebar } from './SidebarContext';
import Image from 'next/image';
import { signOut, useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';
import { Bell, Settings, LogOut, User } from 'lucide-react';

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
      setUserAvatar(
        session.user.avatar ||
          session.user.image ||
          `https://ui-avatars.com/api/?name=${encodeURIComponent(session.user.name || 'User')}&background=random`
      );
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
          console.error('Token decoding failed', e);
        }
      } else {
        setUserName('Guest');
        setUserAvatar(`https://ui-avatars.com/api/?name=Guest`);
      }
    }
  }, [session]);

  return (
    <div
      className="flex w-full items-center justify-between px-6 md:px-8 py-3.5 border-b sticky top-0 z-40 transition-colors"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text)'
      }}
    >
      <h1 className={`text-xl md:text-2xl font-extrabold tracking-tight ${collapsed ? 'pl-10 md:pl-10' : 'pl-0'}`}>
        {title}
      </h1>
      {children}

      <div className="flex items-center gap-3">
        <button
          className="p-2 rounded-lg transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          style={{ color: 'var(--text-muted)' }}
          title="Notifications"
        >
          <Bell size={18} />
        </button>
        <div className="relative">
          <Image
            unoptimized
            className="rounded-full border cursor-pointer hover:opacity-80 transition-opacity object-cover"
            style={{ borderColor: 'var(--border)' }}
            src={userAvatar}
            width={36}
            height={36}
            alt="profile"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
          />

          {showProfileMenu && (
            <>
              {/* Invisible overlay to catch clicks outside */}
              <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)}></div>

              <div
                className="absolute right-0 mt-2 w-56 rounded-xl border shadow-lg z-50 overflow-hidden"
                style={{
                  background: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--text)'
                }}
              >
                <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
                  <p className="text-sm font-bold truncate">{userName}</p>
                  <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{userEmail}</p>
                </div>

                <div className="py-1">
                  <a
                    href="/dashboard/settings"
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    style={{ color: 'var(--text)' }}
                  >
                    <Settings size={14} className="shrink-0" />
                    Settings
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

                      signOut({ redirect: false }).finally(() => {
                        window.location.href = '/login';
                      });
                    }}
                    className="flex items-center gap-2.5 w-full text-left px-4 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut size={14} className="shrink-0" />
                    Sign Out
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
