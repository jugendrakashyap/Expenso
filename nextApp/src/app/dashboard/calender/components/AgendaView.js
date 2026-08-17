'use client';

import { useMemo } from 'react';
import { Calendar, Clock, MapPin, Video, ExternalLink } from 'lucide-react';
import { formatLocalDateKey } from '../utils/dateUtils';

export default function AgendaView({ events, onSelectEvent, onNewEvent }) {
  const groupedEvents = useMemo(() => {
    const sorted = [...events].sort((a, b) => new Date(a.start) - new Date(b.start));
    const groups = {};

    sorted.forEach((event) => {
      if (!event.start) return;
      const rawDateKey = formatLocalDateKey(event.start);
      const parts = rawDateKey.split('-');
      let dateKey = rawDateKey;
      if (parts.length === 3) {
        const localD = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        dateKey = localD.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric'
        });
      }
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(event);
    });

    return groups;
  }, [events]);

  const groupKeys = Object.keys(groupedEvents);

  return (
    <div
      className="border rounded-2xl overflow-hidden shadow-xs flex flex-col flex-1 p-6 space-y-6"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--border)' }}>
        <h2 className="text-base font-bold" style={{ color: 'var(--text)' }}>
          Schedule & Upcoming Events
        </h2>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {events.length} total events
        </span>
      </div>

      {groupKeys.length > 0 ? (
        <div className="space-y-6 overflow-y-auto max-h-[70vh] pr-2">
          {groupKeys.map((dateKey) => (
            <div key={dateKey} className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider sticky top-0 py-1" style={{ color: 'var(--text-muted)', background: 'var(--surface)' }}>
                {dateKey}
              </div>
              <div className="space-y-2">
                {groupedEvents[dateKey].map((event) => {
                  const startTime = event.allDay
                    ? 'All Day'
                    : new Date(event.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  const endTime = event.allDay
                    ? ''
                    : `– ${new Date(event.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

                  return (
                    <div
                      key={event.id}
                      onClick={() => onSelectEvent(event)}
                      className="p-4 rounded-xl border shadow-2xs hover:shadow-xs transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      style={{
                        background: 'var(--surface)',
                        borderColor: 'var(--border)',
                        borderLeft: '4px solid #3b82f6'
                      }}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm" style={{ color: 'var(--text)' }}>
                            {event.summary}
                          </h4>
                          {event.hangoutLink && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                              <Video size={11} />
                              <span>Google Meet</span>
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-4 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                          <span className="flex items-center gap-1">
                            <Clock size={13} />
                            <span>{startTime} {endTime}</span>
                          </span>
                          {event.location && (
                            <span className="flex items-center gap-1 opacity-80">
                              <MapPin size={13} className="text-rose-500" />
                              <span>{event.location}</span>
                            </span>
                          )}
                        </div>

                        {event.description && (
                          <p className="text-xs pt-1 line-clamp-1 opacity-70" style={{ color: 'var(--text-muted)' }}>
                            {event.description}
                          </p>
                        )}
                      </div>

                      {event.htmlLink && (
                        <a
                          href={event.htmlLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-xs flex items-center gap-1 opacity-60 hover:opacity-100 transition-opacity"
                          style={{ color: 'var(--text)' }}
                        >
                          <span>Open</span>
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center space-y-3" style={{ color: 'var(--text-muted)' }}>
          <Calendar size={36} className="mx-auto opacity-30" />
          <p className="text-sm">No upcoming events scheduled</p>
          <button
            onClick={() => onNewEvent(new Date())}
            className="px-4 py-2 text-xs font-semibold rounded-lg shadow-xs hover:opacity-90 cursor-pointer"
            style={{ background: 'var(--text)', color: 'var(--bg)' }}
          >
            Create Event
          </button>
        </div>
      )}
    </div>
  );
}
