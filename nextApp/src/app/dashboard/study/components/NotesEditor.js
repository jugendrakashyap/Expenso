'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Bold,
  Heading2,
  List,
  CheckSquare,
  Code,
  Copy,
  Check,
  FileText
} from 'lucide-react';

export default function NotesEditor({
  chapter,
  onSaveNotes,
}) {
  const [content, setContent] = useState('');
  const [isSaved, setIsSaved] = useState(true);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    setContent(chapter?.notes || '');
    setIsSaved(true);
  }, [chapter?.id]);

  const handleChange = (e) => {
    const val = e.target.value;
    setContent(val);
    setIsSaved(false);
    onSaveNotes(chapter?.id, val);
    setTimeout(() => setIsSaved(true), 600);
  };

  const insertFormat = (prefix, suffix = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = content.substring(start, end);
    const replacement = prefix + (selected || 'text') + suffix;
    const updated = content.substring(0, start) + replacement + content.substring(end);

    setContent(updated);
    onSaveNotes(chapter?.id, updated);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + replacement.length - suffix.length);
    }, 0);
  };

  const handleCopy = async () => {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {}
  };

  if (!chapter) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center opacity-60">
        <FileText size={36} className="mb-2 opacity-40" />
        <p className="text-sm font-semibold">Select a topic from the left to view and take study notes</p>
      </div>
    );
  }

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      {/* Topic Title & Toolbar Header */}
      <div
        className="flex items-center justify-between px-4 py-2.5 border-b gap-3 flex-wrap shrink-0"
        style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <FileText size={15} className="opacity-60 shrink-0" />
          <h3 className="text-xs font-bold truncate">{chapter.title}</h3>
          <span className="text-[10px] opacity-60 font-mono">
            {isSaved ? '• Saved' : '• Editing...'}
          </span>
        </div>

        {/* Formatting Buttons */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => insertFormat('**', '**')}
            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Bold (**text**)"
          >
            <Bold size={13} />
          </button>
          <button
            type="button"
            onClick={() => insertFormat('## ')}
            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Heading 2 (## Title)"
          >
            <Heading2 size={13} />
          </button>
          <button
            type="button"
            onClick={() => insertFormat('- ')}
            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Bullet List (- Item)"
          >
            <List size={13} />
          </button>
          <button
            type="button"
            onClick={() => insertFormat('- [ ] ')}
            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Task item (- [ ] Task)"
          >
            <CheckSquare size={13} />
          </button>
          <button
            type="button"
            onClick={() => insertFormat('`', '`')}
            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Inline code (`code`)"
          >
            <Code size={13} />
          </button>

          <div className="h-4 w-px bg-neutral-300 dark:bg-neutral-700 mx-1" />

          {/* Copy notes button */}
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
            title="Copy notes to clipboard"
          >
            {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Main Textarea Note Body */}
      <div className="flex-1 relative p-4">
        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleChange}
          placeholder="Take comprehensive notes, formulas, explanations, and key takeaways for this topic..."
          className="w-full h-full p-2 outline-none resize-none bg-transparent text-xs sm:text-sm leading-relaxed font-sans"
          style={{ color: 'var(--text)' }}
        />
      </div>

      {/* Footer Info */}
      <div
        className="flex items-center justify-between px-4 py-1.5 border-t text-[11px] opacity-60 select-none shrink-0"
        style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
      >
        <span>Markdown formatting supported</span>
        <span>{wordCount} words • {content.length} characters</span>
      </div>
    </div>
  );
}
