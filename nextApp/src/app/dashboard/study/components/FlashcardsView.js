'use client';

import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  CheckCircle2,
  Plus,
  Sparkles
} from 'lucide-react';

export default function FlashcardsView({
  subject,
  onAddFlashcard
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredCards, setMasteredCards] = useState(new Set());
  const [showAddForm, setShowAddForm] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');

  const flashcards = subject?.flashcards || [];
  const currentCard = flashcards[currentIndex];

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % flashcards.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length);
  };

  const handleToggleMastered = (idx) => {
    setMasteredCards((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newQuestion.trim() || !newAnswer.trim()) return;
    onAddFlashcard(subject.id, { q: newQuestion.trim(), a: newAnswer.trim() });
    setNewQuestion('');
    setNewAnswer('');
    setShowAddForm(false);
  };

  if (flashcards.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
        <Sparkles size={40} className="opacity-40" />
        <div>
          <h3 className="text-base font-bold">No Flashcards Yet</h3>
          <p className="text-xs opacity-60 mt-1">Create flashcards to test your knowledge through active recall</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 rounded-xl text-xs font-bold shadow-xs cursor-pointer"
          style={{ background: 'var(--text)', color: 'var(--bg)' }}
        >
          Add First Flashcard
        </button>
      </div>
    );
  }

  const isMastered = masteredCards.has(currentIndex);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 max-w-2xl mx-auto w-full space-y-6 select-none">
      {/* Flashcard Header Status */}
      <div className="w-full flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold">Card {currentIndex + 1} of {flashcards.length}</span>
          {isMastered && (
            <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
              <CheckCircle2 size={12} />
              <span>Mastered</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="opacity-60">{masteredCards.size} mastered</span>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-1 text-xs font-semibold hover:underline cursor-pointer"
            style={{ color: 'var(--text)' }}
          >
            <Plus size={13} />
            <span>New Card</span>
          </button>
        </div>
      </div>

      {/* Interactive 3D Flip Card */}
      <div
        onClick={() => setIsFlipped(!isFlipped)}
        className="w-full min-h-[260px] sm:min-h-[320px] rounded-3xl border shadow-lg p-6 sm:p-8 flex flex-col justify-between cursor-pointer transition-all duration-300 transform hover:scale-[1.01]"
        style={{
          background: isFlipped ? 'var(--surface-muted)' : 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--text)',
        }}
      >
        <div className="flex items-center justify-between text-xs opacity-50 uppercase tracking-widest font-bold">
          <span>{isFlipped ? 'Answer' : 'Question'}</span>
          <span className="flex items-center gap-1">
            <RotateCw size={12} />
            <span>Click to flip</span>
          </span>
        </div>

        <div className="my-auto text-center px-4">
          <p className="text-base sm:text-lg font-bold leading-relaxed">
            {isFlipped ? currentCard.a : currentCard.q}
          </p>
        </div>

        <div className="text-center text-[11px] opacity-40">
          {subject?.name}
        </div>
      </div>

      {/* Navigation & Controls */}
      <div className="w-full flex items-center justify-between gap-4">
        <button
          onClick={handlePrev}
          className="p-3 rounded-2xl border hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shadow-2xs"
          style={{ borderColor: 'var(--border)' }}
          title="Previous Card"
        >
          <ChevronLeft size={18} />
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleToggleMastered(currentIndex)}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border text-xs font-bold transition-all cursor-pointer shadow-2xs ${
              isMastered
                ? 'font-bold shadow-xs'
                : 'hover:bg-black/5 dark:hover:bg-white/10'
            }`}
            style={
              isMastered
                ? { background: 'var(--text)', color: 'var(--bg)', borderColor: 'var(--text)' }
                : { borderColor: 'var(--border)', color: 'var(--text)' }
            }
          >
            <CheckCircle2 size={15} />
            <span>{isMastered ? 'Mastered' : 'Mark Mastered'}</span>
          </button>
        </div>

        <button
          onClick={handleNext}
          className="p-3 rounded-2xl border hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shadow-2xs"
          style={{ borderColor: 'var(--border)' }}
          title="Next Card"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Add Flashcard Dialog */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <form
            onSubmit={handleAddSubmit}
            className="w-full max-w-md rounded-2xl border shadow-2xl p-6 space-y-4"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
          >
            <h3 className="text-base font-bold">Add New Flashcard</h3>

            <div>
              <label className="block text-xs font-bold mb-1 opacity-75">Question / Prompt</label>
              <textarea
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="e.g. What is the time complexity of MergeSort?"
                rows={2}
                className="w-full border rounded-xl p-2.5 text-xs outline-none focus:ring-1 focus:ring-neutral-400 resize-none"
                style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1 opacity-75">Answer / Key Takeaway</label>
              <textarea
                value={newAnswer}
                onChange={(e) => setNewAnswer(e.target.value)}
                placeholder="e.g. O(N log N) in all cases (best, average, worst)."
                rows={3}
                className="w-full border rounded-xl p-2.5 text-xs outline-none focus:ring-1 focus:ring-neutral-400 resize-none"
                style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold border hover:bg-black/5 dark:hover:bg-white/10"
                style={{ borderColor: 'var(--border)' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                style={{ background: 'var(--text)', color: 'var(--bg)' }}
              >
                Save Card
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
