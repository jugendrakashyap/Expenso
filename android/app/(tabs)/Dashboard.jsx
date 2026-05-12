import { View, Text, StatusBar, ScrollView, TouchableOpacity, RefreshControl } from 'react-native'
import { router } from 'expo-router';
import Budget from '../../components/Budget';
import TimeCard from '../../components/TimeCard';
import { useEffect, useState, useMemo, useCallback } from 'react';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import useTheme from '../../hooks/useTheme';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const appsData = [
  { name: "Contacts", icon: "person-outline", path: "/Apps/Contact" },
  { name: "Calendar", icon: "calendar-outline", path: "/Apps/Calender" },
  { name: "Notes", icon: "create-outline", path: "/Apps/Note" },
  { name: "Calculator", icon: "calculator-outline", path: "/Apps/Calculator" },
  { name: "Money Split", icon: "cash-outline", path: "/Apps/MoneySplit" },
];

const Dashboard = () => {
  const { theme, isDark } = useTheme();
  const [holidays, setHolidays] = useState({});
  const [refreshing, setRefreshing] = useState(false);

  const borderColor = isDark ? '#333' : '#e5e7eb';
  const labelColor = isDark ? '#9ca3af' : '#6b7280';
  const surfaceBg = isDark ? '#272727' : '#f9fafb';

  const fetchHolidays = useCallback(async () => {
    try {
      const res = await axios.get("https://jayantur13.github.io/calendar-bharat/calendar/2025.json");
      const monthKey = new Date().toLocaleDateString("en-IN", { month: "long" }) + " 2025";
      setHolidays(res.data[2025][monthKey] || {});
    } catch (err) { console.log(err); }
  }, []);

  useEffect(() => { fetchHolidays(); }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchHolidays();
    setRefreshing(false);
  }, [fetchHolidays]);

  // Build full calendar grid for current month
  const calendarDays = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = Array(firstDay).fill(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, []);

  const today = new Date().getDate();
  const monthName = new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  // Keys are like "March 1, 2025, Saturday" — extract day number for calendar highlight
  const holidayDays = useMemo(() => {
    const days = new Set();
    Object.keys(holidays).forEach(key => {
      const match = key.match(/\b(\d{1,2}),/);
      if (match) days.add(Number(match[1]));
    });
    return days;
  }, [holidays]);

  const holidayEntries = Object.entries(holidays);

  return (
    <ScrollView className="px-3 pt-2" style={{ backgroundColor: theme.bg }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <View className="flex gap-4 pb-20">

        <TimeCard />

        {/* Apps Grid */}
        <View style={{ borderColor, borderWidth: 1, borderRadius: 12, padding: 16 }}>
          <Text style={{ color: labelColor }} className="text-xs font-semibold uppercase mb-3">Quick Apps</Text>
          <View className="flex flex-row flex-wrap justify-between gap-y-4">
            {appsData.map((app) => (
              <TouchableOpacity
                key={app.name}
                className="items-center gap-2"
                style={{ width: '22%' }}
                onPress={() => router.push(app.path)}
              >
                <View
                  className="w-14 h-14 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: isDark ? '#2a2a2a' : '#f3f4f6', borderWidth: 1, borderColor }}
                >
                  <Ionicons name={app.icon} size={26} color={isDark ? '#a3a3a3' : '#374151'} />
                </View>
                <Text style={{ color: labelColor }} className="text-xs">{app.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        <Budget />

        {/* Calendar */}
        <View style={{ borderColor, borderWidth: 1, borderRadius: 12, padding: 16 }}>
          <Text style={{ color: theme.text }} className="text-sm font-semibold mb-3">{monthName}</Text>
          {/* Day headers */}
          <View className="flex-row mb-1">
            {DAYS.map(d => (
              <Text key={d} style={{ color: labelColor }} className="flex-1 text-center text-xs font-medium">{d}</Text>
            ))}
          </View>
          {/* Date cells */}
          <View className="flex-row flex-wrap">
            {calendarDays.map((day, i) => {
              const isToday = day === today;
              const isHoliday = day && holidayDays.has(day);
              return (
                <View key={i} style={{ width: '14.28%', alignItems: 'center', marginBottom: 6 }}>
                  {day ? (
                    <View
                      style={{
                        width: 30, height: 30, borderRadius: 15,
                        alignItems: 'center', justifyContent: 'center',
                        backgroundColor: isToday ? '#16a34a' : 'transparent',
                      }}
                    >
                      <Text style={{ color: isToday ? '#fff' : isHoliday ? '#f97316' : theme.text }} className="text-xs font-medium">
                        {day}
                      </Text>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
          {/* Legend */}
          <View className="flex-row gap-4 mt-2">
            <View className="flex-row items-center gap-1">
              <View className="w-2.5 h-2.5 rounded-full bg-green-600" />
              <Text style={{ color: labelColor }} className="text-xs">Today</Text>
            </View>
            <View className="flex-row items-center gap-1">
              <View className="w-2.5 h-2.5 rounded-full bg-orange-500" />
              <Text style={{ color: labelColor }} className="text-xs">Holiday</Text>
            </View>
          </View>
        </View>

        {/* Holidays this month */}
        <View style={{ borderColor, borderWidth: 1, borderRadius: 12, padding: 16 }}>
          <Text style={{ color: theme.text }} className="text-sm font-semibold mb-3">
            Holidays this month
          </Text>
          {holidayEntries.length === 0 ? (
            <Text style={{ color: labelColor }} className="text-xs">No holidays found</Text>
          ) : (
            holidayEntries.map(([dateKey, info]) => {
              const dayMatch = dateKey.match(/\b(\d{1,2}),/);
              const dayNum = dayMatch ? dayMatch[1] : '';
              return (
                <View key={dateKey} className="flex-row items-center gap-3 py-2" style={{ borderBottomWidth: 1, borderColor }}>
                  <View className="w-9 h-9 rounded-xl items-center justify-center" style={{ backgroundColor: isDark ? '#2a2a2a' : '#fff7ed' }}>
                    <Text style={{ color: '#f97316' }} className="text-sm font-bold">{dayNum}</Text>
                  </View>
                  <View className="flex-1">
                    <Text style={{ color: theme.text }} className="text-sm font-medium">{info.event}</Text>
                    <Text style={{ color: labelColor }} className="text-xs">{info.type}</Text>
                  </View>
                </View>
              );
            })
          )}
        </View>

      </View>
    </ScrollView>
  );
};

export default Dashboard;
