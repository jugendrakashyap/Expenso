'use client';
import { useState, useEffect } from 'react';
import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Image from 'next/image';
import PageHeader from '../../components/PageHeader';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DEFAULT_TIMETABLE = {
  Monday: [
    { startTime: '06:00', endTime: '08:00', task: 'Morning Workout & Breakfast', color: 'bg-green-500' },
    { startTime: '10:00', endTime: '13:00', task: 'College Lectures', color: 'bg-blue-500' },
    { startTime: '13:00', endTime: '14:00', task: 'Lunch Break', color: 'bg-yellow-500' },
    { startTime: '14:00', endTime: '17:30', task: 'DSA / Coding Practice', color: 'bg-purple-500' },
    { startTime: '17:30', endTime: '20:30', task: 'Project Work', color: 'bg-indigo-500' },
    { startTime: '20:30', endTime: '21:30', task: 'Dinner & Review', color: 'bg-red-500' },
  ],
  Tuesday: [
    { startTime: '06:00', endTime: '08:00', task: 'Morning Workout & Breakfast', color: 'bg-green-500' },
    { startTime: '10:00', endTime: '13:00', task: 'Web Development', color: 'bg-blue-500' },
    { startTime: '13:00', endTime: '14:00', task: 'Lunch Break', color: 'bg-yellow-500' },
    { startTime: '14:00', endTime: '17:30', task: 'College Lectures', color: 'bg-purple-500' },
    { startTime: '17:30', endTime: '20:30', task: 'Freelance / Open Source', color: 'bg-indigo-500' },
    { startTime: '20:30', endTime: '21:30', task: 'Dinner & Reading', color: 'bg-red-500' },
  ],
  Wednesday: [
    { startTime: '06:00', endTime: '08:00', task: 'Morning routine', color: 'bg-green-500' },
    { startTime: '10:00', endTime: '13:00', task: 'DSA / Core Subjects', color: 'bg-blue-500' },
    { startTime: '13:00', endTime: '14:00', task: 'Lunch Break', color: 'bg-yellow-500' },
    { startTime: '14:00', endTime: '17:30', task: 'College Lectures', color: 'bg-purple-500' },
    { startTime: '17:30', endTime: '20:30', task: 'Project Work', color: 'bg-indigo-500' },
    { startTime: '20:30', endTime: '21:30', task: 'Dinner & Review', color: 'bg-red-500' },
  ],
  Thursday: [
    { startTime: '06:00', endTime: '08:00', task: 'Morning Workout & Breakfast', color: 'bg-green-500' },
    { startTime: '10:00', endTime: '13:00', task: 'College Lectures', color: 'bg-blue-500' },
    { startTime: '13:00', endTime: '14:00', task: 'Lunch Break', color: 'bg-yellow-500' },
    { startTime: '14:00', endTime: '17:30', task: 'DSA / Coding Practice', color: 'bg-purple-500' },
    { startTime: '17:30', endTime: '20:30', task: 'Web Development', color: 'bg-indigo-500' },
    { startTime: '20:30', endTime: '21:30', task: 'Dinner & Plan Next Day', color: 'bg-red-500' },
  ],
  Friday: [
    { startTime: '06:00', endTime: '08:00', task: 'Morning routine', color: 'bg-green-500' },
    { startTime: '10:00', endTime: '13:00', task: 'College Lectures', color: 'bg-blue-500' },
    { startTime: '13:00', endTime: '14:00', task: 'Lunch Break', color: 'bg-yellow-500' },
    { startTime: '14:00', endTime: '17:30', task: 'Project Work', color: 'bg-purple-500' },
    { startTime: '17:30', endTime: '20:30', task: 'Weekly Revision', color: 'bg-indigo-500' },
    { startTime: '20:30', endTime: '23:00', task: 'Movie Night / Relax', color: 'bg-pink-500' },
  ],
  Saturday: [
    { startTime: '09:00', endTime: '10:00', task: 'Late Breakfast & Prep', color: 'bg-green-500' },
    { startTime: '10:30', endTime: '13:30', task: 'Mock Interviews / Contests', color: 'bg-blue-500' },
    { startTime: '13:30', endTime: '14:30', task: 'Heavy Lunch', color: 'bg-yellow-500' },
    { startTime: '15:00', endTime: '18:00', task: 'Deep Work Session', color: 'bg-purple-500' },
    { startTime: '18:00', endTime: '21:00', task: 'Outing with Friends', color: 'bg-teal-500' },
    { startTime: '21:00', endTime: '22:00', task: 'Dinner', color: 'bg-red-500' },
  ],
  Sunday: [
    { startTime: '09:00', endTime: '11:00', task: 'Rest & Family Time', color: 'bg-green-500' },
    { startTime: '11:00', endTime: '13:30', task: 'Room Cleaning & Chores', color: 'bg-orange-500' },
    { startTime: '13:30', endTime: '14:30', task: 'Sunday Special Lunch', color: 'bg-yellow-500' },
    { startTime: '15:00', endTime: '17:00', task: 'Nap / Reading', color: 'bg-pink-500' },
    { startTime: '17:00', endTime: '20:30', task: 'Prepare for Upcoming Week', color: 'bg-indigo-500' },
    { startTime: '20:30', endTime: '21:30', task: 'Quiet Dinner', color: 'bg-red-500' },
  ]
};

const formatTime12h = (time24) => {
  if (!time24) return '';
  const [h, m] = time24.split(':');
  if (!h || !m) return time24;
  let hh = Number(h);
  const ampm = hh >= 12 ? 'PM' : 'AM';
  hh = hh % 12 || 12;
  return `${hh.toString().padStart(2, '0')}:${m} ${ampm}`;
};

const calcDuration = (start, end) => {
  if (!start || !end) return '';
  const [sH, sM] = start.split(':').map(Number);
  const [eH, eM] = end.split(':').map(Number);
  if (isNaN(sH) || isNaN(eH)) return '';
  let diff = (eH * 60 + eM) - (sH * 60 + sM);
  if (diff < 0) diff += 24 * 60;
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
};

const Dashboard = () => {
  const currentDay = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const initialDay = DAYS.includes(currentDay) ? currentDay : 'Monday';
  const [selectedDay, setSelectedDay] = useState(initialDay);
  
  const [timetable, setTimetable] = useState(DEFAULT_TIMETABLE);
  const [isEditing, setIsEditing] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [activityLogs, setActivityLogs] = useState([]);
  
  const [userName, setUserName] = useState('Loading...');
  const [userEmail, setUserEmail] = useState('');
  const [userAvatar, setUserAvatar] = useState('https://ui-avatars.com/api/?name=User&background=random');
  const { data: session } = useSession();

  const currentYear = new Date().getFullYear();
  const router = useRouter();

  useEffect(() => {
    fetchTimetable();
    fetchLogs();
  }, []);

  useEffect(() => {
    if (session?.user) {
      setUserName(session.user.name || 'User');
      setUserEmail(session.user.email || '');
      setUserAvatar(session.user.avatar || session.user.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(session.user.name || 'User')}&background=random`);
    } else {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const payloadBase64 = token.split('.')[1];
          const payload = JSON.parse(atob(payloadBase64));
          const name = payload.name || 'User';
          if (payload.name) setUserName(name);
          if (payload.email) setUserEmail(payload.email);
          setUserAvatar(`https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`);
        } catch (e) {
          console.error("Token decoding failed", e);
        }
      } else {
        setUserName('Guest');
        setUserAvatar(`https://ui-avatars.com/api/?name=Guest`);
      }
    }
  }, [session]);

  const fetchTimetable = async () => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/timetables?planType=DAILY&year=${currentYear}`);
      if (res.data?.success && res.data.data.length > 0) {
        const dbTable = {};
        res.data.data.forEach(t => {
          if (t.day) dbTable[t.day] = t.slots;
        });
        setTimetable(prev => ({ ...prev, ...dbTable }));
      } else {
        fallbackLocal();
      }
    } catch (e) {
      console.error("Failed to load timetable from API", e);
      fallbackLocal();
    }
  };

  const fallbackLocal = () => {
    const saved = localStorage.getItem('myTimetable');
    if (saved) {
      try { setTimetable(JSON.parse(saved)); } catch (e) {}
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/activity-logs`);
      if (res.data?.success) {
        setActivityLogs(res.data.data);
      }
    } catch (e) {
      console.error("Failed to fetch logs", e);
    }
  };

  const handleSave = async () => {
    try {
      localStorage.setItem('myTimetable', JSON.stringify(timetable));
      setIsEditing(false);

      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/timetable`, {
        planType: "DAILY",
        year: currentYear,
        day: selectedDay,
        slots: timetable[selectedDay]
      });
      
      fetchLogs(); // refresh logs
    } catch (e) {
      console.error("Failed to save to database", e);
    }
  };

  const updateItem = (day, idx, field, value) => {
    const newTable = { ...timetable };
    newTable[day][idx][field] = value;
    setTimetable(newTable);
  };

  const addItem = (day) => {
    const newTable = { ...timetable };
    newTable[day].push({ startTime: '06:00', endTime: '08:00', task: 'New Task', color: 'bg-gray-500' });
    setTimetable(newTable);
  };

  const deleteItem = (day, idx) => {
    const newTable = { ...timetable };
    newTable[day] = newTable[day].filter((_, i) => i !== idx);
    setTimetable(newTable);
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="border-b px-4 md:px-8 py-4 flex items-center" style={{ borderColor: 'var(--border)' }}>
        <div className="flex justify-between items-center w-full">
          <PageHeader title="Dashboard" />
          <div className="flex items-center gap-3">
            <button className="p-2 text-xl rounded-lg transition-colors hover:opacity-70">🔔</button>
            <div className="relative">
              <Image 
                unoptimized
                className="rounded-full border-2 cursor-pointer hover:opacity-80 transition-opacity object-cover" 
                style={{ borderColor: 'var(--border)' }} 
                src={userAvatar} 
                width={40} height={40} alt="profile" 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
              />
              
              {showProfileMenu && (
                <>
                  {/* Invisible overlay to catch clicks outside */}
                  <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)}></div>
                  
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border shadow-xl z-50 overflow-hidden" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                    <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
                      <p className="text-sm font-bold text-gray-800 dark:text-gray-100">{userName}</p>
                      <p className="text-xs text-gray-500 truncate">{userEmail}</p>
                    </div>
                    
                    <div className="py-1">
                      <a href="#" className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                        👤 My Profile
                      </a>
                      <a href="/dashboard/settings" className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                        ⚙️ Settings
                      </a>
                    </div>
                    
                    <div className="py-1 border-t" style={{ borderColor: 'var(--border)' }}>
                      <button 
                        onClick={() => {
                          setShowProfileMenu(false);
                          
                          // If local token storage is used alongside next-auth, clear it just in case
                          if (typeof window !== 'undefined') {
                            localStorage.removeItem('token');
                            localStorage.removeItem('user');
                          }
                          
                          // Properly destroy the NextAuth session and redirect to login
                          signOut({ callbackUrl: '/login' });
                        }}
                        className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        🚪 Logout
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 md:p-8">
        {/* Welcome */}
        <div className="mb-6 p-5 rounded-xl border" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
          <h2 className="text-lg md:text-xl font-semibold mb-1">Welcome back 👋</h2>
          <p className="text-sm md:text-base" style={{ color: 'var(--text-muted)' }}>Here's what's happening with your finances today.</p>
        </div>
        
        {/* Weekly Timetable */}
        <div className="mt-8 pt-6 border-t" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <span className="text-2xl">📅</span> Daily Timetable
            </h2>
            {isEditing ? (
              <button 
                onClick={handleSave}
                className="px-4 py-1.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:opacity-80 transition-opacity"
              >
                Save Changes
              </button>
            ) : (
              <button 
                onClick={() => setIsEditing(true)}
                className="px-4 py-1.5 border rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                style={{ borderColor: 'var(--border)' }}
              >
                Edit Timetable
              </button>
            )}
          </div>
          
          <div className="border rounded-2xl overflow-hidden" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            
            {/* Days Tabs (Scrollable on mobile) */}
            <div className="flex overflow-x-auto hide-scrollbar border-b" style={{ borderColor: 'var(--border)' }}>
              {DAYS.map(day => (
                <button
                  key={day}
                  className={`flex-1 min-w-[100px] px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap ${selectedDay === day ? 'border-b-2 text-blue-600 border-blue-600 bg-blue-50/50 dark:bg-blue-900/10' : 'hover:bg-gray-50/50 dark:hover:bg-gray-800/50 text-gray-500'}`}
                  onClick={() => setSelectedDay(day)}
                >
                  {day} {day === currentDay && '●'}
                </button>
              ))}
            </div>

            {/* Timetable List */}
            <div className="p-4 md:p-6" style={{ background: 'var(--surface)' }}>
              <div className="space-y-4">
                {(timetable[selectedDay] || []).map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4 p-4 rounded-xl border hover:shadow-md transition-shadow relative overflow-hidden group" style={{ borderColor: 'var(--border)' }}>
                    {/* Color indicator strip */}
                    <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${item.color}`}></div>
                    
                    {isEditing ? (
                      <div className="flex flex-1 flex-col md:flex-row gap-3">
                        <div className="flex items-center gap-2">
                          <input 
                            type="time" 
                            value={item.startTime || ''} 
                            onChange={(e) => updateItem(selectedDay, idx, 'startTime', e.target.value)}
                            className="bg-transparent border-b outline-none text-sm md:text-base font-bold focus:border-blue-500 transition-colors"
                            style={{ borderColor: 'var(--border)' }}
                          />
                          <span className="text-gray-400">to</span>
                          <input 
                            type="time" 
                            value={item.endTime || ''} 
                            onChange={(e) => updateItem(selectedDay, idx, 'endTime', e.target.value)}
                            className="bg-transparent border-b outline-none text-sm md:text-base font-bold focus:border-blue-500 transition-colors"
                            style={{ borderColor: 'var(--border)' }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <input 
                            type="text" 
                            value={item.task} 
                            onChange={(e) => updateItem(selectedDay, idx, 'task', e.target.value)}
                            className="font-semibold text-sm md:text-base text-gray-800 dark:text-gray-100 bg-transparent border-b outline-none w-full pb-1 focus:border-blue-500 transition-colors"
                            style={{ borderColor: 'var(--border)' }}
                            placeholder="Task Description"
                          />
                        </div>
                        <button 
                          onClick={() => deleteItem(selectedDay, idx)}
                          className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors flex-shrink-0 self-end md:self-auto"
                          title="Delete slot"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-4 w-full">
                        <div className="min-w-[170px] flex items-center gap-2">
                          <p className="font-bold text-sm md:text-base" style={{ color: 'var(--text)' }}>
                            {item.startTime ? formatTime12h(item.startTime) : item.time} 
                            {item.endTime && <span className="text-gray-400 font-medium"> - {formatTime12h(item.endTime)}</span>}
                          </p>
                          {item.startTime && item.endTime && (
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                              {calcDuration(item.startTime, item.endTime)}
                            </span>
                          )}
                        </div>
                        <div className="flex-1 mt-1 md:mt-0">
                          <h4 className="font-semibold text-base md:text-lg text-gray-800 dark:text-gray-100">{item.task}</h4>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              {isEditing && (
                <button
                  onClick={() => addItem(selectedDay)}
                  className="mt-4 w-full py-3 border-2 border-dashed rounded-xl flex items-center justify-center gap-2 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-blue-600"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <span className="text-lg">+</span> Add Time Slot
                </button>
              )}
            </div>
            
          </div>
        </div>

        {/* Activity Logs Widget */}
        <div className="mt-8 pt-6 border-t" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2 mb-4">
             <h2 className="text-xl font-bold flex items-center gap-2">
               <span className="text-2xl">⚡</span> Recent Activity
             </h2>
          </div>
          <div className="border rounded-2xl overflow-hidden p-4 md:p-6" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
             {activityLogs.length > 0 ? (
                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                   {activityLogs.map((log) => (
                      <div key={log._id || Math.random()} className="flex gap-4 pb-4 border-b last:border-0 last:pb-0" style={{ borderColor: 'var(--border)' }}>
                        <div className="mt-1.5 w-2.5 h-2.5 rounded-full bg-blue-500 flex-shrink-0 shadow-[0_0_8px_rgba(59,130,246,0.5)]"></div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <p className="font-semibold text-sm text-gray-800 dark:text-gray-100">{log.action}</p>
                            <p className="text-xs font-mono bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded text-gray-500">{log.module}</p>
                          </div>
                          {log.description && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{log.description}</p>}
                          <p className="text-xs text-gray-400 mt-2">{new Date(log.date).toLocaleString()}</p>
                        </div>
                      </div>
                   ))}
                </div>
             ) : (
                <p className="text-center text-gray-500 py-8">Waiting for your first action...</p>
             )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
