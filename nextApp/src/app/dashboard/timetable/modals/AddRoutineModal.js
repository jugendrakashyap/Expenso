'use client';

import React, { useState, useEffect } from 'react';
import { X, Clock, Calendar, MapPin, Tag } from 'lucide-react';
import { WEEKDAYS, CATEGORIES } from '../constants';

export default function AddRoutineModal({
  isOpen,
  onClose,
  onSaveTask,
  targetDay = 'Mon',
  editingTask = null,
}) {
  const [day, setDay] = useState(targetDay);
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('09:00 AM');
  const [endTime, setEndTime] = useState('10:30 AM');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title || '');
      const parts = (editingTask.time || '09:00 AM - 10:30 AM').split('-');
      setStartTime(parts[0]?.trim() || '09:00 AM');
      setEndTime(parts[1]?.trim() || '10:30 AM');
      setCategory(editingTask.category || CATEGORIES[0]);
      setLocation(editingTask.location || '');
      setNotes(editingTask.notes || '');
      setDay(targetDay);
    } else {
      setTitle('');
      setStartTime('09:00 AM');
      setEndTime('10:30 AM');
      setCategory(CATEGORIES[0]);
      setLocation('');
      setNotes('');
      setDay(targetDay);
    }
  }, [isOpen, editingTask, targetDay]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const taskPayload = {
      id: editingTask?.id || `task_${Date.now()}`,
      title: title.trim(),
      time: `${startTime.trim()} - ${endTime.trim()}`,
      category,
      location: location.trim(),
      notes: notes.trim(),
      completed: editingTask ? editingTask.completed : false,
    };

    onSaveTask(day, taskPayload, Boolean(editingTask));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div
        className="w-full max-w-md rounded-3xl border shadow-2xl p-6 space-y-4 relative animate-in fade-in zoom-in-95 duration-150"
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
          <div className="p-2.5 rounded-2xl border" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
            <Clock size={20} />
          </div>
          <div>
            <h3 className="text-base font-bold">
              {editingTask ? 'Edit Class / Routine' : 'Add Class / Routine'}
            </h3>
            <p className="text-xs opacity-60">Schedule your weekly timetable tasks</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Day Selector */}
          <div>
            <label className="block text-xs font-bold mb-1 opacity-75">Day of Week</label>
            <select
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="w-full border rounded-xl px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-neutral-400 cursor-pointer"
              style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
            >
              {WEEKDAYS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-bold mb-1 opacity-75">Class / Task Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Data Structures & Algorithms, Gym, Deep Work"
              className="w-full border rounded-xl px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-neutral-400"
              style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
              required
              autoFocus
            />
          </div>

          {/* Time Start & End */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1 opacity-75">Start Time</label>
              <input
                type="text"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                placeholder="09:00 AM"
                className="w-full border rounded-xl px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-neutral-400 font-mono"
                style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1 opacity-75">End Time</label>
              <input
                type="text"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                placeholder="10:30 AM"
                className="w-full border rounded-xl px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-neutral-400 font-mono"
                style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
                required
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-bold mb-1 opacity-75">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border rounded-xl px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-neutral-400 cursor-pointer"
              style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Location */}
          <div>
            <label className="block text-xs font-bold mb-1 opacity-75">Location / Room / Link</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Hall A, Lab 3, Zoom, Home Desk"
              className="w-full border rounded-xl px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-neutral-400"
              style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold mb-1 opacity-75">Notes & Agenda</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Key topics, chapters, reminders..."
              rows={2}
              className="w-full border rounded-xl p-2.5 text-xs outline-none focus:ring-1 focus:ring-neutral-400 resize-none"
              style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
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
              {editingTask ? 'Save Changes' : 'Add Class'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
