'use client';

import { useMemo } from 'react';
import { Video } from 'lucide-react';
import { formatLocalDateKey, isTodayDate } from '../utils/dateUtils';

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function MonthView({ currentDate, events, onSelectDate, onSelectEvent, onNewEvent }) {
  const calendarCells = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
    const totalDaysInPrevMonth = new Date(year, month, 0).getDate();

    const cells = [];

    // Previous month padding
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = new Date(year, month - 1, totalDaysInPrevMonth - i);
      cells.push({ date: d, isCurrentMonth: false });
    }

    // Current month days
    for (let i = 1; i <= totalDaysInMonth; i++) {
      const d = new Date(year, month, i);
      cells.push({ date: d, isCurrentMonth: true });
    }

    // Next month padding to reach a multiple of 7
    const remainingCells = (7 - (cells.length % 7)) % 7;
    for (let i = 1; i <= remainingCells; i++) {
      const d = new Date(year, month + 1, i);
      cells.push({ date: d, isCurrentMonth: false });
    }

    return cells;
  }, [currentDate]);

  const getEventsForDate = (date) => {
    const cellDateKey = formatLocalDateKey(date);
    return events.filter(e => {
      if (!e.start) return false;
      const eventDateKey = formatLocalDateKey(e.start);
      return eventDateKey === cellDateKey;
    });
  };

  return (
    <div
      className="border rounded-2xl overflow-hidden shadow-xs flex flex-col flex-1"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      {/* Day header */}
      <div className="grid grid-cols-7 border-b text-center text-xs font-semibold py-2.5" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
        {DAYS_OF_WEEK.map((day, idx) => {
          const isWeekend = idx === 0 || idx === 6;
          return (
            <div
              key={day}
              className={`uppercase tracking-wider ${isWeekend ? 'opacity-90 font-bold' : 'opacity-60'}`}
              style={{ color: isWeekend ? 'var(--text)' : 'var(--text-muted)' }}
            >
              {day}
            </div>
          );
        })}
      </div>

      {/* Grid cells */}
      <div className="grid grid-cols-7 grid-rows-5 md:grid-rows-6 flex-1 divide-x divide-y" style={{ borderColor: 'var(--border)' }}>
        {calendarCells.map((cell, index) => {
          const today = isTodayDate(cell.date);
          const isWeekend = cell.date.getDay() === 0 || cell.date.getDay() === 6;
          const cellEvents = getEventsForDate(cell.date);

          return (
            <div
              key={index}
              onClick={() => onNewEvent(cell.date)}
              className={`min-h-[90px] sm:min-h-[110px] p-1.5 sm:p-2 flex flex-col justify-between transition-colors cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 ${
                !cell.isCurrentMonth ? 'opacity-35' : ''
              } ${isWeekend ? 'bg-black/[0.02] dark:bg-white/[0.025]' : ''}`}
              style={{ borderColor: 'var(--border)' }}
            >
              {/* Date Number Header */}
              <div className="flex items-center justify-between">
                <span
                  className={`w-6 h-6 flex items-center justify-center text-xs font-semibold rounded-full transition-all ${
                    today
                      ? 'bg-blue-600 text-white font-bold shadow-xs'
                      : isWeekend
                      ? 'opacity-85 font-bold'
                      : ''
                  }`}
                  style={!today ? { color: 'var(--text)' } : {}}
                >
                  {cell.date.getDate()}
                </span>
                {cellEvents.length > 0 && (
                  <span className="text-[10px] font-medium opacity-60" style={{ color: 'var(--text-muted)' }}>
                    {cellEvents.length} {cellEvents.length === 1 ? 'event' : 'events'}
                  </span>
                )}
              </div>

              {/* Event Pills List */}
              <div className="space-y-1 my-1 flex-1 overflow-hidden">
                {cellEvents.slice(0, 3).map((event) => (
                  <div
                    key={event.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectEvent(event);
                    }}
                    className="px-2 py-1 rounded text-[11px] font-medium truncate flex items-center gap-1.5 transition-opacity hover:opacity-80 cursor-pointer"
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
                {cellEvents.length > 3 && (
                  <div className="text-[10px] font-semibold pl-1" style={{ color: 'var(--text-muted)' }}>
                    +{cellEvents.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
