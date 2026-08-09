'use client';

import { Pin, Trash2, Edit2 } from 'lucide-react';

export default function NoteCard({ note, onOpen, onTogglePin, onDelete }) {
  return (
    <div
      onClick={onOpen}
      className="group relative p-4 rounded-2xl border shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between overflow-hidden min-h-[130px]"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text)',
      }}
    >
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-bold text-xs truncate leading-snug">{note.title}</h4>
          <button
            type="button"
            onClick={onTogglePin}
            className={`opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 ${note.isPinned ? '!opacity-100 text-amber-500' : 'opacity-60'}`}
            title={note.isPinned ? 'Unpin' : 'Pin'}
          >
            <Pin size={14} className={note.isPinned ? 'fill-current' : ''} />
          </button>
        </div>

        <p className="text-xs whitespace-pre-wrap line-clamp-6 opacity-80 leading-relaxed font-normal">
          {note.content}
        </p>
      </div>

      {/* Card Hover Action Bar */}
      <div className="flex items-center justify-between pt-3 mt-2 border-t opacity-0 group-hover:opacity-100 transition-opacity" style={{ borderColor: 'var(--border)' }}>
        <button
          type="button"
          onClick={onDelete}
          className="p-1 rounded-full hover:bg-red-500/10 text-red-500 opacity-70 hover:opacity-100 cursor-pointer"
          title="Delete note"
        >
          <Trash2 size={13} />
        </button>

        <button
          type="button"
          onClick={onOpen}
          className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 opacity-70 hover:opacity-100 cursor-pointer"
          title="Edit note"
        >
          <Edit2 size={13} />
        </button>
      </div>
    </div>
  );
}
