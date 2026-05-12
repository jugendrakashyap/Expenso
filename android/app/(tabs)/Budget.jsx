import { View, Text, FlatList, TouchableOpacity, StatusBar, Animated, TextInput, ScrollView, RefreshControl } from 'react-native'
import { useEffect, useState, useMemo, useRef, useCallback } from 'react'
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios'
import useTheme from '../../hooks/useTheme';
import { useSelector } from 'react-redux';
import '../global.css'

import AddEntry from '../../components/AddEntry';
import ViewEntry from '../../components/ViewEntry';
import EditEntry from '../../components/EditEntry';
import DeleteEntry from '../../components/DeleteEntry';
import Toast from '../../components/Toast';

const CATEGORIES = [
    { key: 'Petrol', color: '#ca8a04' },
    { key: 'Ration', color: '#ea580c' },
    { key: 'Home Rent', label: 'Home Rent', color: '#9333ea' },
    { key: 'Home Essentials', label: 'Essentials', color: '#db2777' },
    { key: 'Other', color: '#dc2626' },
];

const MONTHS = ['Jan', 'Feb', 'March', 'April', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
const SOURCES = ['Bhai', 'Papa', 'Renu', 'Sister'];
const PAGE_SIZE = 10;

const Budget = () => {
    const { theme, isDark } = useTheme();
    const { token } = useSelector((state) => state.auth);
    const [allEntries, setAllEntries] = useState([]);
    const [entry, setEntry] = useState(null);
    const [id, setId] = useState('');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [popup, setPopup] = useState('');
    const [toastMsg, setToastMsg] = useState('');
    const [visible, setVisible] = useState(false);
    const [page, setPage] = useState(1);

    const [search, setSearch] = useState('');
    const [monthFilter, setMonthFilter] = useState('All');
    const [yearFilter, setYearFilter] = useState('All');
    const [sourceFilter, setSourceFilter] = useState('All');

    const labelColor = isDark ? '#9ca3af' : '#6b7280';
    const borderColor = isDark ? '#333' : '#e5e7eb';
    const surfaceBg = isDark ? '#272727' : '#f9fafb';

    const pulse = useRef(new Animated.Value(0)).current;
    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: false }),
                Animated.timing(pulse, { toValue: 0, duration: 800, useNativeDriver: false }),
            ])
        ).start();
    }, []);
    const shimmerBg = pulse.interpolate({ inputRange: [0, 1], outputRange: [isDark ? '#333' : '#e5e7eb', isDark ? '#444' : '#f3f4f6'] });
    const Skeleton = ({ w, h = 10 }) => (
        <Animated.View style={{ width: w, height: h, borderRadius: 4, backgroundColor: shimmerBg }} />
    );

    const fetchEntries = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axios.get('https://expenso-zvdm.onrender.com/entries', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAllEntries(res.data);
        } catch (err) {
            console.error('Error fetching entries:', err);
        } finally {
            setTimeout(() => setLoading(false), 200);
        }
    }, [token]);

    useEffect(() => { fetchEntries(); }, []);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchEntries();
        setRefreshing(false);
    }, [fetchEntries]);

    const onSuccess = useCallback((msg) => {
        setToastMsg(msg || 'Done!');
        setPopup('Toast');
        setVisible(true);
        fetchEntries();
    }, [fetchEntries]);

    const availableYears = useMemo(() =>
        [...new Set(allEntries.map(item => new Date(item.date).getFullYear()))].sort((a, b) => b - a),
        [allEntries]
    );

    const filteredEntries = useMemo(() => allEntries.filter(item => {
        const date = new Date(item.date);
        return (sourceFilter === 'All' || item.incomeSource === sourceFilter) &&
            (monthFilter === 'All' || date.getMonth() === Number(monthFilter)) &&
            (yearFilter === 'All' || date.getFullYear() === Number(yearFilter)) &&
            (!search || item.incomeSource?.toLowerCase().includes(search.toLowerCase()) || String(item.amount).includes(search));
    }), [sourceFilter, monthFilter, yearFilter, search, allEntries]);

    const stats = useMemo(() => {
        const total = filteredEntries.reduce((sum, item) => sum + Number(item.amount), 0);
        const cats = Object.fromEntries(CATEGORIES.map(c => [c.key, 0]));
        filteredEntries.forEach(item => {
            (item.expenses || []).forEach((exp) => {
                if (exp.category in cats) cats[exp.category] += Number(exp.amount) || 0;
            });
        });
        const pct = (x) => total ? Math.floor((x / total) * 100) : 0;
        return { total, cats, pct };
    }, [filteredEntries]);

    const totalPages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
    const pagedEntries = filteredEntries.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const openPopup = (name, item = null) => {
        if (item) setEntry(item);
        setPopup(name);
        setVisible(true);
    };

    // ── Sub-components ──────────────────────────────────────────────

    const SummaryCard = ({ label, value, color, pct }) => (
        <View className='w-36 p-4 rounded-xl border-2 mr-3' style={{ borderColor: color, backgroundColor: theme.bg }}>
            <Text style={{ color: labelColor }} className='text-xs font-medium mb-1'>
                {label}{pct !== undefined ? ` · ${pct}%` : ''}
            </Text>
            <Text style={{ color: theme.text }} className='text-xl font-bold'>₹{value.toLocaleString('en-IN')}</Text>
            <View className='w-full h-1 rounded-full mt-3' style={{ backgroundColor: borderColor }}>
                <View className='h-1 rounded-full' style={{ width: `${pct ?? 100}%`, backgroundColor: color }} />
            </View>
        </View>
    );

    const FilterPill = ({ label, active, onPress }) => (
        <TouchableOpacity
            onPress={onPress}
            className='px-3 py-1.5 rounded-full border mr-2'
            style={{
                borderColor: active ? '#3b82f6' : borderColor,
                backgroundColor: active ? (isDark ? '#1e3a5f' : '#dbeafe') : 'transparent'
            }}
        >
            <Text style={{ color: active ? '#3b82f6' : labelColor }} className='text-xs font-medium'>{label}</Text>
        </TouchableOpacity>
    );

    const TableHeader = () => (
        <View className='flex-row px-4 py-2.5' style={{ backgroundColor: surfaceBg, borderBottomWidth: 1, borderColor }}>
            <Text style={{ color: labelColor }} className='w-8 text-xs font-semibold uppercase'>Sr.</Text>
            <Text style={{ color: labelColor }} className='flex-1 text-xs font-semibold uppercase'>Date</Text>
            <Text style={{ color: labelColor }} className='w-24 text-xs font-semibold uppercase'>Amount</Text>
            <Text style={{ color: labelColor }} className='w-20 text-xs font-semibold uppercase'>Source</Text>
        </View>
    );

    const Pagination = () => {
        const scrollRef = useRef(null);
        const ITEM_WIDTH = 44; // slightly bigger for better touch

        useEffect(() => {
            if (scrollRef.current) {
                scrollRef.current.scrollTo({
                    x: Math.max((page - 2) * ITEM_WIDTH, 0), // 🔥 center-ish scroll
                    animated: true,
                });
            }
        }, [page]);

        const start =
            filteredEntries.length === 0
                ? 0
                : (page - 1) * PAGE_SIZE + 1;

        const end = Math.min(page * PAGE_SIZE, filteredEntries.length);

        return (
            <View className="flex-row justify-between items-center px-4 py-3">

                {/* Info */}
                <Text style={{ color: labelColor }} className="text-xs">
                    {start === 0 ? "0" : `${start}–${end}`} of {filteredEntries.length}
                </Text>

                {/* Controls */}
                <View className="flex-row items-center w-[70%]">

                    {/* Prev */}
                    <TouchableOpacity
                        disabled={page === 1}
                        onPress={() => setPage(p => p - 1)}
                        className="px-3 py-1.5 rounded-lg border mr-2"
                        style={{ borderColor, opacity: page === 1 ? 0.4 : 1 }}
                    >
                        <Text style={{ color: theme.text }} className="text-xs">
                            Prev
                        </Text>
                    </TouchableOpacity>

                    {/* Pages */}
                    <ScrollView
                        ref={scrollRef}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ alignItems: "center", paddingRight: 8 }}
                    >
                        {Array.from({ length: totalPages }, (_, i) => {
                            const p = i + 1;
                            const isActive = p === page;

                            return (
                                <TouchableOpacity
                                    key={p}
                                    onPress={() => setPage(p)}
                                    className="min-w-[36px] py-1.5 px-2 rounded-lg items-center justify-center mr-2"
                                    style={{
                                        borderWidth: 1,
                                        borderColor: isActive ? "#3b82f6" : borderColor,
                                        backgroundColor: isActive ? "#3b82f6" : "transparent",
                                    }}
                                >
                                    <Text
                                        numberOfLines={1}
                                        className="text-xs"
                                        style={{ color: isActive ? "#fff" : theme.text }}
                                    >
                                        {p}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>

                    {/* Next */}
                    <TouchableOpacity
                        disabled={page === totalPages}
                        onPress={() => setPage(p => p + 1)}
                        className="px-3 py-1.5 rounded-lg border ml-2"
                        style={{
                            borderColor,
                            opacity: page === totalPages ? 0.4 : 1,
                        }}
                    >
                        <Text style={{ color: theme.text }} className="text-xs">
                            Next
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    // ── Render ───────────────────────────────────────────────────────

    return (
        <View className='flex-1' style={{ backgroundColor: theme.bg }}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

            {/* Modals */}
            {popup === 'AddEntry' && <AddEntry setPopup={setPopup} setToastMsg={setToastMsg} visible={visible} setVisible={setVisible} onSuccess={onSuccess} />}
            {popup === 'View' && entry && <ViewEntry
                setPopup={setPopup}
                entry={entry}
                visible={visible}
                setVisible={setVisible}
                onEdit={(e) => { setEntry(e); setId(e._id); setPopup('EditEntry'); setVisible(true); }}
                onDelete={(eid) => { setId(eid); setPopup('DeleteEntry'); setVisible(true); }}
            />}
            {popup === 'EditEntry' && entry && <EditEntry setPopup={setPopup} id={id} setId={setId} setToastMsg={setToastMsg} entry={entry} visible={visible} setVisible={setVisible} onSuccess={onSuccess} />}
            {popup === 'DeleteEntry' && <DeleteEntry setPopup={setPopup} id={id} setId={setId} setToastMsg={setToastMsg} visible={visible} setVisible={setVisible} onSuccess={onSuccess} />}
            {popup === 'Toast' && <Toast setPopup={setPopup} toastMsg={toastMsg} visible={visible} />}

            {loading ? (
                <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
                    {/* Summary cards skeleton */}
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
                        {[0,1,2,3,4,5].map(i => (
                            <View key={i} style={{ width: 144, padding: 16, borderRadius: 12, borderWidth: 1, borderColor, marginRight: 12, gap: 8 }}>
                                <Skeleton w={80} h={9} />
                                <Skeleton w={100} h={20} />
                                <Skeleton w='100%' h={4} />
                            </View>
                        ))}
                    </ScrollView>
                    {/* Filter box skeleton */}
                    <View style={{ padding: 16, borderRadius: 12, borderWidth: 1, borderColor, backgroundColor: surfaceBg, gap: 12 }}>
                        <Skeleton w='100%' h={36} />
                        {[0,1,2].map(i => (
                            <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
                                {[0,1,2,3].map(j => <Skeleton key={j} w={60} h={28} />)}
                            </View>
                        ))}
                    </View>
                    {/* Table rows skeleton */}
                    <View style={{ borderRadius: 12, borderWidth: 1, borderColor, overflow: 'hidden' }}>
                        <View style={{ flexDirection: 'row', padding: 12, backgroundColor: surfaceBg, gap: 8 }}>
                            {[20, 80, 70, 60].map((w, i) => <Skeleton key={i} w={w} h={9} />)}
                        </View>
                        {[0,1,2,3,4,5,6,7].map(i => (
                            <View key={i} style={{ flexDirection: 'row', padding: 14, gap: 8, borderTopWidth: 1, borderColor, backgroundColor: i % 2 === 0 ? theme.bg : surfaceBg }}>
                                {[20, 80, 70, 60].map((w, j) => <Skeleton key={j} w={w} h={10} />)}
                            </View>
                        ))}
                    </View>
                </ScrollView>
            ) : (
                <FlatList
                    data={pagedEntries}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={{ paddingBottom: 80 }}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    ListHeaderComponent={
                        <View className='px-4 pt-4'>
                            {/* Summary cards */}
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} className='mb-5'>
                                <SummaryCard label='Total Income' value={stats.total} color='#16a34a' />
                                {CATEGORIES.map(({ key, label, color }) => (
                                    <SummaryCard
                                        key={key}
                                        label={label || key}
                                        value={stats.cats[key]}
                                        color={color}
                                        pct={stats.pct(stats.cats[key])}
                                    />
                                ))}
                            </ScrollView>

                            {/* Filters */}
                            <View className='p-4 rounded-xl border mb-4' style={{ backgroundColor: surfaceBg, borderColor }}>
                                {/* Search */}
                                <View className='flex-row items-center justify-between'>
                                    <View className='flex-row bg-white items-center border rounded-lg px-3 mb-3' style={{ borderColor, backgroundColor: theme.bg }}>
                                        <Ionicons name='search-outline' size={16} color={labelColor} />
                                        <TextInput
                                            className='py-2 px-2 text-sm'
                                            style={{ color: theme.text }}
                                            placeholder='Search by source or amount'
                                            placeholderTextColor={labelColor}
                                            value={search}
                                            onChangeText={(t) => { setSearch(t); setPage(1); }}
                                        />
                                        {search ? (
                                            <TouchableOpacity onPress={() => { setSearch(''); setPage(1); }}>
                                                <Ionicons name='close-circle' size={16} color={labelColor} />
                                            </TouchableOpacity>
                                        ) : null}
                                    </View>
                                    <TouchableOpacity
                                        className='px-3 py-2 rounded-lg bg-blue-600 mb-3'
                                        onPress={() => openPopup('AddEntry')}
                                    >
                                        <Text className='text-white text-sm font-medium'>+ Add Entry</Text>
                                    </TouchableOpacity>
                                </View>

                                {/* Year filter */}
                                <View className='flex-row gap-3'>
                                    <View className='flex-col justify-between pt-2'>
                                        <Text style={{ color: labelColor }} className='text-xs font-semibold uppercase mb-2'>Year</Text>
                                        <Text style={{ color: labelColor }} className='text-xs font-semibold uppercase mb-2'>Month</Text>
                                        <Text style={{ color: labelColor }} className='text-xs font-semibold uppercase mb-2'>Source</Text>
                                    </View>
                                    <View className='flex-shrink '>
                                        <ScrollView horizontal showsHorizontalScrollIndicator={false} className='mb-3'>
                                            <FilterPill label='All' active={yearFilter === 'All'} onPress={() => { setYearFilter('All'); setPage(1); }} />
                                            {availableYears.map(y => (
                                                <FilterPill key={y} label={String(y)} active={yearFilter === String(y)} onPress={() => { setYearFilter(String(y)); setPage(1); }} />
                                            ))}
                                        </ScrollView>

                                        {/* Month filter */}
                                        <ScrollView horizontal showsHorizontalScrollIndicator={false} className='mb-3'>
                                            <FilterPill label='All' active={monthFilter === 'All'} onPress={() => { setMonthFilter('All'); setPage(1); }} />
                                            {MONTHS.map((m, i) => (
                                                <FilterPill key={i} label={m} active={monthFilter === String(i)} onPress={() => { setMonthFilter(String(i)); setPage(1); }} />
                                            ))}
                                        </ScrollView>

                                        {/* Source filter */}
                                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                            <FilterPill label='All' active={sourceFilter === 'All'} onPress={() => { setSourceFilter('All'); setPage(1); }} />
                                            {SOURCES.map(s => (
                                                <FilterPill key={s} label={s} active={sourceFilter === s} onPress={() => { setSourceFilter(s); setPage(1); }} />
                                            ))}
                                        </ScrollView>
                                    </View>
                                </View>
                            </View>

                            {/* Table header */}
                            <View className='rounded-t-xl overflow-hidden border' style={{ borderColor }}>
                                <TableHeader />
                            </View>

                            {pagedEntries.length === 0 && (
                                <View className='py-12 items-center border border-t-0 rounded-b-xl' style={{ borderColor }}>
                                    <Ionicons name='wallet-outline' size={40} color={labelColor} />
                                    <Text style={{ color: labelColor }} className='mt-2 text-sm'>No data found</Text>
                                </View>
                            )}
                        </View>
                    }
                    renderItem={({ item, index }) => (
                        <TouchableOpacity
                            className='flex-row items-center px-4 py-3.5 mx-4 border-b border-x'
                            style={{
                                borderColor,
                                backgroundColor: index % 2 === 0 ? theme.bg : surfaceBg
                            }}
                            onPress={() => openPopup('View', item)}
                            activeOpacity={0.7}
                        >
                            <Text style={{ color: labelColor }} className='w-8 text-sm'>{(page - 1) * PAGE_SIZE + index + 1}</Text>
                            <Text style={{ color: theme.text }} className='flex-1 text-sm'>
                                {new Date(item.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </Text>
                            <Text className='w-24 text-sm font-medium text-green-500'>₹{Number(item.amount).toLocaleString('en-IN')}</Text>
                            <Text style={{ color: theme.text }} className='w-20 text-sm'>{item.incomeSource}</Text>
                        </TouchableOpacity>
                    )}
                    ListFooterComponent={
                        pagedEntries.length > 0 ? (
                            <View className='mx-4 border border-t-0 rounded-b-xl overflow-hidden' style={{ borderColor }}>
                                <Pagination />
                            </View>
                        ) : null
                    }
                />
            )}
        </View>
    );
};

export default Budget;
