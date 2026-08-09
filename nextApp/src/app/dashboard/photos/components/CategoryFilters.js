'use client';

import { Sparkles, Layers } from 'lucide-react';
import { CATEGORIES } from '../constants';

export default function CategoryFilters({
  activeCategory,
  onSelectCategory,
  selectedAlbum,
  onClearAlbum
}) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
      {selectedAlbum && (
        <button
          onClick={onClearAlbum}
          className="px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs"
          style={{ background: 'var(--text)', color: 'var(--bg)', borderColor: 'var(--text)' }}
        >
          <Layers size={13} />
          <span>Album: {selectedAlbum.title} (✕)</span>
        </button>
      )}

      {CATEGORIES.map((cat) => {
        const isSelected = activeCategory === cat.key && !selectedAlbum;
        return (
          <button
            key={cat.key}
            onClick={() => onSelectCategory(cat.key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all shrink-0 cursor-pointer ${
              isSelected ? 'shadow-xs' : 'hover:bg-black/5 dark:hover:bg-white/10'
            }`}
            style={
              isSelected
                ? { background: 'var(--text)', color: 'var(--bg)', borderColor: 'var(--text)' }
                : { background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text-muted)' }
            }
          >
            {cat.key === 'ALL' ? (
              <span className="flex items-center gap-1">
                <Sparkles size={12} />
                <span>{cat.label}</span>
              </span>
            ) : (
              cat.label
            )}
          </button>
        );
      })}
    </div>
  );
}
