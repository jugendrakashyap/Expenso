'use client';

import { useState, useRef, useEffect } from 'react';
import { Pin, CheckSquare } from 'lucide-react';

export default function NoteCreator({ onSave }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const creatorRef = useRef(null);

  const handleSave = () => {
    if (!title.trim() && !content.trim()) {
      setIsExpanded(false);
      return;
    }
    onSave({
      id: 'note_' + Date.now(),
      title: title.trim() || 'Untitled Note',
      content: content.trim(),
      isPinned,
      createdAt: new Date().toISOString(),
    });
    setTitle('');
    setContent('');
    setIsPinned(false);
    setIsExpanded(false);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (creatorRef.current && !creatorRef.current.contains(e.target)) {
        if (title.trim() || content.trim()) {
          handleSave();
        } else {
          setIsExpanded(false);
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [title, content, isPinned]);

  return (
    <div
      ref={creatorRef}
      className="max-w-xl mx-auto w-full rounded-2xl border shadow-sm transition-all relative overflow-hidden"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text)',
      }}
    >
      {isExpanded ? (
        <div className="p-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full font-bold text-sm bg-transparent outline-none placeholder:opacity-50"
              autoFocus
            />
            <button
              type="button"
              onClick={() => setIsPinned(!isPinned)}
              className={`p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer ${isPinned ? 'text-amber-500' : 'opacity-60'}`}
              title={isPinned ? 'Unpin note' : 'Pin note'}
            >
              <Pin size={16} className={isPinned ? 'fill-current' : ''} />
            </button>
          </div>

          <textarea
            placeholder="Take a note or write a checklist..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            className="w-full text-xs bg-transparent outline-none resize-none placeholder:opacity-50 leading-relaxed"
          />

          <div className="flex items-center justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
            <button
              type="button"
              onClick={() => { setIsExpanded(false); setTitle(''); setContent(''); }}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-1.5 text-xs font-bold rounded-lg shadow-xs hover:opacity-90 transition-opacity cursor-pointer"
              style={{ background: 'var(--text)', color: 'var(--bg)' }}
            >
              Save Note
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => setIsExpanded(true)}
          className="px-4 py-3 flex items-center justify-between cursor-text text-xs opacity-75 hover:opacity-100 transition-opacity"
        >
          <span>Take a note or write a list...</span>
          <div className="flex items-center gap-2">
            <CheckSquare size={16} className="opacity-60" />
            <Pin size={16} className="opacity-60" />
          </div>
        </div>
      )}
    </div>
  );
}
