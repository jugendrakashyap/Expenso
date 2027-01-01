'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { Lock } from 'lucide-react';

export default function DeleteEntry({ setPopup, id, setId, onSuccess, getHeaders }) {
  const [pinEnabled, setPinEnabled] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const headers = getHeaders ? getHeaders() : {};
    axios
      .get(`${process.env.NEXT_PUBLIC_API_URL}/security-pin/status`, headers)
      .then((res) => setPinEnabled(Boolean(res.data?.enabled)))
      .catch(() => {});
  }, [getHeaders]);

  const deleteEntry = async (e) => {
    e?.preventDefault();
    if (pinEnabled && !/^\d{6}$/.test(pin.trim())) {
      return setError('Enter your 6-digit security PIN');
    }

    setError('');
    setSubmitting(true);
    try {
      const baseConfig = getHeaders ? getHeaders() : {};
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/delete`,
        { id, ...(pinEnabled ? { pin: pin.trim() } : {}) },
        {
          ...baseConfig,
          headers: {
            ...(baseConfig.headers || {}),
            ...(pin.trim() ? { 'x-security-pin': pin.trim() } : {}),
          },
        }
      );
      setId('');
      onSuccess(res.data.message);
    } catch (err) {
      const code = err.response?.data?.code;
      if (code === 'PIN_REQUIRED') {
        setPinEnabled(true);
        setError('Security PIN is required to delete this entry.');
      } else if (code === 'PIN_INVALID') {
        setPinEnabled(true);
        setError('Incorrect security PIN. Please try again.');
      } else {
        setId('');
        onSuccess(err.response?.data?.message || err.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-black/50 p-4"
      onClick={(e) => e.target === e.currentTarget && setPopup('View')}
    >
      <form
        onSubmit={deleteEntry}
        className="w-full max-w-sm p-6 border border-border bg-surface rounded-2xl shadow-2xl flex flex-col gap-5"
      >
        <div>
          <p className="text-base font-bold text-red-500">Delete Budget Entry?</p>
          <p className="text-xs text-text-muted mt-1">
            This action cannot be undone.
          </p>
        </div>

        {pinEnabled && (
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-muted flex items-center gap-1.5">
              <Lock size={12} />
              <span>Enter Security PIN to confirm</span>
            </label>
            <input
              type="password"
              inputMode="numeric"
              autoFocus
              maxLength={6}
              placeholder="6-digit PIN"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, '').slice(0, 6));
                setError('');
              }}
              className="w-full border border-border bg-input-bg text-text rounded-xl px-3.5 py-2.5 text-sm font-mono tracking-widest outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
        )}

        {error && <p className="text-xs font-medium text-red-500">{error}</p>}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            className="px-4 py-2 rounded-lg bg-surface-muted text-text-muted hover:opacity-80 text-xs font-medium cursor-pointer transition-opacity"
            onClick={() => setPopup('View')}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || (pinEnabled && !/^\d{6}$/.test(pin.trim()))}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            {submitting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </form>
    </div>
  );
}
