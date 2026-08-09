'use client';

import { Pin, FileText } from 'lucide-react';
import NoteCard from './NoteCard';

export default function NotesGrid({
  pinnedNotes = [],
  otherNotes = [],
  viewLayout = 'grid',
  onOpen,
  onTogglePin,
  onDelete
}) {
  const isGrid = viewLayout === 'grid';
  const containerClass = isGrid
    ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5'
    : 'flex flex-col gap-2.5';

  return (
    <div className="space-y-6">
      {/* Pinned Notes Section */}
      {pinnedNotes.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider opacity-60">
            <Pin size={12} className="fill-current" />
            <span>Pinned ({pinnedNotes.length})</span>
          </div>

          <div className={containerClass}>
            {pinnedNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onOpen={() => onOpen(note)}
                onTogglePin={(e) => onTogglePin(note.id, e)}
                onDelete={(e) => onDelete(note.id, e)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Other Notes Section */}
      <div className="space-y-2.5">
        {pinnedNotes.length > 0 && otherNotes.length > 0 && (
          <div className="text-[11px] font-bold uppercase tracking-wider opacity-60">
            <span>Others ({otherNotes.length})</span>
          </div>
        )}

        {otherNotes.length > 0 ? (
          <div className={containerClass}>
            {otherNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onOpen={() => onOpen(note)}
                onTogglePin={(e) => onTogglePin(note.id, e)}
                onDelete={(e) => onDelete(note.id, e)}
              />
            ))}
          </div>
        ) : pinnedNotes.length === 0 ? (
          <div className="py-20 text-center space-y-3" style={{ color: 'var(--text-muted)' }}>
            <FileText size={40} className="mx-auto opacity-30" />
            <p className="text-sm">No notes found. Create your first note above!</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
