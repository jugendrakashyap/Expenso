'use client';

import { useMemo } from 'react';
import { Video, Clock } from 'lucide-react';
import { formatLocalDateKey, isTodayDate } from '../utils/dateUtils';

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export default function WeekView({ currentDate, events, onSelectEvent, onNewEvent }) {
  const weekDays = useMemo(() => {
    const current = new Date(currentDate);
    const dayOfWeek = current.getDay();
    const startOfWeek = new Date(current);
    startOfWeek.setDate(current.getDate() - dayOfWeek);

    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      days.push(d);
    }
    return days;
  }, [currentDate]);

  const getEventsForDayAndHour = (date, hour) => {
    const dateStr = formatLocalDateKey(date);
    return events.filter(e => {
      if (!e.start) return false;
      const eventDateStr = formatLocalDateKey(e.start);
      if (eventDateStr !== dateStr) return false;

      if (e.allDay) {
        return hour === 0;
      }

      const eventStart = new Date(e.start);
      return eventStart.getHours() === hour;
    });
  };

  const formatHour = (hour) => {
    if (hour === 0) return '12 AM';
    if (hour === 12) return '12 PM';
    return hour > 12 ? `${hour - 12} PM` : `${hour} AM`;
  };

  return (
    <div
      className="border rounded-2xl overflow-hidden shadow-xs flex flex-col flex-1"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      {/* Week Header */}
      <div className="grid grid-cols-8 border-b text-center py-2.5 text-xs font-semibold" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
        <div className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          Time
        </div>
        {weekDays.map((day, idx) => {
          const today = isTodayDate(day);
          const isWeekend = day.getDay() === 0 || day.getDay() === 6;

          return (
            <div key={idx} className={`flex flex-col items-center ${isWeekend ? 'font-bold' : ''}`}>
              <span
                className="text-[10px] uppercase font-semibold"
                style={{ color: isWeekend ? 'var(--text)' : 'var(--text-muted)' }}
              >
                {day.toLocaleDateString('en-US', { weekday: 'short' })}
              </span>
              <span
                className={`w-6 h-6 flex items-center justify-center text-xs font-bold rounded-full mt-0.5 ${
                  today ? 'bg-blue-600 text-white' : ''
                }`}
                style={!today ? { color: 'var(--text)' } : {}}
              >
                {day.getDate()}
              </span>
            </div>
          );
        })}
      </div>

      {/* Hourly Scroll Area */}
      <div className="flex-1 overflow-y-auto divide-y max-h-[70vh]" style={{ borderColor: 'var(--border)' }}>
        {HOURS.map((hour) => (
          <div key={hour} className="grid grid-cols-8 min-h-[52px] divide-x" style={{ borderColor: 'var(--border)' }}>
            {/* Time label */}
            <div className="p-2 text-right text-[11px] font-medium pr-3" style={{ color: 'var(--text-muted)' }}>
              {formatHour(hour)}
            </div>

            {/* 7 Days Columns */}
            {weekDays.map((day, dayIdx) => {
              const isWeekend = day.getDay() === 0 || day.getDay() === 6;
              const hourEvents = getEventsForDayAndHour(day, hour);

              return (
                <div
                  key={dayIdx}
                  onClick={() => {
                    const d = new Date(day);
                    d.setHours(hour, 0, 0, 0);
                    onNewEvent(d);
                  }}
                  className={`p-1 relative transition-colors hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer ${
                    isWeekend ? 'bg-black/[0.02] dark:bg-white/[0.025]' : ''
                  }`}
                  style={{ borderColor: 'var(--border)' }}
                >
                  {hourEvents.map((event) => (
                    <div
                      key={event.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEvent(event);
                      }}
                      className="px-2 py-1 rounded text-[11px] font-medium truncate flex items-center gap-1.5 shadow-2xs mb-1 transition-opacity hover:opacity-85 cursor-pointer"
                      style={{
                        background: 'var(--surface-muted)',
                        borderLeft: '3px solid #3b82f6',
                        color: 'var(--text)',
                      }}
                    >
                      {event.hangoutLink && <Video size={10} className="shrink-0 text-emerald-500" />}
                      <span className="truncate">{event.summary}</span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
