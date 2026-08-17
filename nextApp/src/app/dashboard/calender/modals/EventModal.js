'use client';

import { useState, useEffect } from 'react';
import { X, Calendar, Clock, MapPin, AlignLeft, Loader2 } from 'lucide-react';
import { formatLocalDateKey } from '../utils/dateUtils';

export default function EventModal({ isOpen, onClose, onSave, initialDate }) {
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [allDay, setAllDay] = useState(false);

  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('10:00');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Sync date whenever modal opens or initialDate changes
  useEffect(() => {
    if (isOpen) {
      const dateStr = formatLocalDateKey(initialDate || new Date());
      setStartDate(dateStr);
      setEndDate(dateStr);
      setStartTime('09:00');
      setEndTime('10:00');
      setSummary('');
      setDescription('');
      setLocation('');
      setAllDay(false);
      setError('');
    }
  }, [isOpen, initialDate]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!summary.trim()) {
      setError('Please provide an event title');
      return;
    }
    setError('');
    setSaving(true);

    try {
      const startDateTime = allDay ? startDate : `${startDate}T${startTime}:00`;
      const endDateTime = allDay ? endDate : `${endDate}T${endTime}:00`;

      await onSave({
        summary: summary.trim(),
        description: description.trim(),
        location: location.trim(),
        start: startDateTime,
        end: endDateTime,
        allDay,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to create event');
    } finally {
      setSaving(false);
    }
  };

  const inputCls = "w-full text-sm px-3 py-2 rounded-lg border outline-none transition-colors focus:ring-2 focus:ring-neutral-400";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden flex flex-col transition-all"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h2 className="font-bold text-base" style={{ color: 'var(--text)' }}>Create New Event</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 text-xs rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 font-medium">
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold uppercase mb-1.5" style={{ color: 'var(--text-muted)' }}>
              Event Title *
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder="e.g. Project Sync, Doctor Appointment"
              className={inputCls}
              style={{ background: 'var(--input-bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
          </div>

          {/* All-Day Toggle */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="allDayCheck"
              checked={allDay}
              onChange={(e) => setAllDay(e.target.checked)}
              className="rounded cursor-pointer"
            />
            <label htmlFor="allDayCheck" className="text-xs font-medium cursor-pointer" style={{ color: 'var(--text)' }}>
              All day event
            </label>
          </div>

          {/* Start & End Dates/Times */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5" style={{ color: 'var(--text-muted)' }}>
                Start
              </label>
              <div className="space-y-2">
                <input
                  type="date"
                  required
                  className={inputCls}
                  style={{ background: 'var(--input-bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
                {!allDay && (
                  <input
                    type="time"
                    required
                    className={inputCls}
                    style={{ background: 'var(--input-bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                  />
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5" style={{ color: 'var(--text-muted)' }}>
                End
              </label>
              <div className="space-y-2">
                <input
                  type="date"
                  required
                  className={inputCls}
                  style={{ background: 'var(--input-bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
                {!allDay && (
                  <input
                    type="time"
                    required
                    className={inputCls}
                    style={{ background: 'var(--input-bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-xs font-semibold uppercase mb-1.5" style={{ color: 'var(--text-muted)' }}>
              Location
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="e.g. Office, Google Meet, Zoom"
                className={`${inputCls} pl-9`}
                style={{ background: 'var(--input-bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              <MapPin size={15} className="absolute left-3 top-2.5 opacity-50" />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold uppercase mb-1.5" style={{ color: 'var(--text-muted)' }}>
              Description
            </label>
            <textarea
              rows={3}
              placeholder="Add details, agenda, notes..."
              className={inputCls}
              style={{ background: 'var(--input-bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm rounded-lg border hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-semibold rounded-lg transition-all hover:opacity-90 shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              style={{ background: 'var(--text)', color: 'var(--bg)' }}
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Calendar size={14} />}
              <span>{saving ? 'Creating...' : 'Create Event'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
