'use client';

import { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, X } from 'lucide-react';

export default function SecurityPinModal({
  title = 'Verify Security PIN',
  description = 'Enter your 6-digit security PIN to confirm this action.',
  confirmLabel = 'Verify & Delete',
  danger = true,
  submitting = false,
  error = '',
  onConfirm,
  onCancel,
}) {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pin.trim())) return;
    onConfirm(pin.trim());
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-2xl space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                danger
                  ? 'bg-red-500/12 text-red-500'
                  : 'bg-blue-500/12 text-blue-500'
              }`}
            >
              <Lock size={18} />
            </div>
            <div>
              <h3 className="font-bold text-base text-text">{title}</h3>
              <p className="text-xs text-text-muted mt-0.5 leading-relaxed">{description}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="w-7 h-7 rounded-lg border border-border flex items-center justify-center text-text-muted hover:opacity-70 cursor-pointer shrink-0"
          >
            <X size={14} />
          </button>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-text-muted">Security PIN</label>
          <div className="relative">
            <input
              type={showPin ? 'text' : 'password'}
              inputMode="numeric"
              autoFocus
              maxLength={6}
              placeholder="Enter 6-digit PIN"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-full border border-border bg-input-bg text-text rounded-xl pl-3.5 pr-10 py-2.5 text-sm tracking-widest font-mono outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={() => setShowPin((p) => !p)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-text-muted hover:text-text cursor-pointer"
              aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
            >
              {showPin ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {error && <p className="text-xs font-medium text-red-500">{error}</p>}
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-xs font-medium bg-surface-muted text-text-muted hover:opacity-80 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || !/^\d{6}$/.test(pin.trim())}
            className={`px-4 py-2 rounded-lg text-xs font-semibold text-white transition-opacity disabled:opacity-40 cursor-pointer ${
              danger ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {submitting ? 'Verifying…' : confirmLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
