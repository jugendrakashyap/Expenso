'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { DEFAULT_TIMETABLE, TIMETABLE_STORAGE_KEY } from '@/app/dashboard/timetable/constants';

const NOTIFICATIONS_STORAGE_KEY = 'expenso_notifications';
const NOTIFIED_EVENTS_KEY = 'expenso_notified_event_ids';

// Web Audio API chime generator
export const playNotificationChime = () => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc.frequency.setValueAtTime(880, now + 0.12); // A5

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.6);
  } catch (e) {
    console.warn('Audio chime notice:', e);
  }
};

/**
 * Converts a time string like "09:15 AM" or "01:20 PM" into today's epoch timestamp (ms)
 */
const parseTimeStringToTodayMs = (timeStr) => {
  if (!timeStr) return null;
  const match = timeStr.trim().match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return null;

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const meridiem = match[3]?.toUpperCase();

  if (meridiem === 'PM' && hours < 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;

  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes, 0, 0);
  return target.getTime();
};

export function useNotificationSystem() {
  const { data: session } = useSession();
  const [notifications, setNotifications] = useState([]);
  const [permissionStatus, setPermissionStatus] = useState('default');
  const [activeToast, setActiveToast] = useState(null);
  const checkedRef = useRef(new Set());

  // 1. Load Stored Notifications & Notified IDs
  useEffect(() => {
    try {
      const stored = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
      if (stored) {
        setNotifications(JSON.parse(stored));
      }

      const storedNotified = localStorage.getItem(NOTIFIED_EVENTS_KEY);
      if (storedNotified) {
        checkedRef.current = new Set(JSON.parse(storedNotified));
      }
    } catch (e) {}

    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermissionStatus(Notification.permission);
    }
  }, []);

  // 2. Persist Notifications Helper
  const persistNotifications = (updated) => {
    setNotifications(updated);
    try {
      localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {}
  };

  // 3. Request Native Desktop Permission
  const requestPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const result = await Notification.requestPermission();
        setPermissionStatus(result);
        return result;
      } catch (e) {
        console.error('Notification permission error:', e);
      }
    }
    return 'denied';
  };

  // 4. Trigger Notification for Calendar Events or Timetable Tasks
  const triggerNotification = useCallback((item, minutesUntil, type = 'calendar') => {
    const isTimetable = type === 'timetable';
    let title = '';
    let body = '';

    if (isTimetable) {
      const startTime = item.time?.split('-')[0]?.trim() || item.time;
      title = minutesUntil <= 1
        ? `Task Starting Now: ${item.title}`
        : `Upcoming Task in ${minutesUntil}m: ${item.title}`;
      body = `${startTime}${item.location ? ` • ${item.location}` : ''}${item.notes ? ` (${item.notes})` : ''}`;
    } else {
      const startTimeStr = new Date(item.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      title = `Upcoming Event: ${item.summary || 'Calendar Event'}`;
      body = minutesUntil <= 1
        ? `Starting right now (${startTimeStr})`
        : `Starting in ${minutesUntil} minutes (${startTimeStr})`;
      if (item.location) body += ` • ${item.location}`;
    }

    // Native Desktop Notification
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body,
          icon: '/favicon.ico',
        });
      } catch (e) {}
    }

    // Play Audio Chime
    playNotificationChime();

    // In-App Toast
    setActiveToast({
      id: `toast_${Date.now()}`,
      title,
      body,
      location: item.location,
    });
    setTimeout(() => setActiveToast(null), 8000);

    // Save into Notifications Center History
    const newNotif = {
      id: `notif_${Date.now()}_${item.id || Math.random()}`,
      eventId: item.id,
      title,
      body,
      timestamp: new Date().toISOString(),
      read: false,
    };

    setNotifications(prev => {
      const updated = [newNotif, ...prev.filter(n => n.eventId !== item.id)].slice(0, 40);
      try {
        localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  }, []);

  // 5. Background Scanner for Calendar Events + Today's Timetable Tasks
  useEffect(() => {
    const scanAllSchedules = async () => {
      const now = new Date();
      const nowMs = now.getTime();
      const todayDateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const dayMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const todayId = dayMap[now.getDay()];

      // ----------------------------------------------------
      // A. SCAN TIMETABLE TASKS (College Classes, Labs, Job)
      // ----------------------------------------------------
      try {
        let timetable = DEFAULT_TIMETABLE;
        const stored = localStorage.getItem('expenso_master_timetable_template') || localStorage.getItem(TIMETABLE_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed && typeof parsed === 'object') timetable = parsed;
        }

        const todayTasks = timetable[todayId] || [];

        todayTasks.forEach((task) => {
          if (!task.time || task.completed) return;

          const startTimeStr = task.time.split('-')[0]?.trim();
          const taskStartMs = parseTimeStringToTodayMs(startTimeStr);
          if (!taskStartMs) return;

          const diffMinutes = Math.round((taskStartMs - nowMs) / (1000 * 60));

          // Alert when task is starting in <= 10 minutes or starting now (>= -2 mins)
          if (diffMinutes >= -2 && diffMinutes <= 10) {
            const notifyKey = `timetable_${todayDateStr}_${task.id}_${startTimeStr}`;

            if (!checkedRef.current.has(notifyKey)) {
              checkedRef.current.add(notifyKey);
              try {
                localStorage.setItem(NOTIFIED_EVENTS_KEY, JSON.stringify([...checkedRef.current]));
              } catch (e) {}

              triggerNotification(task, Math.max(0, diffMinutes), 'timetable');
            }
          }
        });
      } catch (e) {
        console.warn('Timetable scan notice:', e);
      }

      // ----------------------------------------------------
      // B. SCAN GOOGLE & LOCAL CALENDAR EVENTS
      // ----------------------------------------------------
      let calendarEvents = [];
      if (session?.accessToken) {
        try {
          const soon = new Date(nowMs + 2 * 60 * 60 * 1000);
          const res = await fetch(`/api/calendar/events?timeMin=${encodeURIComponent(now.toISOString())}&timeMax=${encodeURIComponent(soon.toISOString())}`);
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.events)) {
              calendarEvents = data.events;
            }
          }
        } catch (e) {}
      }

      try {
        const localStored = localStorage.getItem('expenso_calendar_events');
        if (localStored) {
          const parsed = JSON.parse(localStored);
          if (Array.isArray(parsed)) {
            calendarEvents = [...calendarEvents, ...parsed];
          }
        }
      } catch (e) {}

      calendarEvents.forEach((event) => {
        if (!event.start || event.allDay) return;

        const eventStartTime = new Date(event.start).getTime();
        const diffMinutes = Math.round((eventStartTime - nowMs) / (1000 * 60));

        if (diffMinutes >= -2 && diffMinutes <= 15) {
          const notifyKey = `cal_${event.id}_${event.start}`;

          if (!checkedRef.current.has(notifyKey)) {
            checkedRef.current.add(notifyKey);
            try {
              localStorage.setItem(NOTIFIED_EVENTS_KEY, JSON.stringify([...checkedRef.current]));
            } catch (e) {}

            triggerNotification(event, Math.max(0, diffMinutes), 'calendar');
          }
        }
      });
    };

    // Run initial scan + every 25 seconds
    scanAllSchedules();
    const interval = setInterval(scanAllSchedules, 25000);
    return () => clearInterval(interval);
  }, [session?.accessToken, triggerNotification]);

  // Actions
  const markAllAsRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    persistNotifications(updated);
  };

  const clearAll = () => {
    persistNotifications([]);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return {
    notifications,
    unreadCount,
    activeToast,
    dismissToast: () => setActiveToast(null),
    permissionStatus,
    requestPermission,
    markAllAsRead,
    clearAll,
  };
}
