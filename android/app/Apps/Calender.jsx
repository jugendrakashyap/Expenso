import { View, Text, TouchableOpacity, ScrollView, StatusBar, ActivityIndicator, BackHandler } from 'react-native';
import { useState, useEffect, useMemo, useRef } from 'react';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import useTheme from '../../hooks/useTheme';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

const Calender = () => {
    const { theme, isDark } = useTheme();
    const now = new Date();
    const [year, setYear] = useState(now.getFullYear());
    const [month, setMonth] = useState(now.getMonth());
    const [holidays, setHolidays] = useState({});
    const [loadingHolidays, setLoadingHolidays] = useState(false);
    const [selectedDay, setSelectedDay] = useState(now.getDate());

    const scrollRef = useRef(null);
    const eventPanelY = useRef(0);

    const borderColor = isDark ? '#333' : '#e5e7eb';
    const labelColor = isDark ? '#9ca3af' : '#6b7280';
    const surfaceBg = isDark ? '#272727' : '#f9fafb';

    useEffect(() => {
        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
            router.replace('/(tabs)/Dashboard');
            return true;
        });
        return () => backHandler.remove();
    }, []);

    useEffect(() => {
        setLoadingHolidays(true);
        axios.get(`https://jayantur13.github.io/calendar-bharat/calendar/${year}.json`)
            .then(res => setHolidays(res.data[year] || {}))
            .catch(() => setHolidays({}))
            .finally(() => setLoadingHolidays(false));
    }, [year]);

    const calendarCells = useMemo(() => {
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const cells = Array(firstDay).fill(null);
        for (let d = 1; d <= daysInMonth; d++) cells.push(d);
        while (cells.length % 7 !== 0) cells.push(null);
        return cells;
    }, [year, month]);

    const monthHolidays = useMemo(() => {
        const monthKey = `${MONTHS[month]} ${year}`;
        const result = {};
        Object.entries(holidays).forEach(([key, val]) => {
            if (key.includes(monthKey)) {
                const match = key.match(/\b(\d{1,2}),/);
                if (match) result[Number(match[1])] = val;
            }
        });
        return result;
    }, [holidays, month, year]);

    const selectedHoliday = monthHolidays[selectedDay];

    const handleDayPress = (day) => {
        if (!day) return;
        setSelectedDay(day);
        setTimeout(() => {
            scrollRef.current?.scrollTo({ y: eventPanelY.current, animated: true });
        }, 50);
    };

    const prevMonth = () => {
        if (month === 0) { setMonth(11); setYear(y => y - 1); }
        else setMonth(m => m - 1);
        setSelectedDay(null);
    };

    const nextMonth = () => {
        if (month === 11) { setMonth(0); setYear(y => y + 1); }
        else setMonth(m => m + 1);
        setSelectedDay(null);
    };

    const isToday = (day) =>
        day === now.getDate() && month === now.getMonth() && year === now.getFullYear();

    const rows = [];
    for (let i = 0; i < calendarCells.length; i += 7) {
        rows.push(calendarCells.slice(i, i + 7));
    }

    return (
        <ScrollView
            ref={scrollRef}
            className="flex-1"
            style={{ backgroundColor: theme.bg }}
            contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        >
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

            {/* Month navigator */}
            <View className="flex-row items-center justify-between mb-5">
                <TouchableOpacity
                    onPress={prevMonth}
                    className="w-9 h-9 rounded-full items-center justify-center border"
                    style={{ backgroundColor: surfaceBg, borderColor }}
                >
                    <Ionicons name="chevron-back" size={18} color={theme.text} />
                </TouchableOpacity>
                <View className="items-center">
                    <Text className="text-lg font-bold" style={{ color: theme.text }}>{MONTHS[month]}</Text>
                    <Text className="text-xs" style={{ color: labelColor }}>{year}</Text>
                </View>
                <TouchableOpacity
                    onPress={nextMonth}
                    className="w-9 h-9 rounded-full items-center justify-center border"
                    style={{ backgroundColor: surfaceBg, borderColor }}
                >
                    <Ionicons name="chevron-forward" size={18} color={theme.text} />
                </TouchableOpacity>
            </View>

            {/* Calendar grid */}
            <View className="border rounded-2xl overflow-hidden" style={{ borderColor }}>
                <View className="flex-row" style={{ backgroundColor: surfaceBg }}>
                    {DAYS.map((d, i) => (
                        <View key={d} className="flex-1 items-center py-2.5">
                            <Text className={`text-xs font-semibold ${i === 0 || i === 6 ? 'text-red-500' : ''}`} style={i !== 0 && i !== 6 ? { color: labelColor } : undefined}>{d}</Text>
                        </View>
                    ))}
                </View>
                {rows.map((row, ri) => (
                    <View key={ri} className="flex-row border-t" style={{ borderColor }}>
                        {row.map((day, ci) => {
                            const today = isToday(day);
                            const isSelected = day === selectedDay;
                            const isHoliday = day && monthHolidays[day];
                            const isWeekend = ci === 0 || ci === 6;
                            return (
                                <TouchableOpacity
                                    key={ci}
                                    onPress={() => handleDayPress(day)}
                                    className="flex-1 items-center justify-center py-2.5"
                                    style={{
                                        backgroundColor: isSelected && !today ? (isDark ? '#1e3a5f' : '#dbeafe') : 'transparent',
                                    }}
                                    activeOpacity={day ? 0.6 : 1}
                                >
                                    {day ? (
                                        <View className="items-center">
                                            <View className={`w-8 h-8 rounded-full items-center justify-center ${today ? 'bg-green-600' : ''}`}>
                                                <Text
                                                    className={`text-sm ${today || isSelected ? 'font-bold' : 'font-normal'} ${today ? 'text-white' : isHoliday ? 'text-orange-500' : isWeekend ? 'text-red-500' : ''}`}
                                                    style={!today && !isHoliday && !isWeekend ? { color: theme.text } : undefined}
                                                >
                                                    {day}
                                                </Text>
                                            </View>
                                            {isHoliday ? <View className="w-1 h-1 rounded-full bg-orange-500 mt-0.5" /> : null}
                                        </View>
                                    ) : null}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                ))}
            </View>

            {/* Legend */}
            <View className="flex-row gap-4 mt-3 ml-1">
                {[{ color: '#16a34a', label: 'Today' }, { color: '#f97316', label: 'Holiday' }, { color: '#ef4444', label: 'Weekend' }].map(({ color, label }) => (
                    <View key={label} className="flex-row items-center gap-1.5">
                        <View className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                        <Text className="text-[11px]" style={{ color: labelColor }}>{label}</Text>
                    </View>
                ))}
            </View>

            {/* Selected day event panel */}
            <View onLayout={(e) => { eventPanelY.current = e.nativeEvent.layout.y; }}>
                {selectedDay ? (
                    <View className="mt-5 p-4 rounded-2xl border" style={{ borderColor, backgroundColor: surfaceBg }}>
                        <Text className="font-bold text-sm mb-2.5" style={{ color: theme.text }}>
                            {selectedDay} {MONTHS[month]} {year}
                        </Text>
                        {selectedHoliday ? (
                            <View className="flex-row gap-3 items-start">
                                <View className="w-10 h-10 rounded-xl items-center justify-center" style={{ backgroundColor: isDark ? '#431407' : '#fff7ed' }}>
                                    <Ionicons name="calendar" size={20} color="#f97316" />
                                </View>
                                <View className="flex-1">
                                    <Text className="font-semibold text-sm" style={{ color: theme.text }}>{selectedHoliday.event}</Text>
                                    <Text className="text-orange-500 text-xs mt-0.5">{selectedHoliday.type}</Text>
                                    {selectedHoliday.extras ? (
                                        <Text className="text-[11px] mt-0.5" style={{ color: labelColor }}>{selectedHoliday.extras}</Text>
                                    ) : null}
                                </View>
                            </View>
                        ) : (
                            <View className="flex-row items-center gap-2.5">
                                <Ionicons name="checkmark-circle-outline" size={20} color={labelColor} />
                                <Text className="text-xs" style={{ color: labelColor }}>No events on this day</Text>
                            </View>
                        )}
                    </View>
                ) : null}
            </View>

            {/* All holidays this month */}
            <View className="mt-5">
                <View className="flex-row items-center justify-between mb-2.5">
                    <Text className="font-bold text-sm" style={{ color: theme.text }}>
                        Holidays in {MONTHS[month]}
                    </Text>
                    {loadingHolidays && <ActivityIndicator size="small" color="#f97316" />}
                </View>
                {Object.keys(monthHolidays).length === 0 && !loadingHolidays ? (
                    <Text className="text-xs" style={{ color: labelColor }}>No holidays this month</Text>
                ) : (
                    Object.entries(monthHolidays)
                        .sort(([a], [b]) => Number(a) - Number(b))
                        .map(([day, info]) => (
                            <TouchableOpacity
                                key={day}
                                onPress={() => handleDayPress(Number(day))}
                                className="flex-row items-center gap-3 py-2.5 border-b"
                                style={{ borderColor }}
                            >
                                <View className="w-9 h-9 rounded-xl items-center justify-center" style={{ backgroundColor: isDark ? '#431407' : '#fff7ed' }}>
                                    <Text className="text-orange-500 font-bold text-sm">{day}</Text>
                                </View>
                                <View className="flex-1">
                                    <Text className="text-xs font-medium" style={{ color: theme.text }}>{info.event}</Text>
                                    <Text className="text-[11px] mt-0.5" style={{ color: labelColor }}>{info.type}</Text>
                                </View>
                                <Ionicons name="chevron-forward" size={14} color={labelColor} />
                            </TouchableOpacity>
                        ))
                )}
            </View>
        </ScrollView>
    );
};

export default Calender;
