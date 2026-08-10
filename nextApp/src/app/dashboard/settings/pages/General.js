'use client';

import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleTheme } from '../../../../redux/themeSlice';
import { setLanguage } from '../../../../redux/languageSlice';
import { translations } from '../../../../locales/translations';
import { signOut } from 'next-auth/react';
import { removeToken } from '@/app/lib/auth';
import { Download, LogOut, Trash2, AlertTriangle, X, Loader2 } from 'lucide-react';

export default function General() {
  const mode = useSelector((state) => state.theme.mode);
  const currentLang = useSelector((state) => state.language?.language || 'en');
  const dispatch = useDispatch();

  const t = translations[currentLang] || translations.en;

  // Delete Account Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const handleLogout = async () => {
    removeToken();
    try {
      await signOut({ redirect: false });
    } catch (e) {
      console.error(e);
    } finally {
      window.location.href = '/login';
    }
  };

  const handleDeleteAccount = async () => {
    if (confirmText.trim() !== 'DELETE') {
      setDeleteError('Please type DELETE to confirm');
      return;
    }

    setIsDeleting(true);
    setDeleteError('');

    try {
      // 1. Call delete account API
      await fetch('/api/user/delete-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      // 2. Clear all local storage & cookies
      removeToken();
      if (typeof window !== 'undefined') {
        localStorage.clear();
        sessionStorage.clear();
        document.cookie = 'token=; path=/; max-age=0';
        document.cookie = 'next-auth.session-token=; path=/; max-age=0';
      }

      // 3. Sign out session
      await signOut({ redirect: false });
    } catch (err) {
      console.error('Failed to delete account', err);
    } finally {
      window.location.href = '/login?deleted=true';
    }
  };

  const Toggle = ({ checked, onChange }) => (
    <label className="relative inline-flex items-center cursor-pointer select-none">
      <input type="checkbox" className="sr-only peer" checked={checked} onChange={onChange} />
      <div className="w-11 h-6 bg-neutral-300 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:after:bg-white peer-checked:after:bg-white dark:peer-checked:after:bg-neutral-950 after:rounded-full after:h-5 after:w-5 after:transition-all after:shadow-sm peer-checked:bg-neutral-900 dark:peer-checked:bg-white transition-colors" />
    </label>
  );

  const cardStyle = { background: 'var(--surface-muted)', borderColor: 'var(--border)' };

  return (
    <div>
      <h2 className="text-xl font-bold tracking-tight mb-5">{t.generalSettings}</h2>

      {/* Language Selector (English & Hindi) */}
      <div className="flex items-center justify-between p-4 border rounded-xl mb-3 shadow-2xs" style={cardStyle}>
        <div>
          <h3 className="font-semibold text-xs">{t.language}</h3>
          <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{t.languageDesc}</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={currentLang}
            onChange={(e) => dispatch(setLanguage(e.target.value))}
            className="border rounded-xl px-3 py-1.5 text-xs font-semibold outline-none cursor-pointer shadow-2xs transition-colors"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
          >
            <option value="en">English (Default)</option>
            <option value="hi">हिन्दी (Hindi)</option>
          </select>
        </div>
      </div>

      {/* Dark Mode */}
      <div className="flex items-center justify-between p-4 border rounded-xl mb-3" style={cardStyle}>
        <div>
          <h3 className="font-semibold text-xs">{t.darkMode}</h3>
          <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{t.darkModeDesc}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{mode === 'dark' ? t.on : t.off}</span>
          <Toggle checked={mode === 'dark'} onChange={() => dispatch(toggleTheme())} />
        </div>
      </div>

      {/* Compact Mode */}
      <div className="flex items-center justify-between p-4 border rounded-xl mb-3" style={cardStyle}>
        <div>
          <h3 className="font-semibold text-xs">{t.compactMode}</h3>
          <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{t.compactModeDesc}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{t.off}</span>
          <Toggle checked={false} onChange={() => { }} />
        </div>
      </div>

      {/* Timezone */}
      <div className="flex items-center justify-between p-4 border rounded-xl mb-3" style={cardStyle}>
        <div>
          <h3 className="font-semibold text-xs">{t.timezone}</h3>
          <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{t.timezoneDesc}</p>
        </div>
        <select
          className="border rounded-xl px-3 py-1.5 text-xs font-semibold outline-none bg-transparent cursor-pointer"
          style={{ borderColor: 'var(--border)', color: 'var(--text)', background: 'var(--surface)' }}
        >
          <option value="asia/kolkata">Asia/Kolkata (IST)</option>
          <option value="utc">UTC</option>
          <option value="america/new_york">America/New York (EST)</option>
          <option value="europe/london">Europe/London (GMT)</option>
        </select>
      </div>

      {/* Export Data */}
      <div className="flex items-center justify-between p-4 border rounded-xl mb-8" style={cardStyle}>
        <div>
          <h3 className="font-semibold text-xs">{t.exportData}</h3>
          <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{t.exportDataDesc}</p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer shadow-2xs"
          style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
        >
          <Download size={14} />
          <span>{t.export}</span>
        </button>
      </div>

      {/* Danger Zone Section */}
      <div className="space-y-3 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
        <h2 className="text-sm font-bold text-red-500 uppercase tracking-wider">{t.dangerZone}</h2>

        {/* Logout Card */}
        <div className="flex items-center justify-between p-4 border rounded-xl" style={{ ...cardStyle, borderColor: 'rgba(239, 68, 68, 0.2)' }}>
          <div>
            <h3 className="font-semibold text-xs text-red-500">{t.logout}</h3>
            <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{t.logoutDesc}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-bold transition-colors cursor-pointer border border-red-500/30"
          >
            <LogOut size={13} />
            <span>{t.logout}</span>
          </button>
        </div>

        {/* Delete Account Card */}
        <div className="flex items-center justify-between p-4 border rounded-xl" style={{ ...cardStyle, borderColor: 'rgba(239, 68, 68, 0.35)' }}>
          <div>
            <h3 className="font-semibold text-xs text-red-500">{t.deleteAccount}</h3>
            <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{t.deleteAccountDesc}</p>
          </div>
          <button
            onClick={() => { setShowDeleteModal(true); setConfirmText(''); setDeleteError(''); }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
          >
            <Trash2 size={13} />
            <span>{t.deleteAccount}</span>
          </button>
        </div>
      </div>

      {/* Interactive Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div
            className="w-full max-w-md rounded-2xl border shadow-2xl p-6 space-y-4 relative animate-in fade-in zoom-in duration-150"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
          >
            <button
              onClick={() => setShowDeleteModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg opacity-60 hover:opacity-100 transition-opacity"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-3 text-red-500">
              <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20">
                <AlertTriangle size={22} />
              </div>
              <div>
                <h3 className="text-base font-bold">Delete Account</h3>
                <p className="text-xs opacity-75">Irreversible action</p>
              </div>
            </div>

            <p className="text-xs leading-relaxed opacity-80">
              {t.deleteAccountWarning}
            </p>

            {deleteError && (
              <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-semibold">
                {deleteError}
              </div>
            )}

            <div className="space-y-2 pt-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider opacity-75">
                {t.typeDeleteToConfirm}
              </label>
              <input
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="DELETE"
                className="w-full border rounded-xl px-3 py-2 text-xs font-mono font-bold tracking-widest outline-none focus:ring-1 focus:ring-red-500 transition-all"
                style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
                autoFocus
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                style={{ borderColor: 'var(--border)' }}
                disabled={isDeleting}
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={confirmText.trim() !== 'DELETE' || isDeleting}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                {isDeleting ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={13} />
                    <span>Permanently Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
