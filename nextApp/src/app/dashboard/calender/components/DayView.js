'use client';

import { Video, Clock, MapPin } from 'lucide-react';
import { formatLocalDateKey } from '../utils/dateUtils';

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export default function DayView({ currentDate, events, onSelectEvent, onNewEvent }) {
  const dateStr = formatLocalDateKey(currentDate);

  const dayEvents = events.filter(e => {
    if (!e.start) return false;
    const eventDateStr = formatLocalDateKey(e.start);
    return eventDateStr === dateStr;
  });

  const allDayEvents = dayEvents.filter(e => e.allDay);
  const timedEvents = dayEvents.filter(e => !e.allDay);

  const formatHour = (hour) => {
    if (hour === 0) return '12 AM';
    if (hour === 12) return '12 PM';
    return hour > 12 ? `${hour - 12} PM` : `${hour} AM`;
  };

  const getEventsForHour = (hour) => {
    return timedEvents.filter(e => {
      const eventHour = new Date(e.start).getHours();
      return eventHour === hour;
    });
  };

  return (
    <div
      className="border rounded-2xl overflow-hidden shadow-xs flex flex-col flex-1"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      {/* Day Header */}
      <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
        <div>
          <h2 className="text-lg font-bold" style={{ color: 'var(--text)' }}>
            {currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {dayEvents.length} {dayEvents.length === 1 ? 'event scheduled' : 'events scheduled'}
          </p>
        </div>
      </div>

      {/* All-Day Events Banner */}
      {allDayEvents.length > 0 && (
        <div className="p-3 border-b flex items-center gap-2 flex-wrap" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>All Day:</span>
          {allDayEvents.map(e => (
            <div
              key={e.id}
              onClick={() => onSelectEvent(e)}
              className="px-3 py-1 rounded-lg text-xs font-medium cursor-pointer hover:opacity-80 transition-opacity"
              style={{ background: 'var(--surface-muted)', borderLeft: '3px solid #3b82f6', color: 'var(--text)' }}
            >
              {e.summary}
            </div>
          ))}
        </div>
      )}

      {/* Hourly Timeline */}
      <div className="flex-1 overflow-y-auto divide-y max-h-[70vh]" style={{ borderColor: 'var(--border)' }}>
        {HOURS.map((hour) => {
          const hourEvents = getEventsForHour(hour);
          return (
            <div
              key={hour}
              onClick={() => {
                const d = new Date(currentDate);
                d.setHours(hour, 0, 0, 0);
                onNewEvent(d);
              }}
              className="flex min-h-[64px] transition-colors hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
            >
              {/* Time Label */}
              <div className="w-20 p-3 text-right text-xs font-medium shrink-0 border-r" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
                {formatHour(hour)}
              </div>

              {/* Events in Hour */}
              <div className="flex-1 p-2 space-y-2">
                {hourEvents.map((event) => {
                  const startTime = new Date(event.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  const endTime = new Date(event.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                  return (
                    <div
                      key={event.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEvent(event);
                      }}
                      className="p-3 rounded-xl border shadow-2xs cursor-pointer hover:shadow-xs transition-all flex items-start justify-between gap-4"
                      style={{ background: 'var(--surface)', borderColor: 'var(--border)', borderLeft: '4px solid #3b82f6' }}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm" style={{ color: 'var(--text)' }}>
                            {event.summary}
                          </h4>
                          {event.hangoutLink && (
                            <span className="p-1 rounded bg-emerald-500/10 text-emerald-500" title="Google Meet Video Call">
                              <Video size={12} />
                            </span>
                          )}
                        </div>
                        <p className="text-xs mt-1 font-medium flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
                          <Clock size={12} />
                          <span>{startTime} – {endTime}</span>
                        </p>
                        {event.location && (
                          <p className="text-xs mt-1 flex items-center gap-1.5 opacity-80" style={{ color: 'var(--text-muted)' }}>
                            <MapPin size={12} className="text-rose-500" />
                            <span>{event.location}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
