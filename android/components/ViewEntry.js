import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useTheme from '../hooks/useTheme';
import { useMemo, memo } from 'react';

const categoryColor = {
    Petrol: '#ca8a04',
    Ration: '#ea580c',
    'Home Rent': '#9333ea',
    'Home Essentials': '#db2777',
    Grocery: '#0891b2',
    Other: '#dc2626',
};

export default function ViewEntry({ setPopup, entry, visible, setVisible, onEdit, onDelete }) {
    const { theme, isDark } = useTheme();
    const labelColor = isDark ? '#9ca3af' : '#6b7280';
    const borderColor = isDark ? '#333' : '#e5e7eb';
    const chipBg = isDark ? '#2e2e2e' : '#f3f4f6';
    const rowAltBg = isDark ? '#252525' : '#fafafa';

    const formattedDate = useMemo(() => new Date(entry.date).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric'
    }), [entry.date]);

    const totalExpense = useMemo(
        () => entry.expenses.reduce((acc, item) => acc + (Number(item) || 0), 0),
        [entry.expenses]
    );

    const income = Number(entry.amount);
    const savings = income - totalExpense;
    const isBalanced = totalExpense === income;
    const isOver = totalExpense > income;
    const balancePct = income > 0 ? Math.min((totalExpense / income) * 100, 100) : 0;
    const barColor = isBalanced ? '#16a34a' : isOver ? '#dc2626' : '#2563eb';

    const fmtExpDate = (d) => {
        if (!d) return '—';
        const parsed = new Date(d);
        return isNaN(parsed) ? d : parsed.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    };

    const Field = memo(({ label, value }) => (
        <View className='flex-1 gap-1'>
            <Text style={{ color: labelColor }} className='text-xs font-medium uppercase tracking-wide'>{label}</Text>
            <View className='px-3 py-2 rounded-lg' style={{ backgroundColor: chipBg }}>
                <Text style={{ color: theme.text }} className='font-medium'>{value || '—'}</Text>
            </View>
        </View>
    ));

    return (
        <Modal
            transparent
            animationType='slide'
            visible={visible}
            onRequestClose={() => { setPopup(''); setVisible(false); }}
        >
            <View className='flex-1 justify-end bg-black/50'>
                <View className='rounded-t-2xl' style={{ backgroundColor: theme.bg }}>
                    {/* Handle bar */}
                    <View className='items-center pt-3 pb-1'>
                        <View className='w-10 h-1 rounded-full bg-gray-400' />
                    </View>

                    {/* Header */}
                    <View className='flex-row justify-between items-center px-5 py-3 border-b border-gray-400/30'>
                        <View>
                            <Text style={{ color: theme.text }} className="text-lg font-bold">Entry Details</Text>
                            <Text className="text-xs mt-0.5" style={{ color: labelColor }}>{formattedDate}</Text>
                        </View>
                        <View className='flex-row items-center gap-2'>
                            {onEdit && (
                                <TouchableOpacity
                                    className='w-9 h-9 items-center justify-center rounded-full'
                                    style={{ backgroundColor: isDark ? '#1e3a5f' : '#dbeafe' }}
                                    onPress={() => { setVisible(false); onEdit(entry); }}
                                >
                                    <Ionicons name='pencil-outline' size={16} color='#3b82f6' />
                                </TouchableOpacity>
                            )}
                            {onDelete && (
                                <TouchableOpacity
                                    className='w-9 h-9 items-center justify-center rounded-full'
                                    style={{ backgroundColor: isDark ? '#3b1a1a' : '#fee2e2' }}
                                    onPress={() => { setVisible(false); onDelete(entry._id); }}
                                >
                                    <Ionicons name='trash-outline' size={16} color='#dc2626' />
                                </TouchableOpacity>
                            )}
                            <TouchableOpacity
                                className='w-9 h-9 items-center justify-center rounded-full'
                                style={{ backgroundColor: chipBg }}
                                onPress={() => { setPopup(''); setVisible(false); }}
                            >
                                <Ionicons name='close' size={18} color={theme.text} />
                            </TouchableOpacity>
                        </View>
                    </View>


                    {/* Summary strip */}
                    <View className="flex-row border-b" style={{ borderColor }}>
                        {[
                            { label: 'Income', value: `₹${income.toLocaleString('en-IN')}`, color: '#16a34a' },
                            { label: 'Spent', value: `₹${totalExpense.toLocaleString('en-IN')}`, color: isOver ? '#dc2626' : isBalanced ? '#16a34a' : '#f59e0b' },
                            { label: 'Savings', value: `₹${Math.abs(savings).toLocaleString('en-IN')}`, color: savings >= 0 ? '#0ea5e9' : '#dc2626' },
                            { label: 'Source', value: entry.incomeSource, color: theme.text },
                        ].map(({ label, value, color }) => (
                            <View key={label} className="px-4 py-4 flex-1" style={{ borderColor }}>
                                <Text className="text-xs font-medium mb-1" style={{ color: labelColor }}>{label}</Text>
                                <Text className="text-base font-bold" style={{ color }}>{value}</Text>
                            </View>
                        ))}
                    </View>

                    {/* Balance bar */}
                    <View className="px-5 py-3 border-b" style={{ borderColor }}>
                        <View className="flex-row justify-between mb-1.5">
                            <Text style={{ color: labelColor }} className='text-xs'>Expense coverage</Text>
                            <Text className='text-xs font-semibold' style={{ color: barColor }}>
                                {isBalanced ? '✓ Fully spent' : isOver ? `₹${Math.abs(savings).toLocaleString('en-IN')} over budget` : `₹${savings.toLocaleString('en-IN')} remaining`}
                            </Text>
                        </View>
                        <View className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: chipBg }}>
                            <View className="h-full rounded-full" style={{ width: `${balancePct}%`, backgroundColor: barColor }} />
                        </View>
                    </View>

                    <ScrollView className='px-5 py-4' showsVerticalScrollIndicator={false}>
                        {/* Expenses table */}
                        {entry.expenses?.length > 0 && (
                            <View className='border border-gray-400/30 rounded-xl overflow-hidden mb-6'>
                                {/* Table header */}
                                <View className='flex-row px-3 py-2 gap-3' style={{ backgroundColor: isDark ? '#2a2a2a' : '#f9fafb' }}>
                                    <Text style={{ color: labelColor }} className='text-xs w-4 font-semibold uppercase'>#</Text>
                                    <Text style={{ color: labelColor }} className='text-xs w-14 font-semibold uppercase'>Amount</Text>
                                    <Text style={{ color: labelColor }} className='text-xs w-20 font-semibold uppercase'>Date</Text>
                                    <Text style={{ color: labelColor }} className='text-xs w-28 font-semibold uppercase'>Type</Text>
                                    <Text style={{ color: labelColor }} className='text-xs w-20 font-semibold uppercase'>Category</Text>
                                </View>
                                {entry.expenses.map((exp, i) => (
                                    <View
                                        key={i}
                                        className='flex-row px-3 py-2.5 border-t border-gray-400/20 gap-3 items-center'
                                        style={{ backgroundColor: i % 2 === 0 ? 'transparent' : rowAltBg }}
                                    >
                                        <Text style={{ color: labelColor }} className='text-xs w-4'>{i + 1}</Text>
                                        <Text style={{ color: '#16a34a' }} className='text-sm font-bold w-14'>₹{Number(exp).toLocaleString('en-IN')}</Text>
                                        <Text style={{ color: labelColor }} className='text-xs w-20'>{fmtExpDate(entry.expenseDates?.[i])}</Text>
                                        <Text style={{ color: theme.text }} className='text-xs w-28'>{entry.expenseTypes?.[i] || '—'}</Text>
                                        <View className='w-14'>
                                            {entry.expenseCategories?.[i] ? (
                                                <Text
                                                    className="px-2 py-0.5 rounded-full text-xs font-semibold text-center"
                                                    style={{ backgroundColor: (categoryColor[entry.expenseCategories[i]] || '#6b7280') + '33', color: categoryColor[entry.expenseCategories[i]] || '#6b7280' }}
                                                >
                                                    {entry.expenseCategories[i]}
                                                </Text>
                                            ) : <Text style={{ color: labelColor }} className='text-xs'>—</Text>}
                                        </View>
                                    </View>
                                ))}
                                {/* Total row */}
                                <View className='flex-row px-3 py-2.5 border-t border-gray-400/30 items-center' style={{ backgroundColor: isDark ? '#2a2a2a' : '#f9fafb' }}>
                                    <Text style={{ color: labelColor }} className='text-xs w-4' />
                                    <Text style={{ color: theme.text }} className='text-sm font-bold w-14'>₹{totalExpense.toLocaleString('en-IN')}</Text>
                                    <Text style={{ color: labelColor }} className='text-xs flex-1'>Total expenses</Text>
                                </View>
                            </View>
                        )}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}
