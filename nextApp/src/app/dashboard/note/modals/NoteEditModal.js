'use client';

import { useState, useEffect } from 'react';
import { Pin, X, Trash2 } from 'lucide-react';

export default function NoteEditModal({ note, onClose, onSave, onDelete }) {
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [isPinned, setIsPinned] = useState(Boolean(note?.isPinned));

  useEffect(() => {
    if (note) {
      setTitle(note.title || '');
      setContent(note.content || '');
      setIsPinned(Boolean(note.isPinned));
    }
  }, [note]);

  if (!note) return null;

  const handleSave = () => {
    onSave({
      ...note,
      title: title.trim() || 'Untitled Note',
      content,
      isPinned,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      onClick={handleSave}
    >
      <div
        className="w-full max-w-lg p-5 rounded-2xl border shadow-2xl flex flex-col gap-3 relative"
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--text)',
        }}
      >
        <div className="flex items-center justify-between gap-2 pb-2 border-b" style={{ borderColor: 'var(--border)' }}>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Title"
            className="w-full font-bold text-base bg-transparent outline-none"
          />
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsPinned(!isPinned)}
              className={`p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer ${isPinned ? 'text-amber-500' : 'opacity-60'}`}
              title={isPinned ? 'Unpin note' : 'Pin note'}
            >
              <Pin size={16} className={isPinned ? 'fill-current' : ''} />
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 opacity-60 hover:opacity-100 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Note text..."
          rows={8}
          className="w-full text-xs bg-transparent outline-none resize-none leading-relaxed"
        />

        <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
          <button
            type="button"
            onClick={() => onDelete(note.id)}
            className="p-2 rounded-lg text-red-500 hover:bg-red-500/10 cursor-pointer opacity-80 hover:opacity-100 flex items-center gap-1.5 text-xs font-semibold"
            title="Delete note"
          >
            <Trash2 size={14} />
            <span>Delete</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 text-xs font-bold rounded-xl shadow-xs hover:opacity-90 transition-opacity cursor-pointer"
            style={{ background: 'var(--text)', color: 'var(--bg)' }}
          >
            Close & Save
          </button>
        </div>
      </div>
    </div>
  );
}
