'use client';

import { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { isTodayDate, isSameDay } from '../utils/dateUtils';

const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export default function MiniCalendar({ currentDate, onSelectDate }) {
  const cells = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const list = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      list.push({ date: new Date(year, month - 1, prevMonthDays - i), currentMonth: false });
    }
    for (let i = 1; i <= totalDays; i++) {
      list.push({ date: new Date(year, month, i), currentMonth: true });
    }
    const remaining = (7 - (list.length % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      list.push({ date: new Date(year, month + 1, i), currentMonth: false });
    }
    return list;
  }, [currentDate]);

  const handlePrev = () => {
    const d = new Date(currentDate);
    d.setMonth(d.getMonth() - 1);
    onSelectDate(d);
  };

  const handleNext = () => {
    const d = new Date(currentDate);
    d.setMonth(d.getMonth() + 1);
    onSelectDate(d);
  };

  return (
    <div className="p-4 rounded-2xl border shadow-2xs space-y-3" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold" style={{ color: 'var(--text)' }}>
          {currentDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
        </h3>
        <div className="flex items-center gap-1">
          <button
            onClick={handlePrev}
            className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <ChevronLeft size={14} />
          </button>
          <button
            onClick={handleNext}
            className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 text-center text-[10px] font-semibold" style={{ color: 'var(--text-muted)' }}>
        {DAYS.map((d, i) => {
          const isWeekend = i === 0 || i === 6;
          return (
            <div key={i} className={isWeekend ? 'font-bold opacity-90' : 'opacity-60'} style={{ color: isWeekend ? 'var(--text)' : 'var(--text-muted)' }}>
              {d}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-7 text-center text-xs gap-y-1">
        {cells.map((c, i) => {
          const today = isTodayDate(c.date);
          const sel = isSameDay(c.date, currentDate);
          const isWeekend = c.date.getDay() === 0 || c.date.getDay() === 6;

          return (
            <button
              key={i}
              onClick={() => onSelectDate(c.date)}
              className={`w-6 h-6 mx-auto flex items-center justify-center rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                !c.currentMonth ? 'opacity-30' : ''
              } ${
                sel
                  ? 'bg-blue-600 text-white font-bold'
                  : today
                  ? 'border border-blue-600 font-bold'
                  : isWeekend
                  ? 'bg-black/[0.04] dark:bg-white/[0.05] font-semibold'
                  : 'hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              style={!sel ? { color: 'var(--text)' } : {}}
            >
              {c.date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
