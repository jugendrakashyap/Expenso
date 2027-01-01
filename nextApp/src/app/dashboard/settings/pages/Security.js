'use client';

import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { useSession } from 'next-auth/react';
import { ShieldCheck, ShieldAlert, Lock, Trash2 } from 'lucide-react';

export default function Security() {
  const { data: session } = useSession();

  const [pinStatus, setPinStatus] = useState({ loading: true, hasPin: false, enabled: false });
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [removeCurrentPin, setRemoveCurrentPin] = useState('');
  const [activePinForm, setActivePinForm] = useState('none'); // 'none' | 'update' | 'remove'
  const [pinBusy, setPinBusy] = useState(false);
  const [pinMsg, setPinMsg] = useState({ type: '', text: '' });

  const getHeaders = useCallback(() => {
    let token = session?.appToken || session?.accessToken || null;
    if (!token && typeof window !== 'undefined') {
      token = localStorage.getItem('token');
    }
    return {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    };
  }, [session]);

  const loadPinStatus = useCallback(async () => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/security-pin/status`, getHeaders());
      setPinStatus({ loading: false, hasPin: Boolean(res.data?.hasPin), enabled: Boolean(res.data?.enabled) });
    } catch {
      setPinStatus({ loading: false, hasPin: false, enabled: false });
    }
  }, [getHeaders]);

  useEffect(() => {
    loadPinStatus();
  }, [loadPinStatus]);

  const sanitizePin = (v) => v.replace(/\D/g, '').slice(0, 6);

  const handleSavePin = async (e) => {
    e.preventDefault();
    setPinMsg({ type: '', text: '' });

    if (pinStatus.enabled && !/^\d{6}$/.test(currentPin)) {
      return setPinMsg({ type: 'error', text: 'Enter your current 6-digit PIN.' });
    }
    if (!/^\d{6}$/.test(newPin)) {
      return setPinMsg({ type: 'error', text: 'New PIN must be exactly 6 digits.' });
    }
    if (newPin !== confirmPin) {
      return setPinMsg({ type: 'error', text: 'New PIN and Confirm PIN do not match.' });
    }

    setPinBusy(true);
    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/security-pin/setup`,
        { currentPin: pinStatus.enabled ? currentPin : undefined, newPin },
        getHeaders()
      );
      setPinStatus({ loading: false, hasPin: true, enabled: true });
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
      setActivePinForm('none');
      setPinMsg({ type: 'success', text: res.data?.message || 'Security PIN saved!' });
    } catch (err) {
      setPinMsg({ type: 'error', text: err.response?.data?.message || 'Failed to save Security PIN.' });
    } finally {
      setPinBusy(false);
    }
  };

  const handleRemovePin = async (e) => {
    e.preventDefault();
    setPinMsg({ type: '', text: '' });
    if (!/^\d{6}$/.test(removeCurrentPin)) {
      return setPinMsg({ type: 'error', text: 'Enter your current 6-digit PIN to remove it.' });
    }

    setPinBusy(true);
    try {
      const res = await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/security-pin`, {
        ...getHeaders(),
        data: { currentPin: removeCurrentPin },
      });
      setPinStatus({ loading: false, hasPin: false, enabled: false });
      setRemoveCurrentPin('');
      setActivePinForm('none');
      setPinMsg({ type: 'success', text: res.data?.message || 'Security PIN removed.' });
    } catch (err) {
      setPinMsg({ type: 'error', text: err.response?.data?.message || 'Incorrect current PIN.' });
    } finally {
      setPinBusy(false);
    }
  };

  const inputCls =
    'w-full border border-border bg-input-bg text-text rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-sm';

  const Toggle = ({ checked, onChange }) => (
    <label className="relative inline-flex items-center cursor-pointer select-none">
      <input type="checkbox" className="sr-only peer" checked={checked} onChange={onChange} />
      <div className="w-11 h-6 bg-neutral-300 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:after:bg-white peer-checked:after:bg-white dark:peer-checked:after:bg-neutral-950 after:rounded-full after:h-5 after:w-5 after:transition-all after:shadow-sm peer-checked:bg-neutral-900 dark:peer-checked:bg-white transition-colors" />
    </label>
  );

  return (
    <div>
      <h2 className="text-xl font-semibold mb-5">Security</h2>
      <div className="space-y-6">
        {/* Application Security PIN */}
        <div className="rounded-xl border border-border bg-surface-muted/40 p-5 space-y-4">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  pinStatus.enabled
                    ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                    : 'bg-amber-500/12 text-amber-600 dark:text-amber-400'
                }`}
              >
                {pinStatus.enabled ? <ShieldCheck size={19} /> : <ShieldAlert size={19} />}
              </div>
              <div>
                <h3 className="font-semibold text-base text-text flex items-center gap-2 flex-wrap">
                  <span>Application Security PIN</span>
                  {!pinStatus.loading && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        pinStatus.enabled
                          ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                          : 'bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25'
                      }`}
                    >
                      {pinStatus.enabled ? 'Enabled' : 'Not Set'}
                    </span>
                  )}
                </h3>
                <p className="text-xs text-text-muted mt-0.5">
                  Required across Expenso before deleting any loan, installment, or budget entry.
                </p>
              </div>
            </div>

            {!pinStatus.loading && pinStatus.enabled && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setActivePinForm((p) => (p === 'update' ? 'none' : 'update'));
                    setCurrentPin('');
                    setNewPin('');
                    setConfirmPin('');
                    setPinMsg({ type: '', text: '' });
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-border bg-surface text-text hover:bg-surface-muted transition-colors cursor-pointer"
                >
                  <Lock size={13} />
                  <span>{activePinForm === 'update' ? 'Cancel' : 'Update PIN'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActivePinForm((p) => (p === 'remove' ? 'none' : 'remove'));
                    setRemoveCurrentPin('');
                    setPinMsg({ type: '', text: '' });
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-500 border border-red-500/25 hover:bg-red-500/10 transition-colors cursor-pointer"
                >
                  <Trash2 size={13} />
                  <span>{activePinForm === 'remove' ? 'Cancel' : 'Remove PIN'}</span>
                </button>
              </div>
            )}
          </div>

          {!pinStatus.loading && (!pinStatus.enabled || activePinForm === 'update') && (
            <form onSubmit={handleSavePin} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end pt-3 border-t border-border">
              {pinStatus.enabled && (
                <div className="space-y-1">
                  <label className="text-xs font-medium text-text-muted">Current PIN</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="••••••"
                    value={currentPin}
                    onChange={(e) => setCurrentPin(sanitizePin(e.target.value))}
                    className={`${inputCls} font-mono tracking-widest`}
                    required
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-medium text-text-muted">
                  {pinStatus.enabled ? 'New PIN (6 digits)' : 'Set PIN (6 digits)'}
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="••••••"
                  value={newPin}
                  onChange={(e) => setNewPin(sanitizePin(e.target.value))}
                  className={`${inputCls} font-mono tracking-widest`}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-text-muted">Confirm PIN</label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="••••••"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(sanitizePin(e.target.value))}
                  className={`${inputCls} font-mono tracking-widest`}
                  required
                />
              </div>

              <div className="sm:col-span-3 flex justify-end gap-2 pt-1">
                {pinStatus.enabled && (
                  <button
                    type="button"
                    onClick={() => {
                      setActivePinForm('none');
                      setCurrentPin('');
                      setNewPin('');
                      setConfirmPin('');
                      setPinMsg({ type: '', text: '' });
                    }}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-surface-muted text-text-muted hover:opacity-80 cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  disabled={pinBusy}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-text text-bg hover:opacity-90 shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  <Lock size={14} />
                  <span>{pinBusy ? 'Saving…' : pinStatus.enabled ? 'Save New PIN' : 'Enable Security PIN'}</span>
                </button>
              </div>
            </form>
          )}

          {pinStatus.enabled && activePinForm === 'remove' && (
            <form onSubmit={handleRemovePin} className="flex flex-col sm:flex-row gap-3 items-end pt-3 border-t border-border">
              <div className="space-y-1 flex-1 w-full">
                <label className="text-xs font-medium text-text-muted">Confirm Current PIN to Remove</label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter current 6-digit PIN"
                  value={removeCurrentPin}
                  onChange={(e) => setRemoveCurrentPin(sanitizePin(e.target.value))}
                  className={`${inputCls} font-mono tracking-widest`}
                  required
                />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setActivePinForm('none');
                    setRemoveCurrentPin('');
                    setPinMsg({ type: '', text: '' });
                  }}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-surface-muted text-text-muted hover:opacity-80 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pinBusy}
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  {pinBusy ? 'Removing…' : 'Confirm Remove'}
                </button>
              </div>
            </form>
          )}

          {pinMsg.text && (
            <p
              className={`text-xs font-medium px-3 py-2 rounded-lg border ${
                pinMsg.type === 'success'
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                  : 'bg-red-500/10 text-red-500 border-red-500/20'
              }`}
            >
              {pinMsg.text}
            </p>
          )}
        </div>

        {/* Existing Security Options */}
        <div className="flex items-center justify-between p-4 border border-border rounded-lg bg-surface-muted">
          <div>
            <h3 className="font-medium">Two-Factor Authentication</h3>
            <p className="text-sm text-text-muted">Require TFA for admin access</p>
          </div>
          <Toggle checked={true} onChange={() => {}} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Session Timeout (minutes)</label>
          <input type="number" defaultValue="30" className={inputCls} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Change Password</label>
          <div className="flex flex-col gap-3 p-4 border border-border rounded-lg">
            <div className="flex gap-3">
              <input type="password" placeholder="Current Password" className={inputCls} />
              <button className="px-4 py-2 text-sm font-semibold rounded-lg bg-text text-bg hover:opacity-90 shadow-xs whitespace-nowrap cursor-pointer">
                Verify
              </button>
            </div>
            <div className="flex gap-3 border-t border-border pt-3">
              <input type="password" disabled placeholder="New Password" className={`${inputCls} opacity-50`} />
              <input type="password" disabled placeholder="Confirm Password" className={`${inputCls} opacity-50`} />
              <button disabled className="opacity-40 px-4 py-2 text-sm font-semibold rounded-lg bg-text text-bg whitespace-nowrap cursor-not-allowed">
                Save
              </button>
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-medium mb-2">Action Logs</h3>
          <div className="border border-border rounded-lg p-4 max-h-40 overflow-y-auto text-sm space-y-1 bg-surface-muted text-text-muted">
            <p>2024-01-15 10:30 — Admin logged in</p>
            <p>2024-01-15 10:25 — User blocked</p>
            <p>2024-01-15 10:20 — Payment approved: ₹2,450</p>
          </div>
        </div>
      </div>
    </div>
  );
}
