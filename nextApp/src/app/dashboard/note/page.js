'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useSession } from 'next-auth/react';
import PageHeader from '@/components/PageHeader';
import {
  Pin,
  Trash2,
  Edit2,
  Plus,
  CheckSquare,
  Search,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  X,
  FileText,
  LayoutGrid,
  List
} from 'lucide-react';

const KEEP_STORAGE_KEY = 'expenso_keep_notes';

const DEFAULT_SAMPLE_NOTES = [
  {
    id: 'sample_1',
    title: 'Weekly Grocery List',
    content: '☑ Fresh vegetables & spinach\n☑ Almond milk\n☐ Whole wheat bread\n☐ Olive oil\n☐ Greek yogurt',
    isPinned: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample_2',
    title: 'Expenso Project Ideas',
    content: '• Google Calendar integration ✓\n• Google Drive file manager ✓\n• Google Photos gallery ✓\n• Google Keep notes app ✓',
    isPinned: true,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'sample_3',
    title: 'Meeting Notes with Team',
    content: 'Discuss quarterly budget targets, review UI design system tokens, and verify dark mode consistency across all dashboard modules.',
    isPinned: false,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'sample_4',
    title: 'Workout Schedule',
    content: 'Monday: Chest & Triceps\nTuesday: Back & Biceps\nWednesday: Cardio & Core\nThursday: Legs & Shoulders',
    isPinned: false,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
];

export default function NotePage() {
  const { data: session } = useSession();
  const isAuthenticatedGoogle = Boolean(session?.accessToken);

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewLayout, setViewLayout] = useState('grid'); // 'grid' | 'list'

  // "Take a note..." Creator Input state
  const [isExpanded, setIsExpanded] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newIsPinned, setNewIsPinned] = useState(false);
  const creatorRef = useRef(null);

  // Edit / View Modal state
  const [activeNote, setActiveNote] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editIsPinned, setEditIsPinned] = useState(false);

  // Load Notes on Mount (localStorage + Google Keep API)
  useEffect(() => {
    try {
      const stored = localStorage.getItem(KEEP_STORAGE_KEY);
      if (stored) {
        setNotes(JSON.parse(stored));
      } else {
        setNotes(DEFAULT_SAMPLE_NOTES);
      }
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

  // Fetch from Google Keep API
  const fetchGoogleKeepNotes = async () => {
    if (!session?.accessToken) return;
    setLoading(true);
    try {
      const res = await fetch('/api/keep/notes');
      const data = await res.json();
      if (data.notes && data.notes.length > 0) {
        setNotes(prev => {
          const keepIds = new Set(data.notes.map(n => n.id));
          const localOnly = prev.filter(n => !keepIds.has(n.id));
          const combined = [...data.notes, ...localOnly];
          try { localStorage.setItem(KEEP_STORAGE_KEY, JSON.stringify(combined)); } catch (e) {}
          return combined;
        });
      }
    } catch (err) {
      console.error('Fetch Google Keep error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.accessToken) {
      fetchGoogleKeepNotes();
    }
  }, [session?.accessToken]);

  // Click outside "Take a note..." to auto-save
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (creatorRef.current && !creatorRef.current.contains(e.target)) {
        if (newTitle.trim() || newContent.trim()) {
          handleSaveNewNote();
        } else {
          setIsExpanded(false);
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [newTitle, newContent, newIsPinned]);

  // Create Note Handler
  const handleSaveNewNote = async () => {
    if (!newTitle.trim() && !newContent.trim()) {
      setIsExpanded(false);
      return;
    }

    const noteObj = {
      id: 'note_' + Date.now(),
      title: newTitle.trim() || 'Untitled Note',
      content: newContent.trim(),
      isPinned: newIsPinned,
      createdAt: new Date().toISOString(),
      source: 'google_keep',
    };

    const updated = [noteObj, ...notes];
    persistNotes(updated);

    // Sync to Google Keep backend
    if (session?.accessToken) {
      fetch('/api/keep/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: noteObj.title,
          content: noteObj.content,
        }),
      }).catch(err => console.error('Keep sync error:', err));
    }

    // Reset creator
    setNewTitle('');
    setNewContent('');
    setNewIsPinned(false);
    setIsExpanded(false);
  };

  // Toggle Pin on existing note
  const handleTogglePin = (noteId, e) => {
    e?.stopPropagation();
    const updated = notes.map(n => n.id === noteId ? { ...n, isPinned: !n.isPinned } : n);
    persistNotes(updated);
  };

  // Delete Note
  const handleDeleteNote = (noteId, e) => {
    e?.stopPropagation();
    const updated = notes.filter(n => n.id !== noteId);
    persistNotes(updated);

    if (session?.accessToken) {
      fetch(`/api/keep/notes?id=${encodeURIComponent(noteId)}`, { method: 'DELETE' }).catch(err => console.error(err));
    }

    if (activeNote?.id === noteId) {
      setActiveNote(null);
    }
  };

  // Open Edit Modal
  const openEditModal = (note) => {
    setActiveNote(note);
    setEditTitle(note.title);
    setEditContent(note.content);
    setEditIsPinned(Boolean(note.isPinned));
  };

  // Save changes from Edit Modal
  const handleSaveEditModal = () => {
    if (!activeNote) return;

    const updated = notes.map(n => n.id === activeNote.id ? {
      ...n,
      title: editTitle.trim() || 'Untitled Note',
      content: editContent,
      isPinned: editIsPinned,
      updatedAt: new Date().toISOString(),
    } : n);

    persistNotes(updated);
    setActiveNote(null);
  };

  // Filtered Notes
  const filteredNotes = useMemo(() => {
    if (!searchQuery.trim()) return notes;
    const q = searchQuery.toLowerCase();
    return notes.filter(n => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q));
  }, [notes, searchQuery]);

  const pinnedNotes = filteredNotes.filter(n => n.isPinned);
  const otherNotes = filteredNotes.filter(n => !n.isPinned);

  return (
    <div className="flex flex-col min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Page Header */}
      <PageHeader title="Notes">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Google Keep Sync Badge */}
          {isAuthenticatedGoogle && (
            <div
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium mr-1"
              style={{ borderColor: 'var(--border)', color: 'var(--text-muted)', background: 'var(--surface)' }}
            >
              <CheckCircle2 size={13} className="text-emerald-500" />
              <span>Google Keep Synced</span>
            </div>
          )}

          {/* Launch Google Keep Official Web App */}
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

          {/* Refresh / Sync Button */}
          <button
            onClick={fetchGoogleKeepNotes}
            disabled={loading}
            className="p-2 rounded-lg border hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
            style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
            title="Refresh Notes"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>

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

        {/* Clean "Take a Note..." Creator Bar */}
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
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full font-bold text-sm bg-transparent outline-none placeholder:opacity-50"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setNewIsPinned(!newIsPinned)}
                  className={`p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer ${newIsPinned ? 'text-amber-500' : 'opacity-60'}`}
                  title={newIsPinned ? 'Unpin note' : 'Pin note'}
                >
                  <Pin size={16} className={newIsPinned ? 'fill-current' : ''} />
                </button>
              </div>

              <textarea
                placeholder="Take a note or write a checklist..."
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                rows={4}
                className="w-full text-xs bg-transparent outline-none resize-none placeholder:opacity-50 leading-relaxed"
              />

              <div className="flex items-center justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
                <button
                  type="button"
                  onClick={() => { setIsExpanded(false); setNewTitle(''); setNewContent(''); }}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveNewNote}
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

        {/* Pinned Notes Section */}
        {pinnedNotes.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider opacity-60">
              <Pin size={12} className="fill-current" />
              <span>Pinned ({pinnedNotes.length})</span>
            </div>

            <div className={viewLayout === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5" : "flex flex-col gap-2.5"}>
              {pinnedNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onOpen={() => openEditModal(note)}
                  onTogglePin={(e) => handleTogglePin(note.id, e)}
                  onDelete={(e) => handleDeleteNote(note.id, e)}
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
            <div className={viewLayout === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5" : "flex flex-col gap-2.5"}>
              {otherNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onOpen={() => openEditModal(note)}
                  onTogglePin={(e) => handleTogglePin(note.id, e)}
                  onDelete={(e) => handleDeleteNote(note.id, e)}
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

      {/* Edit / View Modal */}
      {activeNote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => handleSaveEditModal()}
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
                value={editTitle}
                onChange={e => setEditTitle(e.target.value)}
                placeholder="Title"
                className="w-full font-bold text-base bg-transparent outline-none"
              />
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setEditIsPinned(!editIsPinned)}
                  className={`p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer ${editIsPinned ? 'text-amber-500' : 'opacity-60'}`}
                  title={editIsPinned ? 'Unpin note' : 'Pin note'}
                >
                  <Pin size={16} className={editIsPinned ? 'fill-current' : ''} />
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveEditModal()}
                  className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 opacity-60 hover:opacity-100 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <textarea
              value={editContent}
              onChange={e => setEditContent(e.target.value)}
              placeholder="Note text..."
              rows={8}
              className="w-full text-xs bg-transparent outline-none resize-none leading-relaxed"
            />

            <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
              <button
                type="button"
                onClick={(e) => handleDeleteNote(activeNote.id, e)}
                className="p-2 rounded-lg text-red-500 hover:bg-red-500/10 cursor-pointer opacity-80 hover:opacity-100 flex items-center gap-1.5 text-xs font-semibold"
                title="Delete note"
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>

              <button
                type="button"
                onClick={handleSaveEditModal}
                className="px-5 py-2 text-xs font-bold rounded-xl shadow-xs hover:opacity-90 transition-opacity cursor-pointer"
                style={{ background: 'var(--text)', color: 'var(--bg)' }}
              >
                Close & Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Minimalist App Theme Note Card Component
function NoteCard({ note, onOpen, onTogglePin, onDelete }) {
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