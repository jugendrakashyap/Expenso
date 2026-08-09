'use client';

import { Image as ImageIcon, FolderHeart, RefreshCw, ExternalLink, CheckCircle2 } from 'lucide-react';

export default function PhotosHeader({
  activeTab,
  setActiveTab,
  onRefresh,
  loading,
  isAuthenticatedGoogle
}) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Google Photos Connected Badge */}
      {isAuthenticatedGoogle && (
        <div
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium mr-1"
          style={{ borderColor: 'var(--border)', color: 'var(--text-muted)', background: 'var(--surface)' }}
        >
          <CheckCircle2 size={13} className="text-emerald-500" />
          <span>Google Photos Connected</span>
        </div>
      )}

      {/* Direct Google Photos Link */}
      <a
        href="https://photos.google.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1.5 text-xs font-medium rounded-lg border hover:bg-black/5 dark:hover:bg-white/10 transition-colors flex items-center gap-1.5 cursor-pointer"
        style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
        title="Open Google Photos in browser"
      >
        <span>Google Photos</span>
        <ExternalLink size={12} />
      </a>

      {/* Refresh Button */}
      <button
        onClick={onRefresh}
        disabled={loading}
        className="p-2 rounded-lg border hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
        style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
        title="Refresh Photos"
      >
        <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
      </button>

      {/* Tab Switcher: Photos vs Albums */}
      <div className="flex items-center gap-0.5 border rounded-lg p-0.5" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        <button
          onClick={() => setActiveTab('photos')}
          className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${activeTab === 'photos' ? 'shadow-2xs' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}
          style={activeTab === 'photos' ? { background: 'var(--text)', color: 'var(--bg)' } : { color: 'var(--text-muted)' }}
        >
          <ImageIcon size={13} />
          <span>Photos</span>
        </button>
        <button
          onClick={() => setActiveTab('albums')}
          className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${activeTab === 'albums' ? 'shadow-2xs' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}
          style={activeTab === 'albums' ? { background: 'var(--text)', color: 'var(--bg)' } : { color: 'var(--text-muted)' }}
        >
          <FolderHeart size={13} />
          <span>Albums</span>
        </button>
      </div>
    </div>
  );
}
