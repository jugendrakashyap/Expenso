import { View, Text, TextInput, TouchableOpacity, Modal, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import useTheme from '../hooks/useTheme';
import { useSelector } from 'react-redux';
import DatePickerField from './DatePickerField';
import PaymentScreenshotReader from './PaymentScreenshotReader';

const INCOME_SOURCES = ['Bhai', 'Papa', 'Renu', 'Sister', 'Other'];
const EXPENSE_TYPES = ['Petrol', 'Ration', 'Vegetables', 'Home Rent', 'Home Essentials', 'Gas Cylinder', 'RO filter', 'Other'];
const EXPENSE_CATEGORIES = ['Petrol', 'Ration', 'Home Rent', 'Home Essentials', 'Other'];

const formatDate = (raw) => {
    if (!raw) return '';
    const d = new Date(raw);
    return [d.getUTCFullYear(), String(d.getUTCMonth() + 1).padStart(2, '0'), String(d.getUTCDate()).padStart(2, '0')].join('-');
};

export default function EditEntry({ setPopup, setToastMsg, visible, setVisible, id, setId, entry, onSuccess }) {
    const { theme, isDark } = useTheme();
    const { token } = useSelector((state) => state.auth);
    const [loading, setLoading] = useState(false);
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState('');
    const [incomeSource, setIncomeSource] = useState('');
    const [expenseRows, setExpenseRows] = useState([]);
    const [expense, setExpense] = useState('');
    const [expenseDate, setExpenseDate] = useState('');
    const [expenseType, setExpenseType] = useState('');
    const [expenseCategory, setExpenseCategory] = useState('');
    const [incomeOpen, setIncomeOpen] = useState(false);
    const [typeOpen, setTypeOpen] = useState(false);
    const [categoryOpen, setCategoryOpen] = useState(false);
    const [scannerVisible, setScannerVisible] = useState(false);

    useEffect(() => {
        if (!entry) return;
        setAmount(String(entry.amount || ''));
        setDate(formatDate(entry.date));
        setIncomeSource(entry.incomeSource || '');
        setExpenseRows(
            (entry.expenses || []).map((exp) => ({
                amount: String(exp.amount),
                date: exp.date ? formatDate(exp.date) : '',
                type: exp.type || '',
                category: exp.category || '',
            }))
        );
        setExpense(''); setExpenseDate(''); setExpenseType(''); setExpenseCategory('');
        setIncomeOpen(false); setTypeOpen(false); setCategoryOpen(false);
    }, [entry]);

    const labelColor = isDark ? '#9ca3af' : '#6b7280';
    const inputStyle = { color: theme.text, backgroundColor: theme.bg, borderColor: isDark ? '#444' : '#d1d5db' };
    const chipBg = isDark ? '#2e2e2e' : '#f3f4f6';
    const dropdownBorder = { borderColor: isDark ? '#444' : '#d1d5db', backgroundColor: theme.bg };

    const addExpenseRow = () => {
        if (!expense || !expenseType) {
            return Alert.alert('Validation', 'Expense amount and type are required.');
        }
        setExpenseRows(prev => [...prev, {
            amount: expense, date: expenseDate || 'N/A',
            type: expenseType, category: expenseCategory || 'Other'
        }]);
        setExpense(''); setExpenseDate(''); setExpenseType(''); setExpenseCategory('');
        setTypeOpen(false); setCategoryOpen(false);
    };

    const handleScreenshotData = ({ amount: a, date: d, type: t, category: c }) => {
        if (!a) return Alert.alert('Scan Result', 'Could not extract amount from screenshot.');
        setExpenseRows(prev => [...prev, {
            amount: a,
            date: d || '',
            type: t || 'Other',
            category: c || 'Other',
        }]);
    };

    const removeExpenseRow = (index) => {
        setExpenseRows(prev => prev.filter((_, i) => i !== index));
    };

    const handleUpdate = async () => {
        if (!amount || !date || !incomeSource) {
            return Alert.alert('Validation', 'Amount, date and income source are required.');
        }
        setLoading(true);
        try {
            const res = await axios.post('https://expenso-zvdm.onrender.com/update-entry', {
                id,
                amount: Number(amount),
                date,
                incomeSource,
                expenses: expenseRows.map(r => ({ amount: Number(r.amount), date: r.date || null, type: r.type, category: r.category || 'Other' })),
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setToastMsg(res.data.message);
            setPopup('Toast');
            setId('');
            onSuccess?.();
        } catch (err) {
            setToastMsg(err.message);
            setPopup('Toast');
        } finally {
            setLoading(false);
        }
    };

    const Dropdown = ({ open, onToggle, value, placeholder, options, onSelect }) => (
        <View>
            <TouchableOpacity
                className='border rounded-lg px-3 py-2 flex-row justify-between items-center'
                style={dropdownBorder}
                onPress={onToggle}
            >
                <Text style={{ color: value ? theme.text : labelColor }} className='text-sm'>
                    {value || placeholder}
                </Text>
                <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={14} color={labelColor} />
            </TouchableOpacity>
            {open && (
                <View className='border rounded-lg mt-1 overflow-hidden' style={dropdownBorder}>
                    {options.map(opt => (
                        <TouchableOpacity
                            key={opt}
                            className='px-3 py-2 border-b border-gray-400/20'
                            style={{ backgroundColor: value === opt ? '#3b82f620' : 'transparent' }}
                            onPress={() => onSelect(opt)}
                        >
                            <Text style={{ color: value === opt ? '#3b82f6' : theme.text }} className='text-sm'>{opt}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}
        </View>
    );

    return (
        <>
        <Modal
            transparent
            animationType='slide'
            visible={visible}
            onRequestClose={() => { setPopup(''); setVisible(false); }}
        >
            <View className='flex-1 justify-end bg-black/50'>
                <View className='rounded-t-2xl' style={{ backgroundColor: theme.bg }}>
                    <View className='items-center pt-3 pb-1'>
                        <View className='w-10 h-1 rounded-full bg-gray-400' />
                    </View>

                    <View className='flex-row justify-between items-center px-5 py-3 border-b border-gray-400/30'>
                        <Text className='text-lg font-bold text-blue-500'>Edit Entry</Text>
                        <View className='flex-row items-center gap-2'>
                            <TouchableOpacity
                                className='flex-row items-center gap-1 px-3 py-1.5 rounded-lg'
                                style={{ backgroundColor: isDark ? '#1e3a5f' : '#dbeafe' }}
                                onPress={() => setScannerVisible(true)}
                            >
                                <Ionicons name='scan-outline' size={15} color='#3b82f6' />
                                <Text className='text-blue-500 text-xs font-medium'>Scan</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                className='w-9 h-9 items-center justify-center rounded-full bg-gray-200/20'
                                onPress={() => { setPopup(''); setVisible(false); }}
                            >
                                <Text className='text-2xl' style={{ color: theme.text }}>×</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <ScrollView
                        className='px-5 py-4'
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps='handled'
                    >
                        <Text style={{ color: labelColor }} className='text-xs font-semibold uppercase tracking-wide mb-3'>Income</Text>
                        <View className='flex-row gap-3 mb-3'>
                            <View className='flex-1'>
                                <Text style={{ color: labelColor }} className='text-xs mb-1'>Amount *</Text>
                                <TextInput
                                    className='border rounded-lg px-3 py-2.5'
                                    style={inputStyle}
                                    keyboardType='numeric'
                                    placeholder='e.g. 5000'
                                    placeholderTextColor={labelColor}
                                    value={amount}
                                    onChangeText={setAmount}
                                />
                            </View>
                            <DatePickerField
                                label='Date *'
                                value={date}
                                onChange={setDate}
                                labelColor={labelColor}
                                theme={theme}
                                isDark={isDark}
                                style={{ flex: 1 }}
                            />
                        </View>
                        <View className='mb-4'>
                            <Text style={{ color: labelColor }} className='text-xs mb-1'>Income Source *</Text>
                            <Dropdown
                                open={incomeOpen}
                                onToggle={() => setIncomeOpen(o => !o)}
                                value={incomeSource}
                                placeholder='Select source...'
                                options={INCOME_SOURCES}
                                onSelect={s => { setIncomeSource(s); setIncomeOpen(false); }}
                            />
                        </View>

                        <Text style={{ color: labelColor }} className='text-xs font-semibold uppercase tracking-wide mb-3'>Expenses</Text>

                        {expenseRows.length > 0 && (
                            <View className='border border-gray-400/30 rounded-xl overflow-hidden mb-3'>
                                {expenseRows.map((row, i) => (
                                    <View
                                        key={i}
                                        className='flex-row items-center px-3 py-2.5 border-b border-gray-400/20'
                                        style={{ backgroundColor: i % 2 === 0 ? 'transparent' : chipBg }}
                                    >
                                        <Text className='text-red-400 font-medium w-16'>₹{row.amount}</Text>
                                        <Text style={{ color: theme.text }} className='flex-1 text-sm'>{row.type}</Text>
                                        <Text style={{ color: labelColor }} className='text-xs mr-3'>{row.category}</Text>
                                        <TouchableOpacity onPress={() => removeExpenseRow(i)}>
                                            <Ionicons name='trash-outline' size={18} color='salmon' />
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </View>
                        )}

                        <View className='border border-gray-400/30 rounded-xl p-3 mb-4' style={{ backgroundColor: chipBg }}>
                            <View className='flex-row gap-2 mb-2'>
                                <View className='flex-1'>
                                    <Text style={{ color: labelColor }} className='text-xs mb-1'>Amount</Text>
                                    <TextInput
                                        className='border rounded-lg px-3 py-2'
                                        style={inputStyle}
                                        keyboardType='numeric'
                                        placeholder='e.g. 500'
                                        placeholderTextColor={labelColor}
                                        value={expense}
                                        onChangeText={setExpense}
                                    />
                                </View>
                                <DatePickerField
                                    label='Date'
                                    value={expenseDate}
                                    onChange={setExpenseDate}
                                    labelColor={labelColor}
                                    theme={theme}
                                    isDark={isDark}
                                    style={{ flex: 1 }}
                                />
                            </View>
                            <View className='flex-row gap-2 mb-3'>
                                <View className='flex-1'>
                                    <Text style={{ color: labelColor }} className='text-xs mb-1'>Type</Text>
                                    <TextInput
                                        className='border rounded-lg px-3 py-2'
                                        style={inputStyle}
                                        keyboardType='text'
                                        placeholder='eg: Petrol'
                                        placeholderTextColor={labelColor}
                                        value={expenseType}
                                        onChangeText={setExpenseType}
                                    />
                                </View>
                                <View className='flex-1'>
                                    <Text style={{ color: labelColor }} className='text-xs mb-1'>Category</Text>
                                    <Dropdown
                                        open={categoryOpen}
                                        onToggle={() => setCategoryOpen(o => !o)}
                                        value={expenseCategory}
                                        placeholder='Select...'
                                        options={EXPENSE_CATEGORIES}
                                        onSelect={c => { setExpenseCategory(c); setCategoryOpen(false); }}
                                    />
                                </View>
                            </View>
                            <TouchableOpacity
                                className='flex-row items-center justify-center gap-2 py-2 rounded-lg bg-blue-500/20 border border-blue-500/40'
                                onPress={addExpenseRow}
                            >
                                <Ionicons name='add-circle-outline' size={18} color='#3b82f6' />
                                <Text className='text-blue-500 font-medium'>Add Expense</Text>
                            </TouchableOpacity>
                        </View>

                        <View className='flex-row gap-3 mb-8'>
                            <TouchableOpacity
                                className='flex-1 py-3 rounded-xl items-center border border-gray-400/40'
                                onPress={() => { setPopup('View'); setVisible(true); }}
                            >
                                <Text style={{ color: theme.text }} className='font-medium'>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                className='flex-2 py-3 px-8 rounded-xl items-center bg-green-600'
                                onPress={handleUpdate}
                                disabled={loading}
                            >
                                {loading
                                    ? <ActivityIndicator color='#fff' />
                                    : <Text className='text-white font-semibold'>Update Entry</Text>
                                }
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </View>
            </View>
        </Modal>

        <PaymentScreenshotReader
            visible={scannerVisible}
            onClose={() => setScannerVisible(false)}
            onDataExtracted={handleScreenshotData}
        />
        </>
    );
}
