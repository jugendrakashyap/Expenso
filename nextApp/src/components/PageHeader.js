'use client';

import Image from 'next/image';
import { signOut, useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';
import { Bell, Settings, LogOut, X, Calendar } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useNotificationSystem } from './notifications/NotificationManager';
import NotificationDropdown from './notifications/NotificationDropdown';

export default function PageHeader({ title, children }) {
  const router = useRouter();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [userName, setUserName] = useState('Loading...');
  const [userEmail, setUserEmail] = useState('');
  const [userAvatar, setUserAvatar] = useState('https://ui-avatars.com/api/?name=User&background=random');
  const { data: session } = useSession();

  const {
    notifications,
    unreadCount,
    activeToast,
    dismissToast,
    permissionStatus,
    requestPermission,
    markAllAsRead,
    clearAll,
  } = useNotificationSystem();

  const syncUserProfile = () => {
    try {
      const customProfile = localStorage.getItem('expenso_user_profile');
      if (customProfile) {
        const parsed = JSON.parse(customProfile);
        if (parsed.name) setUserName(parsed.name);
        if (parsed.email) setUserEmail(parsed.email);
        if (parsed.avatar) {
          setUserAvatar(parsed.avatar);
          return;
        }
      }
    } catch (e) {}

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
      }
    }
  };

  useEffect(() => {
    syncUserProfile();
    window.addEventListener('userProfileUpdated', syncUserProfile);
    return () => window.removeEventListener('userProfileUpdated', syncUserProfile);
  }, [session]);

  return (
    <>
      <header
        className="flex w-full items-center justify-between px-4 sm:px-6 md:px-8 py-3 border-b sticky top-0 md:top-0 z-30 transition-colors gap-4"
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--text)'
        }}
      >
        {/* Title Section (Left) */}
        <div className="flex items-center gap-3 shrink-0 min-w-0">
          <h1 className="text-lg sm:text-xl md:text-2xl font-extrabold tracking-tight truncate">
            {title}
          </h1>
        </div>

        {/* Actions & Profile Section (Right) */}
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
          {/* Page Actions (e.g. Refresh, Switchers, Add buttons) */}
          {children && (
            <div className="flex items-center gap-2 flex-wrap">
              {children}
            </div>
          )}

          {/* Notifications Button & Dropdown Container */}
          <div className="relative shrink-0">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowProfileMenu(false);
              }}
              className="p-2 rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer relative"
              style={{ color: 'var(--text-muted)' }}
              title="Event Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-neutral-900 animate-pulse" />
              )}
            </button>

            <NotificationDropdown
              isOpen={showNotifications}
              onClose={() => setShowNotifications(false)}
              notifications={notifications}
              unreadCount={unreadCount}
              onMarkAllRead={markAllAsRead}
              onClearAll={clearAll}
              permissionStatus={permissionStatus}
              onRequestPermission={requestPermission}
            />
          </div>

          {/* Profile Avatar & Dropdown */}
          <div className="relative shrink-0">
            <Image
              unoptimized
              className="rounded-full border cursor-pointer hover:opacity-80 transition-opacity object-cover shadow-2xs"
              style={{ borderColor: 'var(--border)' }}
              src={userAvatar}
              width={34}
              height={34}
              alt="profile"
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
                setShowNotifications(false);
              }}
            />

            {showProfileMenu && (
              <>
                {/* Overlay */}
                <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)}></div>

                {/* Dropdown Menu */}
                <div
                  className="absolute right-0 mt-2 w-56 rounded-2xl border shadow-xl z-50 overflow-hidden"
                  style={{
                    background: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--text)'
                  }}
                >
                  <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
                    <p className="text-xs font-bold truncate">{userName}</p>
                    <p className="text-[11px] truncate opacity-70">{userEmail}</p>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/dashboard/settings"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                      style={{ color: 'var(--text)' }}
                    >
                      <Settings size={14} className="shrink-0" />
                      <span>Settings</span>
                    </Link>

                    <button
                      onClick={() => {
                        localStorage.removeItem('token');
                        localStorage.removeItem('expenso_user_profile');
                        document.cookie = 'token=; path=/; max-age=0';
                        signOut({ callbackUrl: '/login' });
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold hover:bg-red-500/10 text-red-600 dark:text-red-400 transition-colors cursor-pointer text-left"
                    >
                      <LogOut size={14} className="shrink-0" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Floating In-App Live Event Alert Toast */}
      {activeToast && (
        <div
          className="fixed top-16 right-4 sm:right-6 z-50 max-w-sm w-full rounded-2xl border shadow-2xl p-4 flex items-start gap-3 animate-in slide-in-from-top-3 fade-in duration-200"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
            color: 'var(--text)',
          }}
        >
          <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500 shrink-0 mt-0.5">
            <Calendar size={16} />
          </div>

          <div className="flex-1 min-w-0 space-y-0.5">
            <h4 className="text-xs font-bold truncate">{activeToast.title}</h4>
            <p className="text-[11px] opacity-75 leading-relaxed">{activeToast.body}</p>
            {activeToast.location && (
              <p className="text-[10px] opacity-60">📍 {activeToast.location}</p>
            )}
          </div>

          <button
            onClick={dismissToast}
            className="p-1 rounded-lg opacity-60 hover:opacity-100 transition-opacity cursor-pointer shrink-0"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </>
  );
}
