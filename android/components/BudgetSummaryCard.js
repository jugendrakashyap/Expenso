import { View, Text, ActivityIndicator } from 'react-native';
import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import useTheme from '../hooks/useTheme';

const CATEGORIES = [
    { key: 'Petrol',          label: 'Petrol',          color: '#ca8a04', bg: '#fef9c3' },
    { key: 'Ration',          label: 'Ration',          color: '#ea580c', bg: '#fff7ed' },
    { key: 'Home Rent',       label: 'Home Rent',       color: '#9333ea', bg: '#faf5ff' },
    { key: 'Home Essentials', label: 'Essentials',      color: '#db2777', bg: '#fdf2f8' },
    { key: 'Other',           label: 'Other',           color: '#dc2626', bg: '#fef2f2' },
];

const BudgetSummaryCard = () => {
    const { theme, isDark } = useTheme();
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);

    const borderColor = isDark ? '#333' : '#e5e7eb';
    const labelColor = isDark ? '#9ca3af' : '#6b7280';
    const surfaceBg = isDark ? '#272727' : '#f9fafb';

    useEffect(() => {
        axios.get('https://expenso-zvdm.onrender.com/entries')
            .then(res => setEntries(res.data))
            .catch(err => console.error(err))
            .finally(() => setTimeout(() => setLoading(false), 200));
    }, []);

    const stats = useMemo(() => {
        const totalIncome = entries.reduce((sum, e) => sum + Number(e.amount), 0);
        const cats = Object.fromEntries(CATEGORIES.map(c => [c.key, 0]));
        entries.forEach(e => {
            (e.expenseCategories || []).forEach((cat, i) => {
                if (cat in cats) cats[cat] += parseInt(e.expenses?.[i], 10) || 0;
            });
        });
        const totalSpent = Object.values(cats).reduce((s, v) => s + v, 0);
        const savings = totalIncome - totalSpent;
        const pct = (v) => totalIncome > 0 ? Math.min(Math.round((v / totalIncome) * 100), 100) : 0;
        return { totalIncome, totalSpent, savings, cats, pct };
    }, [entries]);

    if (loading) {
        return (
            <View style={{ borderColor, borderWidth: 1, borderRadius: 12, padding: 20, alignItems: 'center' }}>
                <ActivityIndicator color="#3b82f6" />
                <Text style={{ color: labelColor, marginTop: 8, fontSize: 12 }}>Loading budget...</Text>
            </View>
        );
    }

    return (
        <View style={{ borderColor, borderWidth: 1, borderRadius: 12, padding: 16, backgroundColor: theme.bg }}>
            <Text style={{ color: theme.text }} className="text-base font-bold mb-3">Budget Summary</Text>

            {/* Top summary row */}
            <View className="flex-row gap-2 mb-4">
                {[
                    { label: 'Income',  value: stats.totalIncome, color: '#16a34a' },
                    { label: 'Spent',   value: stats.totalSpent,  color: '#dc2626' },
                    { label: 'Savings', value: stats.savings,     color: stats.savings >= 0 ? '#0ea5e9' : '#dc2626' },
                ].map(({ label, value, color }) => (
                    <View key={label} className="flex-1 rounded-xl p-3" style={{ backgroundColor: surfaceBg }}>
                        <Text style={{ color: labelColor }} className="text-xs mb-1">{label}</Text>
                        <Text style={{ color }} className="text-sm font-bold">₹{value.toLocaleString('en-IN')}</Text>
                    </View>
                ))}
            </View>

            {/* Category rows */}
            {CATEGORIES.map(({ key, label, color, bg }) => {
                const val = stats.cats[key];
                const pct = stats.pct(val);
                return (
                    <View key={key} className="mb-3">
                        <View className="flex-row justify-between mb-1">
                            <View className="flex-row items-center gap-2">
                                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
                                <Text style={{ color: theme.text }} className="text-xs font-medium">{label}</Text>
                            </View>
                            <View className="flex-row items-center gap-2">
                                <Text style={{ color: labelColor }} className="text-xs">{pct}%</Text>
                                <Text style={{ color: theme.text }} className="text-xs font-semibold">₹{val.toLocaleString('en-IN')}</Text>
                            </View>
                        </View>
                        <View className="w-full h-1.5 rounded-full" style={{ backgroundColor: isDark ? '#333' : '#e5e7eb' }}>
                            <View style={{ width: `${pct}%`, height: 6, borderRadius: 3, backgroundColor: color }} />
                        </View>
                    </View>
                );
            })}
        </View>
    );
};

export default BudgetSummaryCard;
