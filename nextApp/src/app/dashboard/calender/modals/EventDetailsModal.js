'use client';

import { useState } from 'react';
import { X, Calendar, Clock, MapPin, AlignLeft, Trash2, ExternalLink, Video, Loader2 } from 'lucide-react';

export default function EventDetailsModal({ event, onClose, onDelete }) {
  const [deleting, setDeleting] = useState(false);

  if (!event) return null;

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${event.summary}"?`)) return;
    setDeleting(true);
    try {
      await onDelete(event.id);
      onClose();
    } catch (err) {
      alert(err.message || 'Failed to delete event');
    } finally {
      setDeleting(false);
    }
  };

  const formatEventTime = () => {
    if (event.allDay) {
      const dateStr = typeof event.start === 'string' ? event.start.split('T')[0] : '';
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const localD = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        return `${localD.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })} (All Day)`;
      }
      return `${new Date(event.start).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })} (All Day)`;
    }
    const start = new Date(event.start);
    const end = new Date(event.end);
    const dateStr = start.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const startTime = start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const endTime = end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return `${dateStr} · ${startTime} – ${endTime}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-md rounded-2xl border shadow-2xl overflow-hidden flex flex-col transition-all"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-blue-500" />
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Calendar Event
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <h2 className="text-xl font-bold tracking-tight" style={{ color: 'var(--text)' }}>
            {event.summary}
          </h2>

          <div className="space-y-2.5 text-sm">
            {/* Time */}
            <div className="flex items-center gap-3" style={{ color: 'var(--text-muted)' }}>
              <Clock size={16} className="shrink-0 text-blue-500" />
              <span className="font-medium" style={{ color: 'var(--text)' }}>{formatEventTime()}</span>
            </div>

            {/* Google Meet Link */}
            {event.hangoutLink && (
              <div className="flex items-center gap-3">
                <Video size={16} className="shrink-0 text-emerald-500" />
                <a
                  href={event.hangoutLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors inline-flex items-center gap-1.5"
                >
                  <span>Join Google Meet</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            )}

            {/* Location */}
            {event.location && (
              <div className="flex items-start gap-3" style={{ color: 'var(--text-muted)' }}>
                <MapPin size={16} className="shrink-0 mt-0.5 text-rose-500" />
                <span style={{ color: 'var(--text)' }}>{event.location}</span>
              </div>
            )}

            {/* Description */}
            {event.description && (
              <div className="flex items-start gap-3 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
                <AlignLeft size={16} className="shrink-0 mt-0.5 opacity-50" />
                <p className="text-xs leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text-muted)' }}>
                  {event.description}
                </p>
              </div>
            )}

            {/* Attendees */}
            {event.attendees?.length > 0 && (
              <div className="pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
                <p className="text-xs font-semibold uppercase mb-1.5" style={{ color: 'var(--text-muted)' }}>
                  Attendees ({event.attendees.length})
                </p>
                <div className="space-y-1">
                  {event.attendees.map((a, i) => (
                    <div key={i} className="text-xs flex items-center justify-between">
                      <span style={{ color: 'var(--text)' }}>{a.displayName || a.email}</span>
                      <span className="text-[10px] opacity-60 uppercase">{a.responseStatus}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
            {event.htmlLink ? (
              <a
                href={event.htmlLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs flex items-center gap-1 hover:underline opacity-70 hover:opacity-100"
                style={{ color: 'var(--text)' }}
              >
                <span>Open in Google Calendar</span>
                <ExternalLink size={12} />
              </a>
            ) : <div />}

            <div className="flex gap-2">
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-3 py-1.5 text-xs font-medium rounded-lg text-red-500 border border-red-500/20 hover:bg-red-500/10 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {deleting ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                <span>Delete</span>
              </button>
              <button
                onClick={onClose}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg shadow-xs transition-opacity hover:opacity-90 cursor-pointer"
                style={{ background: 'var(--text)', color: 'var(--bg)' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
