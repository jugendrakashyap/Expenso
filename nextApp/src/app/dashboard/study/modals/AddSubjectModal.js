'use client';

import React, { useState } from 'react';
import { X, BookOpen } from 'lucide-react';

export default function AddSubjectModal({
  isOpen,
  onClose,
  onAddSubject
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Computer Science');
  const [topicsInput, setTopicsInput] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const rawTopics = topicsInput
      .split('\n')
      .map(t => t.trim())
      .filter(Boolean);

    const initialChapters = (rawTopics.length > 0 ? rawTopics : ['Introduction & Overview', 'Core Fundamentals', 'Advanced Topics']).map((title, i) => ({
      id: `c_${Date.now()}_${i}`,
      title,
      completed: false,
      notes: `# ${title}\n- Key concepts\n- Summary`,
    }));

    onAddSubject({
      id: `sub_${Date.now()}`,
      name: name.trim(),
      category: category.trim(),
      icon: 'BookOpen',
      chapters: initialChapters,
      flashcards: [
        { q: `What is the core objective of ${name.trim()}?`, a: `Fundamental concepts and practical implementation of ${name.trim()}.` }
      ],
      codeSnippet: `// Study Sandbox for ${name.trim()}\nconsole.log("Welcome to ${name.trim()}!");`,
    });

    setName('');
    setTopicsInput('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div
        className="w-full max-w-md rounded-3xl border shadow-2xl p-6 space-y-4 relative animate-in fade-in zoom-in duration-150"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-xl opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
        >
          <X size={16} />
        </button>

        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl border" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
            <BookOpen size={20} />
          </div>
          <div>
            <h3 className="text-base font-bold">Add New Course / Subject</h3>
            <p className="text-xs opacity-60">Create a personalized syllabus and study space</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Name */}
          <div>
            <label className="block text-xs font-bold mb-1 opacity-75">Subject / Course Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Machine Learning & AI"
              className="w-full border rounded-xl px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-neutral-400"
              style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
              required
              autoFocus
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-bold mb-1 opacity-75">Category / Field</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Computer Science, Business, Physics"
              className="w-full border rounded-xl px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-neutral-400"
              style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
            />
          </div>

          {/* Initial Topics */}
          <div>
            <label className="block text-xs font-bold mb-1 opacity-75">Initial Topics (One per line)</label>
            <textarea
              value={topicsInput}
              onChange={(e) => setTopicsInput(e.target.value)}
              placeholder="1. Introduction\n2. Supervised Learning\n3. Neural Networks\n4. Model Deployment"
              rows={4}
              className="w-full border rounded-xl p-3 text-xs outline-none focus:ring-1 focus:ring-neutral-400 resize-none leading-relaxed"
              style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold border hover:bg-black/5 dark:hover:bg-white/10"
              style={{ borderColor: 'var(--border)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold shadow-xs cursor-pointer"
              style={{ background: 'var(--text)', color: 'var(--bg)' }}
            >
              Create Course
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
