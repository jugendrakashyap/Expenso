'use client';

import React from 'react';
import Link from 'next/link';
import {
  Bell,
  Calendar,
  Clock,
  Check,
  Trash2,
  ExternalLink,
  Volume2,
  VolumeX,
  Sparkles,
  AlertCircle
} from 'lucide-react';

export default function NotificationDropdown({
  isOpen,
  onClose,
  notifications,
  unreadCount,
  onMarkAllRead,
  onClearAll,
  permissionStatus,
  onRequestPermission,
}) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40" onClick={onClose} />

      {/* Dropdown Card */}
      <div
        className="absolute right-0 mt-2 w-80 sm:w-96 rounded-3xl border shadow-2xl z-50 overflow-hidden flex flex-col max-h-[480px] animate-in fade-in zoom-in-95 duration-150"
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--text)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-3.5 border-b shrink-0"
          style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2">
            <Bell size={16} />
            <h3 className="font-bold text-xs">Notifications</h3>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-red-500 text-white">
                {unreadCount}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <>
                <button
                  onClick={onMarkAllRead}
                  className="text-[11px] font-medium opacity-70 hover:opacity-100 hover:underline cursor-pointer"
                  title="Mark all as read"
                >
                  Mark read
                </button>
                <span className="opacity-30">•</span>
                <button
                  onClick={onClearAll}
                  className="text-[11px] font-medium opacity-70 hover:opacity-100 hover:text-red-500 cursor-pointer"
                  title="Clear all"
                >
                  Clear
                </button>
              </>
            )}
          </div>
        </div>

        {/* Desktop Permission Banner (if not granted) */}
        {permissionStatus !== 'granted' && (
          <div
            className="p-3 border-b flex items-center justify-between gap-3 text-xs shrink-0"
            style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
          >
            <div className="flex items-center gap-2 opacity-80">
              <AlertCircle size={14} className="text-amber-500 shrink-0" />
              <span className="text-[11px] leading-tight">Enable desktop popups for live event reminders</span>
            </div>
            <button
              onClick={onRequestPermission}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold shadow-xs cursor-pointer shrink-0"
              style={{ background: 'var(--text)', color: 'var(--bg)' }}
            >
              Enable
            </button>
          </div>
        )}

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1.5 divide-y divide-transparent">
          {notifications.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center opacity-60 space-y-2">
              <Calendar size={32} className="opacity-40" />
              <p className="text-xs font-semibold">No notifications</p>
              <p className="text-[11px] opacity-75 max-w-[200px]">
                You will be notified when upcoming calendar events are approaching!
              </p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                className={`p-3 rounded-2xl border transition-all flex items-start gap-3 ${
                  !notif.read
                    ? 'shadow-xs border-neutral-300 dark:border-neutral-700'
                    : 'opacity-70 hover:opacity-100 border-transparent hover:bg-black/5 dark:hover:bg-white/5'
                }`}
                style={{
                  background: !notif.read ? 'var(--surface-muted)' : 'transparent',
                  borderColor: !notif.read ? 'var(--border)' : 'transparent',
                }}
              >
                <div
                  className="p-2 rounded-xl border shrink-0 mt-0.5"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                >
                  <Calendar size={14} />
                </div>

                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className="text-xs font-bold truncate">{notif.title}</h4>
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                    )}
                  </div>

                  <p className="text-[11px] opacity-75 line-clamp-2 leading-relaxed">
                    {notif.body}
                  </p>

                  <div className="flex items-center gap-2 pt-1 text-[10px] opacity-50 font-mono">
                    <Clock size={10} />
                    <span>{notif.timeAgo || new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Links */}
        <div
          className="p-2.5 border-t text-center shrink-0 flex items-center justify-center gap-4"
          style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
        >
          <Link
            href="/dashboard/timetable"
            onClick={onClose}
            className="text-xs font-bold hover:underline opacity-80 hover:opacity-100 flex items-center gap-1"
          >
            <span>Timetable</span>
            <ExternalLink size={11} />
          </Link>
          <span className="opacity-30">•</span>
          <Link
            href="/dashboard/calender"
            onClick={onClose}
            className="text-xs font-bold hover:underline opacity-80 hover:opacity-100 flex items-center gap-1"
          >
            <span>Calendar</span>
            <ExternalLink size={11} />
          </Link>
        </div>
      </div>
    </>
  );
}
