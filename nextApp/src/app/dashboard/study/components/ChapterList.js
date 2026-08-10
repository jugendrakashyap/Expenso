'use client';

import React, { useState } from 'react';
import {
  CheckSquare,
  Square,
  Search,
  Plus,
  Trash2,
  ChevronRight
} from 'lucide-react';

export default function ChapterList({
  subject,
  selectedChapter,
  onSelectChapter,
  onToggleChapterStatus,
  onAddChapter,
  onDeleteChapter
}) {
  const [search, setSearch] = useState('');
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  if (!subject) return null;

  const chapters = subject.chapters || [];
  const filtered = chapters.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  const total = chapters.length;
  const completedCount = chapters.filter(c => c.completed).length;
  const percent = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newTopicTitle.trim()) return;
    onAddChapter(subject.id, newTopicTitle.trim());
    setNewTopicTitle('');
    setIsAdding(false);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden select-none">
      {/* Header & Overall Progress */}
      <div className="p-4 border-b space-y-3 shrink-0" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">
              {subject.category || 'Course Syllabus'}
            </span>
            <h2 className="text-sm font-bold truncate">{subject.name}</h2>
          </div>
          <span
            className="text-xs font-bold font-mono px-2 py-0.5 rounded-md border shrink-0"
            style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
          >
            {percent}%
          </span>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${percent}%`, background: 'var(--text)' }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--text-muted)' }}>
            <span>{completedCount} of {total} completed</span>
            <span>{total - completedCount} remaining</span>
          </div>
        </div>

        {/* Search Topics */}
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search topics..."
            className="w-full border rounded-xl pl-8 pr-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-neutral-400 transition-all shadow-2xs"
            style={{
              background: 'var(--surface-muted)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
          />
          <Search size={13} className="absolute left-2.5 top-2.5 opacity-40" />
        </div>
      </div>

      {/* Chapters List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {filtered.length === 0 ? (
          <div className="p-6 text-center text-xs opacity-60">
            No topics found
          </div>
        ) : (
          filtered.map((chapter, idx) => {
            const isSelected = selectedChapter?.id === chapter.id;

            return (
              <div
                key={chapter.id}
                onClick={() => onSelectChapter(chapter)}
                className={`group flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition-all cursor-pointer border ${
                  isSelected
                    ? 'shadow-2xs font-bold border-neutral-300 dark:border-neutral-700'
                    : 'border-transparent hover:bg-black/5 dark:hover:bg-white/5 opacity-80 hover:opacity-100'
                }`}
                style={{
                  background: isSelected ? 'var(--surface-muted)' : 'transparent',
                  color: 'var(--text)',
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  {/* Status Toggle Checkbox */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleChapterStatus(subject.id, chapter.id);
                    }}
                    className="shrink-0 p-0.5 rounded transition-transform active:scale-90 cursor-pointer"
                    title={chapter.completed ? "Mark Incomplete" : "Mark Completed"}
                    style={{ color: 'var(--text)' }}
                  >
                    {chapter.completed ? (
                      <CheckSquare size={16} />
                    ) : (
                      <Square size={16} className="opacity-40 hover:opacity-100" />
                    )}
                  </button>

                  <span className={`truncate ${chapter.completed ? 'line-through opacity-40' : ''}`}>
                    {idx + 1}. {chapter.title}
                  </span>
                </div>

                <div className="flex items-center gap-1 shrink-0 ml-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChapter(subject.id, chapter.id);
                    }}
                    className="opacity-0 group-hover:opacity-60 hover:opacity-100 p-1 transition-opacity cursor-pointer"
                    title="Delete topic"
                  >
                    <Trash2 size={12} />
                  </button>
                  <ChevronRight size={14} className="opacity-30" />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add New Topic Row */}
      <div className="p-3 border-t shrink-0" style={{ borderColor: 'var(--border)' }}>
        {isAdding ? (
          <form onSubmit={handleAddSubmit} className="space-y-2">
            <input
              type="text"
              value={newTopicTitle}
              onChange={(e) => setNewTopicTitle(e.target.value)}
              placeholder="Topic title..."
              className="w-full border rounded-xl px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-neutral-400"
              style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
              autoFocus
            />
            <div className="flex justify-end gap-1.5">
              <button
                type="button"
                onClick={() => { setIsAdding(false); setNewTopicTitle(''); }}
                className="px-2.5 py-1 text-[11px] font-semibold opacity-70 hover:opacity-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1 rounded-lg text-[11px] font-bold shadow-xs cursor-pointer"
                style={{ background: 'var(--text)', color: 'var(--bg)' }}
              >
                Add Topic
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border border-dashed hover:border-solid hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer"
            style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
          >
            <Plus size={13} />
            <span>Add New Topic</span>
          </button>
        )}
      </div>
    </div>
  );
}
