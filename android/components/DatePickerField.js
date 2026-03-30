import { useState } from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

export default function DatePickerField({ label, value, onChange, labelColor, theme, isDark, style = {} }) {
    const [open, setOpen] = useState(false);
    const today = new Date();
    const parsed = value ? new Date(value + 'T00:00:00') : today;
    const [viewYear, setViewYear] = useState(parsed.getFullYear());
    const [viewMonth, setViewMonth] = useState(parsed.getMonth());

    const borderColor = isDark ? '#444' : '#d1d5db';
    const surfaceBg = isDark ? '#2a2a2a' : '#ffffff';
    const mutedBg = isDark ? '#333' : '#f3f4f6';
    const selectedBg = '#3b82f6';

    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const prevMonth = () => {
        if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
        else setViewMonth(m => m - 1);
    };
    const nextMonth = () => {
        if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
        else setViewMonth(m => m + 1);
    };

    const select = (day) => {
        const formatted = [viewYear, String(viewMonth + 1).padStart(2, '0'), String(day).padStart(2, '0')].join('-');
        onChange(formatted);
        setOpen(false);
    };

    const isSelected = (day) => {
        if (!value) return false;
        const [y, m, d] = value.split('-').map(Number);
        return y === viewYear && m - 1 === viewMonth && d === day;
    };

    const isToday = (day) => {
        return today.getFullYear() === viewYear && today.getMonth() === viewMonth && today.getDate() === day;
    };

    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);

    return (
        <View style={style}>
            {label && <Text style={{ color: labelColor }} className='text-xs mb-1'>{label}</Text>}
            <TouchableOpacity
                className='border rounded-lg px-3 py-2 flex-row justify-between items-center'
                style={{ borderColor, backgroundColor: theme.bg }}
                onPress={() => setOpen(true)}
            >
                <Text style={{ color: value ? theme.text : labelColor }} className='text-sm'>
                    {value || 'YYYY-MM-DD'}
                </Text>
                <Ionicons name='calendar-outline' size={15} color={labelColor} />
            </TouchableOpacity>

            <Modal transparent animationType='fade' visible={open} onRequestClose={() => setOpen(false)}>
                <TouchableOpacity className='flex-1 justify-center items-center bg-black/60' activeOpacity={1} onPress={() => setOpen(false)}>
                    <TouchableOpacity activeOpacity={1} onPress={e => e.stopPropagation()}>
                        <View className='rounded-2xl p-4 mx-4' style={{ backgroundColor: surfaceBg, width: 300 }}>
                            {/* Month/Year header */}
                            <View className='flex-row justify-between items-center mb-3'>
                                <TouchableOpacity onPress={prevMonth} className='p-1'>
                                    <Ionicons name='chevron-back' size={20} color={theme.text} />
                                </TouchableOpacity>
                                <Text style={{ color: theme.text }} className='font-semibold text-base'>
                                    {MONTHS[viewMonth]} {viewYear}
                                </Text>
                                <TouchableOpacity onPress={nextMonth} className='p-1'>
                                    <Ionicons name='chevron-forward' size={20} color={theme.text} />
                                </TouchableOpacity>
                            </View>

                            {/* Day headers */}
                            <View className='flex-row mb-1'>
                                {DAYS.map(d => (
                                    <Text key={d} style={{ color: labelColor, width: 38, textAlign: 'center' }} className='text-xs font-medium'>{d}</Text>
                                ))}
                            </View>

                            {/* Calendar grid */}
                            <View className='flex-row flex-wrap'>
                                {cells.map((day, i) => (
                                    <View key={i} style={{ width: 38, height: 36, alignItems: 'center', justifyContent: 'center' }}>
                                        {day ? (
                                            <TouchableOpacity
                                                onPress={() => select(day)}
                                                style={{
                                                    width: 32, height: 32,
                                                    borderRadius: 16,
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    backgroundColor: isSelected(day) ? selectedBg : isToday(day) ? mutedBg : 'transparent',
                                                }}
                                            >
                                                <Text style={{
                                                    color: isSelected(day) ? '#fff' : isToday(day) ? '#3b82f6' : theme.text,
                                                    fontSize: 13,
                                                    fontWeight: isToday(day) ? '600' : '400',
                                                }}>
                                                    {day}
                                                </Text>
                                            </TouchableOpacity>
                                        ) : null}
                                    </View>
                                ))}
                            </View>

                            {/* Today shortcut */}
                            <TouchableOpacity
                                className='mt-3 py-1.5 rounded-lg items-center'
                                style={{ backgroundColor: mutedBg }}
                                onPress={() => {
                                    const d = today;
                                    select(d.getDate());
                                    setViewYear(d.getFullYear());
                                    setViewMonth(d.getMonth());
                                }}
                            >
                                <Text style={{ color: '#3b82f6' }} className='text-sm font-medium'>Today</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>
        </View>
    );
}
