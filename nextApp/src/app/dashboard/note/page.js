'use client';

import { useState, useEffect, useMemo } from 'react';
import PageHeader from '@/components/PageHeader';
import { Search } from 'lucide-react';
import { KEEP_STORAGE_KEY, DEFAULT_SAMPLE_NOTES } from './constants';
import NoteCreator from './components/NoteCreator';
import NotesGrid from './components/NotesGrid';
import NoteHeaderActions from './components/NoteHeaderActions';
import NoteEditModal from './modals/NoteEditModal';

export default function NotePage() {
  const [notes, setNotes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewLayout, setViewLayout] = useState('grid');
  const [activeNote, setActiveNote] = useState(null);

  // Load Notes on Mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(KEEP_STORAGE_KEY);
      setNotes(stored ? JSON.parse(stored) : DEFAULT_SAMPLE_NOTES);
    } catch (e) {
      setNotes(DEFAULT_SAMPLE_NOTES);
    }
  }, []);

  const persistNotes = (updated) => {
    setNotes(updated);
    try {
      localStorage.setItem(KEEP_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save notes to storage', e);
    }
  };

  const handleSaveNote = (newNote) => {
    persistNotes([newNote, ...notes]);
  };

  const handleTogglePin = (noteId) => {
    persistNotes(notes.map(n => n.id === noteId ? { ...n, isPinned: !n.isPinned } : n));
  };

  const handleDeleteNote = (noteId) => {
    persistNotes(notes.filter(n => n.id !== noteId));
    if (activeNote?.id === noteId) setActiveNote(null);
  };

  const handleUpdateNote = (updatedNote) => {
    persistNotes(notes.map(n => n.id === updatedNote.id ? updatedNote : n));
    setActiveNote(null);
  };

  const filteredNotes = useMemo(() => {
    if (!searchQuery.trim()) return notes;
    const q = searchQuery.toLowerCase();
    return notes.filter(n => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q));
  }, [notes, searchQuery]);

  const pinnedNotes = filteredNotes.filter(n => n.isPinned);
  const otherNotes = filteredNotes.filter(n => !n.isPinned);

  return (
    <div className="flex flex-col min-h-screen" style={{ background: 'var(--bg)' }}>
      <PageHeader title="Notes">
        <NoteHeaderActions viewLayout={viewLayout} setViewLayout={setViewLayout} />
      </PageHeader>

      <div className="px-3 lg:px-6 py-4 flex-1 flex flex-col space-y-6 max-w-6xl mx-auto w-full">
        {/* Search Bar */}
        <div className="max-w-xl mx-auto w-full relative">
          <input
            type="text"
            placeholder="Search notes and checklists..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-8 pr-4 py-2 rounded-xl border outline-none shadow-2xs"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
          />
          <Search size={14} className="absolute left-2.5 top-2.5 opacity-50" />
        </div>

        {/* Creator Bar */}
        <NoteCreator onSave={handleSaveNote} />

        {/* Notes Grid / List */}
        <NotesGrid
          pinnedNotes={pinnedNotes}
          otherNotes={otherNotes}
          viewLayout={viewLayout}
          onOpen={setActiveNote}
          onTogglePin={handleTogglePin}
          onDelete={handleDeleteNote}
        />
      </div>

      {/* Edit Modal */}
      {activeNote && (
        <NoteEditModal
          note={activeNote}
          onClose={() => setActiveNote(null)}
          onSave={handleUpdateNote}
          onDelete={handleDeleteNote}
        />
      )}
    </div>
  );
}