'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Github, Settings, Check, RefreshCw, X, FolderGit2 } from 'lucide-react';

export default function Integrations() {
  const cardStyle = { background: 'var(--surface-muted)', borderColor: 'var(--border)' };

  const [githubUsername, setGithubUsername] = useState('');
  const [githubToken, setGithubToken] = useState('');
  const [hasToken, setHasToken] = useState(false);
  const [showGithubModal, setShowGithubModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Fetch GitHub configuration
  const loadConfig = async () => {
    let localUser = typeof window !== 'undefined' ? localStorage.getItem('expenso_github_username') : '';
    let localToken = typeof window !== 'undefined' ? localStorage.getItem('expenso_github_token') : '';

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/github/config`, { headers });
      if (res.ok) {
        const data = await res.json();
        setGithubUsername(data.githubUsername || localUser || '');
        setHasToken(data.hasToken || !!localToken);
        return;
      }
    } catch (e) {}

    setGithubUsername(localUser || '');
    setHasToken(!!localToken);
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const handleSaveGithub = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');

    const trimmedUser = githubUsername.trim();
    const trimmedToken = githubToken.trim();

    if (typeof window !== 'undefined') {
      localStorage.setItem('expenso_github_username', trimmedUser);
      if (trimmedToken && !trimmedToken.startsWith('••••••••')) {
        localStorage.setItem('expenso_github_token', trimmedToken);
      }
    }

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/github/config`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ githubUsername: trimmedUser, githubToken: trimmedToken }),
      }).catch(() => {});
    } catch (err) {}

    setSuccessMsg('GitHub integration updated!');
    setHasToken(!!trimmedToken || hasToken);
    setTimeout(() => {
      setShowGithubModal(false);
      setSuccessMsg('');
      loadConfig();
    }, 800);
    setSaving(false);
  };

  const handleDisconnect = async () => {
    if (!confirm('Are you sure you want to disconnect your GitHub integration?')) return;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('expenso_github_username');
      localStorage.removeItem('expenso_github_token');
    }
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/github/config`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ githubUsername: '', githubToken: '' }),
      }).catch(() => {});
    } catch (e) {}

    setGithubUsername('');
    setGithubToken('');
    setHasToken(false);
    setShowGithubModal(false);
  };

  const isConnected = !!githubUsername;

  return (
    <div>
      <h2 className="text-xl font-semibold mb-2">Integrations</h2>
      <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
        Connect Expenso with your favorite tools to streamline your workflow.
      </p>

      <div className="space-y-4">
        {/* 1. Google Account */}
        <div className="flex items-center justify-between p-5 border rounded-xl" style={cardStyle}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0" style={{ background: 'var(--surface)' }}>
              <svg viewBox="0 0 48 48" width="28" height="28">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
            </div>
            <div>
              <h4 className="font-semibold text-base">Google Account</h4>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Sync contacts, calendar, and photos seamlessly.</p>
            </div>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full border" style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}>
            Connected
          </span>
        </div>

        {/* 2. GitHub (Second Item) */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 border rounded-xl gap-4" style={cardStyle}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-xs" style={{ background: 'var(--surface)' }}>
              <Github size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-base">GitHub</h4>
                {isConnected && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 font-mono">
                    @{githubUsername}
                  </span>
                )}
              </div>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Sync repositories, code trees, commit history, and activity pulse.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end sm:self-auto shrink-0">
            {isConnected ? (
              <>
                <Link
                  href="/dashboard/repos"
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border flex items-center gap-1.5 hover:opacity-80 transition-opacity"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
                >
                  <FolderGit2 size={13} />
                  <span>Open Hub</span>
                </Link>
                <button
                  onClick={() => setShowGithubModal(true)}
                  className="text-xs font-semibold px-3.5 py-1.5 rounded-full border cursor-pointer hover:opacity-80 transition-opacity flex items-center gap-1.5"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
                  title="Click to manage GitHub configuration"
                >
                  <span>Connected</span>
                  <Settings size={12} className="opacity-60" />
                </button>
              </>
            ) : (
              <button
                onClick={() => setShowGithubModal(true)}
                className="px-5 py-2 text-xs font-semibold rounded-lg hover:opacity-80 transition-opacity cursor-pointer shadow-xs"
                style={{ background: 'var(--text)', color: 'var(--bg)' }}
              >
                Connect
              </button>
            )}
          </div>
        </div>

        {/* 3. WhatsApp */}
        <div className="flex items-center justify-between p-5 border rounded-xl" style={cardStyle}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-xs" style={{ background: 'var(--surface)' }}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
            </div>
            <div>
              <h4 className="font-semibold text-base">WhatsApp</h4>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Send and receive notifications directly in chat.</p>
            </div>
          </div>
          <button className="px-5 py-2 text-xs font-semibold rounded-lg hover:opacity-80 transition-opacity cursor-pointer shadow-xs" style={{ background: 'var(--text)', color: 'var(--bg)' }}>
            Connect
          </button>
        </div>

        {/* 4. Instagram */}
        <div className="flex items-center justify-between p-5 border rounded-xl" style={cardStyle}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-xs" style={{ background: 'var(--surface)' }}>
              <span className="font-bold text-sm">IG</span>
            </div>
            <div>
              <h4 className="font-semibold text-base">Instagram</h4>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Link your social presence and contacts.</p>
            </div>
          </div>
          <button className="px-5 py-2 text-xs font-semibold rounded-lg hover:opacity-80 transition-opacity cursor-pointer shadow-xs" style={{ background: 'var(--text)', color: 'var(--bg)' }}>
            Connect
          </button>
        </div>
      </div>

      {/* GITHUB CONFIGURATION MODAL */}
      {showGithubModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className="w-full max-w-md p-6 rounded-3xl border shadow-2xl space-y-5 relative"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl border flex items-center justify-center" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                  <Github size={18} />
                </div>
                <h3 className="font-bold text-base">GitHub Integration Settings</h3>
              </div>
              <button onClick={() => setShowGithubModal(false)} className="opacity-60 hover:opacity-100 cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveGithub} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold block">GitHub Username</label>
                <input
                  type="text"
                  placeholder="e.g. octocat or jugendrakashyap"
                  value={githubUsername}
                  onChange={(e) => setGithubUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border bg-transparent outline-none"
                  style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
                  required
                />
                <p className="text-[11px] opacity-50">Used to fetch public repositories and commit logs.</p>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block flex items-center justify-between">
                  <span>Personal Access Token (PAT)</span>
                  <span className="text-[10px] opacity-50 font-normal">Optional for private repos</span>
                </label>
                <input
                  type="password"
                  placeholder={hasToken ? 'Token configured (leave empty to keep)' : 'github_pat_xxxx or ghp_xxxx'}
                  value={githubToken}
                  onChange={(e) => setGithubToken(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border bg-transparent outline-none font-mono"
                  style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
                />
                <p className="text-[11px] opacity-50">Required for private repositories and higher rate limits.</p>
              </div>

              {successMsg && (
                <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500 text-xs font-semibold flex items-center gap-2">
                  <Check size={14} />
                  <span>{successMsg}</span>
                </div>
              )}

              <div className="pt-2 flex items-center justify-between">
                {isConnected ? (
                  <button
                    type="button"
                    onClick={handleDisconnect}
                    className="text-xs text-red-500 hover:underline font-semibold cursor-pointer"
                  >
                    Disconnect
                  </button>
                ) : <div />}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowGithubModal(false)}
                    className="px-4 py-2 rounded-xl border font-semibold hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                    style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 rounded-xl font-semibold border shadow-2xs hover:opacity-90 cursor-pointer flex items-center gap-1.5"
                    style={{ background: 'var(--text)', color: 'var(--bg)', borderColor: 'var(--border)' }}
                  >
                    {saving && <RefreshCw size={12} className="animate-spin" />}
                    <span>Save Integration</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
