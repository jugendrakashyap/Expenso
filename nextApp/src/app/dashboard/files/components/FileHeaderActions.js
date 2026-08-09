'use client';

import {
  PanelLeft,
  HardDrive,
  Cloud,
  RefreshCw,
  ExternalLink,
  Plus,
  Folder
} from 'lucide-react';

export default function FileHeaderActions({
  storageMode,
  setStorageMode,
  showSidebar,
  setShowSidebar,
  onRefreshDrive,
  driveLoading,
  isAuthenticatedGoogle,
  onNewFileClick,
  onNewFolderClick
}) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Toggle Sidebar (Mobile / Compact) */}
      <button
        onClick={() => setShowSidebar(!showSidebar)}
        className="p-2 rounded-lg border hover:bg-black/5 dark:hover:bg-white/10 transition-colors md:hidden cursor-pointer"
        style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
        title="Toggle file sidebar"
      >
        <PanelLeft size={16} />
      </button>

      {/* Mode Switcher: Google Drive vs Local */}
      <div className="flex items-center gap-0.5 border rounded-lg p-0.5" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        <button
          onClick={() => setStorageMode('drive')}
          className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${storageMode === 'drive' ? 'shadow-2xs' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}
          style={storageMode === 'drive' ? { background: 'var(--text)', color: 'var(--bg)' } : { color: 'var(--text-muted)' }}
        >
          <Cloud size={13} />
          <span>Google Drive</span>
        </button>
        <button
          onClick={() => setStorageMode('local')}
          className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${storageMode === 'local' ? 'shadow-2xs' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}
          style={storageMode === 'local' ? { background: 'var(--text)', color: 'var(--bg)' } : { color: 'var(--text-muted)' }}
        >
          <HardDrive size={13} />
          <span>Local Files</span>
        </button>
      </div>

      {storageMode === 'drive' && (
        <>
          <button
            onClick={onRefreshDrive}
            disabled={driveLoading}
            className="p-2 rounded-lg border hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
            style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
            title="Refresh Google Drive"
          >
            <RefreshCw size={15} className={driveLoading ? 'animate-spin' : ''} />
          </button>

          <a
            href="https://drive.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 text-xs font-medium rounded-lg border hover:bg-black/5 dark:hover:bg-white/10 transition-colors flex items-center gap-1.5 cursor-pointer"
            style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
            title="Open Google Drive in browser"
          >
            <span>Drive</span>
            <ExternalLink size={12} />
          </a>
        </>
      )}

      {/* New File & Folder buttons */}
      <button
        onClick={onNewFolderClick}
        className="px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer hover:bg-black/5 dark:hover:bg-white/10"
        style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
        title="New Folder"
      >
        <Folder size={13} />
        <span className="hidden sm:inline">Folder</span>
      </button>

      <button
        onClick={onNewFileClick}
        className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:opacity-90 shadow-xs cursor-pointer flex items-center gap-1.5"
        style={{ background: 'var(--text)', color: 'var(--bg)' }}
      >
        <Plus size={14} />
        <span>New File</span>
      </button>
    </div>
  );
}
