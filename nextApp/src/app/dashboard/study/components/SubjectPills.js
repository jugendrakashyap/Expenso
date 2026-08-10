'use client';

import React from 'react';
import { BookOpen, Plus } from 'lucide-react';

export default function SubjectPills({
  subjects,
  selectedSubject,
  onSelectSubject,
  onOpenAddModal
}) {
  return (
    <div
      className="flex items-center gap-2 px-4 sm:px-6 md:px-8 py-2.5 border-b overflow-x-auto select-none no-scrollbar shrink-0"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      {subjects.map((sub) => {
        const isSelected = selectedSubject?.id === sub.id;
        const total = sub.chapters?.length || 0;
        const done = sub.chapters?.filter(c => c.completed).length || 0;
        const percent = total > 0 ? Math.round((done / total) * 100) : 0;

        return (
          <button
            key={sub.id}
            onClick={() => onSelectSubject(sub)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border shrink-0 ${
              isSelected
                ? 'shadow-2xs font-bold'
                : 'opacity-70 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/5'
            }`}
            style={{
              background: isSelected ? 'var(--surface-muted)' : 'transparent',
              borderColor: isSelected ? 'var(--border)' : 'transparent',
              color: 'var(--text)',
            }}
          >
            <span className="truncate max-w-[180px]">{sub.name}</span>

            {/* Progress Badge */}
            <span
              className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md"
              style={{
                background: 'var(--surface)',
                color: 'var(--text-muted)',
                border: '1px solid var(--border)'
              }}
            >
              {percent}%
            </span>
          </button>
        );
      })}

      <button
        onClick={onOpenAddModal}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold opacity-60 hover:opacity-100 border border-dashed hover:border-solid transition-all cursor-pointer shrink-0"
        style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
      >
        <Plus size={12} />
        <span>Add Subject</span>
      </button>
    </div>
  );
}
