import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import useTheme from '../hooks/useTheme';

export default function ViewEntry({ setPopup, entry, visible, setVisible }) {
    const { theme, isDark } = useTheme();
    const labelColor = isDark ? '#9ca3af' : '#6b7280';
    const chipBg = isDark ? '#2e2e2e' : '#f3f4f6';

    const formattedDate = new Date(entry.date).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric'
    });

    const Field = ({ label, value }) => (
        <View className='flex-1 gap-1'>
            <Text style={{ color: labelColor }} className='text-xs font-medium uppercase tracking-wide'>{label}</Text>
            <View className='px-3 py-2 rounded-lg' style={{ backgroundColor: chipBg }}>
                <Text style={{ color: theme.text }} className='font-medium'>{value || '—'}</Text>
            </View>
        </View>
    );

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
                        <Text className='text-lg font-bold text-blue-500'>Entry Details</Text>
                        <TouchableOpacity
                            className='w-9 h-9 items-center justify-center rounded-full bg-gray-200/20'
                            onPress={() => { setPopup(''); setVisible(false); }}
                        >
                            <Text className='text-2xl' style={{ color: theme.text }}>×</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView className='px-5 py-4' showsVerticalScrollIndicator={false}>
                        {/* Income info */}
                        <View className='flex-row gap-3 mb-4'>
                            <Field label='Amount' value={`₹${entry.amount}`} />
                            <Field label='Date' value={formattedDate} />
                        </View>
                        <View className='flex-row gap-3 mb-5'>
                            <Field label='Income Source' value={entry.incomeSource} />
                            <Field label='Remark' value={entry.remark} />
                        </View>

                        {/* Expenses table */}
                        {entry.expenses?.length > 0 && (
                            <View className='border border-gray-400/30 rounded-xl overflow-hidden mb-6'>
                                {/* Table header */}
                                <View className='flex-row px-3 py-2' style={{ backgroundColor: isDark ? '#2a2a2a' : '#f9fafb' }}>
                                    <Text style={{ color: labelColor }} className='flex-1 text-xs font-semibold uppercase'>#</Text>
                                    <Text style={{ color: labelColor }} className='flex-1 text-xs font-semibold uppercase'>Amount</Text>
                                    <Text style={{ color: labelColor }} className='flex-1 text-xs font-semibold uppercase'>Type</Text>
                                    <Text style={{ color: labelColor }} className='flex-1 text-xs font-semibold uppercase'>Category</Text>
                                    <Text style={{ color: labelColor }} className='flex-1 text-xs font-semibold uppercase'>Date</Text>
                                </View>
                                {entry.expenses.map((exp, i) => (
                                    <View
                                        key={i}
                                        className='flex-row px-3 py-2.5 border-t border-gray-400/20'
                                        style={{ backgroundColor: i % 2 === 0 ? 'transparent' : (isDark ? '#252525' : '#fafafa') }}
                                    >
                                        <Text style={{ color: theme.text }} className='flex-1 text-sm'>{i + 1}</Text>
                                        <Text className='flex-1 text-sm text-red-400'>₹{exp}</Text>
                                        <Text style={{ color: theme.text }} className='flex-1 text-sm'>{entry.expensesType?.[i] || '—'}</Text>
                                        <Text style={{ color: theme.text }} className='flex-1 text-sm'>{entry.expenseCategories?.[i] || '—'}</Text>
                                        <Text style={{ color: theme.text }} className='flex-1 text-sm'>{entry.expenseDates?.[i] || '—'}</Text>
                                    </View>
                                ))}
                                {/* Total row */}
                                <View className='flex-row px-3 py-2 border-t border-gray-400/30' style={{ backgroundColor: isDark ? '#2a2a2a' : '#f9fafb' }}>
                                    <Text style={{ color: theme.text }} className='flex-1 text-sm font-bold'>Total</Text>
                                    <Text className='flex-1 text-sm font-bold text-red-400'>
                                        ₹{entry.expenses.reduce((sum, e) => sum + parseInt(e || 0, 10), 0)}
                                    </Text>
                                    <Text className='flex-1' /><Text className='flex-1' /><Text className='flex-1' />
                                </View>
                            </View>
                        )}

                        <TouchableOpacity
                            className='py-3 rounded-xl items-center mb-6 bg-blue-500'
                            onPress={() => { setPopup(''); setVisible(false); }}
                        >
                            <Text className='text-white font-semibold'>Close</Text>
                        </TouchableOpacity>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}
