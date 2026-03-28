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
            style={{ flex: 1, backgroundColor: theme.bg }}
            contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        >
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

            {/* Month navigator */}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <TouchableOpacity
                    onPress={prevMonth}
                    style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: surfaceBg, borderWidth: 1, borderColor }}
                >
                    <Ionicons name="chevron-back" size={18} color={theme.text} />
                </TouchableOpacity>
                <View style={{ alignItems: 'center' }}>
                    <Text style={{ color: theme.text, fontSize: 18, fontWeight: '700' }}>{MONTHS[month]}</Text>
                    <Text style={{ color: labelColor, fontSize: 13 }}>{year}</Text>
                </View>
                <TouchableOpacity
                    onPress={nextMonth}
                    style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: surfaceBg, borderWidth: 1, borderColor }}
                >
                    <Ionicons name="chevron-forward" size={18} color={theme.text} />
                </TouchableOpacity>
            </View>

            {/* Calendar grid */}
            <View style={{ borderWidth: 1, borderColor, borderRadius: 14, overflow: 'hidden' }}>
                <View style={{ flexDirection: 'row', backgroundColor: surfaceBg }}>
                    {DAYS.map((d, i) => (
                        <View key={d} style={{ flex: 1, alignItems: 'center', paddingVertical: 10 }}>
                            <Text style={{ fontSize: 12, fontWeight: '600', color: i === 0 || i === 6 ? '#ef4444' : labelColor }}>{d}</Text>
                        </View>
                    ))}
                </View>
                {rows.map((row, ri) => (
                    <View key={ri} style={{ flexDirection: 'row', borderTopWidth: 1, borderColor }}>
                        {row.map((day, ci) => {
                            const today = isToday(day);
                            const isSelected = day === selectedDay;
                            const isHoliday = day && monthHolidays[day];
                            const isWeekend = ci === 0 || ci === 6;
                            return (
                                <TouchableOpacity
                                    key={ci}
                                    onPress={() => handleDayPress(day)}
                                    style={{
                                        flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 10,
                                        backgroundColor: isSelected && !today ? (isDark ? '#1e3a5f' : '#dbeafe') : 'transparent',
                                    }}
                                    activeOpacity={day ? 0.6 : 1}
                                >
                                    {day ? (
                                        <View style={{ alignItems: 'center' }}>
                                            <View style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: today ? '#16a34a' : 'transparent' }}>
                                                <Text style={{
                                                    fontSize: 14,
                                                    fontWeight: today || isSelected ? '700' : '400',
                                                    color: today ? '#fff' : isHoliday ? '#f97316' : isWeekend ? '#ef4444' : theme.text,
                                                }}>
                                                    {day}
                                                </Text>
                                            </View>
                                            {isHoliday ? <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: '#f97316', marginTop: 2 }} /> : null}
                                        </View>
                                    ) : null}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                ))}
            </View>

            {/* Legend */}
            <View style={{ flexDirection: 'row', gap: 16, marginTop: 12, marginLeft: 4 }}>
                {[{ color: '#16a34a', label: 'Today' }, { color: '#f97316', label: 'Holiday' }, { color: '#ef4444', label: 'Weekend' }].map(({ color, label }) => (
                    <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
                        <Text style={{ color: labelColor, fontSize: 11 }}>{label}</Text>
                    </View>
                ))}
            </View>

            {/* Selected day event panel */}
            <View onLayout={(e) => { eventPanelY.current = e.nativeEvent.layout.y; }}>
                {selectedDay ? (
                    <View style={{ marginTop: 20, padding: 16, borderRadius: 14, borderWidth: 1, borderColor, backgroundColor: surfaceBg }}>
                        <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15, marginBottom: 10 }}>
                            {selectedDay} {MONTHS[month]} {year}
                        </Text>
                        {selectedHoliday ? (
                            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                                <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: isDark ? '#431407' : '#fff7ed', alignItems: 'center', justifyContent: 'center' }}>
                                    <Ionicons name="calendar" size={20} color="#f97316" />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={{ color: theme.text, fontWeight: '600', fontSize: 14 }}>{selectedHoliday.event}</Text>
                                    <Text style={{ color: '#f97316', fontSize: 12, marginTop: 2 }}>{selectedHoliday.type}</Text>
                                    {selectedHoliday.extras ? (
                                        <Text style={{ color: labelColor, fontSize: 11, marginTop: 3 }}>{selectedHoliday.extras}</Text>
                                    ) : null}
                                </View>
                            </View>
                        ) : (
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                                <Ionicons name="checkmark-circle-outline" size={20} color={labelColor} />
                                <Text style={{ color: labelColor, fontSize: 13 }}>No events on this day</Text>
                            </View>
                        )}
                    </View>
                ) : null}
            </View>

            {/* All holidays this month */}
            <View style={{ marginTop: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                    <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }}>
                        Holidays in {MONTHS[month]}
                    </Text>
                    {loadingHolidays && <ActivityIndicator size="small" color="#f97316" />}
                </View>
                {Object.keys(monthHolidays).length === 0 && !loadingHolidays ? (
                    <Text style={{ color: labelColor, fontSize: 13 }}>No holidays this month</Text>
                ) : (
                    Object.entries(monthHolidays)
                        .sort(([a], [b]) => Number(a) - Number(b))
                        .map(([day, info]) => (
                            <TouchableOpacity
                                key={day}
                                onPress={() => handleDayPress(Number(day))}
                                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderColor }}
                            >
                                <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: isDark ? '#431407' : '#fff7ed', alignItems: 'center', justifyContent: 'center' }}>
                                    <Text style={{ color: '#f97316', fontWeight: '700', fontSize: 14 }}>{day}</Text>
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={{ color: theme.text, fontSize: 13, fontWeight: '500' }}>{info.event}</Text>
                                    <Text style={{ color: labelColor, fontSize: 11, marginTop: 1 }}>{info.type}</Text>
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
