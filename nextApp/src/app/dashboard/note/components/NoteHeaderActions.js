'use client';

import { ExternalLink, LayoutGrid, List } from 'lucide-react';

export default function NoteHeaderActions({ viewLayout, setViewLayout }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Launch Google Keep Web App */}
      <a
        href="https://keep.google.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1.5 text-xs font-medium rounded-lg border hover:bg-black/5 dark:hover:bg-white/10 transition-colors flex items-center gap-1.5 cursor-pointer"
        style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
        title="Open Google Keep Web"
      >
        <span>Google Keep</span>
        <ExternalLink size={12} />
      </a>

      {/* Layout Switcher (Grid vs List) */}
      <div className="flex items-center gap-0.5 border rounded-lg p-0.5" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        <button
          onClick={() => setViewLayout('grid')}
          className={`p-1.5 rounded-md transition-colors cursor-pointer ${viewLayout === 'grid' ? 'shadow-2xs' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}
          style={viewLayout === 'grid' ? { background: 'var(--text)', color: 'var(--bg)' } : { color: 'var(--text-muted)' }}
          title="Grid View"
        >
          <LayoutGrid size={14} />
        </button>
        <button
          onClick={() => setViewLayout('list')}
          className={`p-1.5 rounded-md transition-colors cursor-pointer ${viewLayout === 'list' ? 'shadow-2xs' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}
          style={viewLayout === 'list' ? { background: 'var(--text)', color: 'var(--bg)' } : { color: 'var(--text-muted)' }}
          title="List View"
        >
          <List size={14} />
        </button>
      </div>
    </div>
  );
}
