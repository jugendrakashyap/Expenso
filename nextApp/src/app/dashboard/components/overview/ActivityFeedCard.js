'use client';

import React from 'react';
import { Activity, Clock, FileText, Wallet, BookOpen } from 'lucide-react';

export default function ActivityFeedCard({ logs = [] }) {
  const fallbackLogs = [
    { id: 1, action: 'Added expense ₹450 (Grocery)', module: 'Budget', time: '10 mins ago' },
    { id: 2, action: 'Completed topic "Big-O Analysis"', module: 'Study', time: '1 hour ago' },
    { id: 3, action: 'Updated timetable schedule for Monday', module: 'Timetable', time: '3 hours ago' },
    { id: 4, action: 'Created note "Project Roadmap"', module: 'Notes', time: 'Yesterday' },
  ];

  const displayLogs = logs.length > 0 ? logs : fallbackLogs;

  return (
    <div
      className="p-6 rounded-3xl border shadow-2xs space-y-4"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text)',
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl border" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
            <Activity size={16} />
          </div>
          <div>
            <h3 className="font-bold text-sm">Recent Activity</h3>
            <p className="text-[11px] opacity-60">Live system event log</p>
          </div>
        </div>

        <span
          className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
          style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
        >
          Real-time
        </span>
      </div>

      <div className="space-y-4 pt-1">
        {displayLogs.map((log, idx) => (
          <div key={log.id || idx} className="relative pl-5 group">
            <div
              className="absolute left-0 top-1.5 w-2 h-2 rounded-full"
              style={{ background: 'var(--text)' }}
            />
            {idx < displayLogs.length - 1 && (
              <div
                className="absolute left-[3.5px] top-4 bottom-[-16px] w-px"
                style={{ background: 'var(--border)' }}
              />
            )}

            <div>
              <div className="flex items-center justify-between text-xs mb-0.5">
                <span className="font-semibold">{log.action || log.description}</span>
                <span
                  className="text-[10px] font-mono opacity-60 px-1.5 py-0.2 rounded border"
                  style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
                >
                  {log.module || 'System'}
                </span>
              </div>
              <p className="text-[11px] opacity-50 flex items-center gap-1">
                <Clock size={11} />
                <span>{log.time || (log.createdAt ? new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently')}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
