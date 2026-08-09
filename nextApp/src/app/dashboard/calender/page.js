'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession, signIn } from 'next-auth/react';
import { Calendar, Plus, ExternalLink, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';

// Modular Calendar Components
import CalendarHeader from './components/CalendarHeader';
import MonthView from './components/MonthView';
import WeekView from './components/WeekView';
import DayView from './components/DayView';
import AgendaView from './components/AgendaView';
import MiniCalendar from './components/MiniCalendar';

// Modals
import EventModal from './modals/EventModal';
import EventDetailsModal from './modals/EventDetailsModal';

const LOCAL_STORAGE_KEY = 'expenso_calendar_events';

export default function CalendarPage() {
  const { data: session, status } = useSession();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('month'); // 'month' | 'week' | 'day' | 'agenda'
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reauthNeeded, setReauthNeeded] = useState(false);

  // Modals state
  const [isNewEventOpen, setIsNewEventOpen] = useState(false);
  const [selectedDateForNewEvent, setSelectedDateForNewEvent] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const isAuthenticatedGoogle = Boolean(session?.accessToken);

  // Fetch events from Google Calendar API or localStorage fallback
  const fetchEvents = useCallback(async () => {
    if (!session?.accessToken) {
      // Load from local storage fallback
      try {
        const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (stored) {
          setEvents(JSON.parse(stored));
        } else {
          // Initial sample event
          const sample = [
            {
              id: 'local_1',
              summary: 'Welcome to Expenso Calendar',
              description: 'Connect your Google account to automatically sync all your Google Calendar events here.',
              location: 'Expenso App',
              start: new Date(new Date().setHours(10, 0, 0, 0)).toISOString(),
              end: new Date(new Date().setHours(11, 0, 0, 0)).toISOString(),
              allDay: false,
            }
          ];
          setEvents(sample);
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(sample));
        }
      } catch (e) {
        console.error('LocalStorage error:', e);
      }
      return;
    }

    setLoading(true);
    setError('');
    setReauthNeeded(false);

    try {
      // Calculate date range for current view
      const startRange = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1).toISOString();
      const endRange = new Date(currentDate.getFullYear(), currentDate.getMonth() + 2, 0).toISOString();

      const res = await fetch(`/api/calendar/events?timeMin=${encodeURIComponent(startRange)}&timeMax=${encodeURIComponent(endRange)}`);
      const data = await res.json();

      if (data.error === 'REAUTH_REQUIRED') {
        setReauthNeeded(true);
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch calendar events');
      }

      setEvents(data.events || []);
    } catch (err) {
      console.error('Fetch calendar error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken, currentDate]);

  useEffect(() => {
    if (status !== 'loading') {
      fetchEvents();
    }
  }, [status, fetchEvents]);

  // Create Event Handler
  const handleCreateEvent = async (eventData) => {
    if (session?.accessToken) {
      const res = await fetch('/api/calendar/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save to Google Calendar');
      setEvents(prev => [...prev, data]);
    } else {
      // Save locally
      const newLocalEvent = {
        id: `local_${Date.now()}`,
        ...eventData,
      };
      const updated = [...events, newLocalEvent];
      setEvents(updated);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    }
  };

  // Delete Event Handler
  const handleDeleteEvent = async (eventId) => {
    if (session?.accessToken && !eventId.startsWith('local_')) {
      const res = await fetch(`/api/calendar/events?eventId=${encodeURIComponent(eventId)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete from Google Calendar');
    }
    const updated = events.filter(e => e.id !== eventId);
    setEvents(updated);
    if (!session?.accessToken || eventId.startsWith('local_')) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    }
  };

  // Date Navigators
  const handlePrev = () => {
    const d = new Date(currentDate);
    if (viewMode === 'month') d.setMonth(d.getMonth() - 1);
    else if (viewMode === 'week') d.setDate(d.getDate() - 7);
    else d.setDate(d.getDate() - 1);
    setCurrentDate(d);
  };

  const handleNext = () => {
    const d = new Date(currentDate);
    if (viewMode === 'month') d.setMonth(d.getMonth() + 1);
    else if (viewMode === 'week') d.setDate(d.getDate() + 7);
    else d.setDate(d.getDate() + 1);
    setCurrentDate(d);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const openNewEventModal = (date = new Date()) => {
    setSelectedDateForNewEvent(date);
    setIsNewEventOpen(true);
  };

  return (
    <div className="flex flex-col min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Top Header */}
      <CalendarHeader
        currentDate={currentDate}
        onPrev={handlePrev}
        onNext={handleNext}
        onToday={handleToday}
        viewMode={viewMode}
        setViewMode={setViewMode}
        onNewEvent={() => openNewEventModal(currentDate)}
        onRefresh={fetchEvents}
        loading={loading}
        isAuthenticatedGoogle={isAuthenticatedGoogle}
      />

      <div className="px-3 lg:px-6 py-4 flex-1 flex flex-col space-y-4">
        {/* Google Calendar Connect Banner (if not logged in with Google) */}
        {!isAuthenticatedGoogle && (
          <div
            className="p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <Sparkles size={20} />
              </div>
              <div>
                <h3 className="font-bold text-sm" style={{ color: 'var(--text)' }}>
                  Sync with Google Calendar
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  Sign in with Google to view, create, and manage your live Google Calendar events directly in Expenso.
                </p>
              </div>
            </div>
            <button
              onClick={() => signIn('google')}
              className="px-4 py-2 text-xs font-bold rounded-lg shadow-xs transition-all hover:opacity-90 flex items-center gap-2 cursor-pointer shrink-0"
              style={{ background: 'var(--text)', color: 'var(--bg)' }}
            >
              <span>Connect Google</span>
              <ExternalLink size={12} />
            </button>
          </div>
        )}

        {/* Re-auth Warning if token expired */}
        {reauthNeeded && (
          <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 flex items-center justify-between gap-3 text-xs text-amber-600 dark:text-amber-400 font-medium">
            <div className="flex items-center gap-2">
              <AlertCircle size={16} />
              <span>Google Calendar session expired. Please re-authenticate to continue syncing.</span>
            </div>
            <button
              onClick={() => signIn('google')}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-white hover:opacity-90 cursor-pointer"
            >
              Re-authenticate
            </button>
          </div>
        )}

        {/* Main Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 flex-1 items-start">
          {/* Sidebar (Mini Calendar & Quick Stats) */}
          <div className="space-y-4 lg:sticky lg:top-4">
            <MiniCalendar currentDate={currentDate} onSelectDate={(d) => { setCurrentDate(d); }} />

            {/* Quick Stats Box */}
            <div className="p-4 rounded-2xl border shadow-2xs space-y-3" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
              <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Calendar Overview
              </h4>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b" style={{ borderColor: 'var(--border)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Total Events</span>
                  <span className="font-semibold" style={{ color: 'var(--text)' }}>{events.length}</span>
                </div>
                <div className="flex justify-between py-1 border-b" style={{ borderColor: 'var(--border)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Active View</span>
                  <span className="font-semibold uppercase" style={{ color: 'var(--text)' }}>{viewMode}</span>
                </div>
                <div className="flex justify-between py-1 text-xs">
                  <span style={{ color: 'var(--text-muted)' }}>Account</span>
                  <span className="font-semibold truncate max-w-[140px]" style={{ color: 'var(--text)' }}>
                    {session?.user?.email || 'Local Storage'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Active Calendar View (3 Columns) */}
          <div className="lg:col-span-3 flex flex-col flex-1">
            {viewMode === 'month' && (
              <MonthView
                currentDate={currentDate}
                events={events}
                onSelectDate={(d) => setCurrentDate(d)}
                onSelectEvent={(e) => setSelectedEvent(e)}
                onNewEvent={(d) => openNewEventModal(d)}
              />
            )}
            {viewMode === 'week' && (
              <WeekView
                currentDate={currentDate}
                events={events}
                onSelectEvent={(e) => setSelectedEvent(e)}
                onNewEvent={(d) => openNewEventModal(d)}
              />
            )}
            {viewMode === 'day' && (
              <DayView
                currentDate={currentDate}
                events={events}
                onSelectEvent={(e) => setSelectedEvent(e)}
                onNewEvent={(d) => openNewEventModal(d)}
              />
            )}
            {viewMode === 'agenda' && (
              <AgendaView
                events={events}
                onSelectEvent={(e) => setSelectedEvent(e)}
                onNewEvent={(d) => openNewEventModal(d)}
              />
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <EventModal
        isOpen={isNewEventOpen}
        onClose={() => setIsNewEventOpen(false)}
        onSave={handleCreateEvent}
        initialDate={selectedDateForNewEvent}
      />

      <EventDetailsModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onDelete={handleDeleteEvent}
      />
    </div>
  );
}