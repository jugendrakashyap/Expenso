import { View, Text, ScrollView, TouchableOpacity, StatusBar, TextInput, ActivityIndicator, RefreshControl } from 'react-native'
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect, useMemo, useCallback } from 'react'
import useTheme from '../../hooks/useTheme';
import { useSelector } from 'react-redux';

import AddFood from '../../components/AddFood';
import ViewIngredients from '../../components/ViewIngredients';
import EditFood from '../../components/EditFood';
import Recipe from '../../components/Recipe';
import Toast from '../../components/Toast';

const Kitchen = () => {
    const { theme, isDark } = useTheme();
    const { token } = useSelector((state) => state.auth);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [popup, setPopup] = useState('');
    const [toastMsg, setToastMsg] = useState('');
    const [visible, setVisible] = useState(false);
    const [breakfasts, setBreakfasts] = useState([]);
    const [foods, setFoods] = useState([]);
    const [items, setItems] = useState([]);
    const [category, setCategory] = useState('');
    const [foodIndex, setFoodIndex] = useState(null);
    const [itemSearch, setItemSearch] = useState('');

    const borderColor = isDark ? '#333' : '#e5e7eb';
    const labelColor = isDark ? '#9ca3af' : '#6b7280';
    const surfaceBg = isDark ? '#272727' : '#f9fafb';
    const cardBg = isDark ? '#1e1e1e' : '#ffffff';

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [foodsRes, itemsRes] = await Promise.all([
                fetch('https://expenso-zvdm.onrender.com/foods', {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                fetch('https://expenso-zvdm.onrender.com/kitchen-items', {
                    headers: { Authorization: `Bearer ${token}` }
                }),
            ]);
            const foodsData = await foodsRes.json();
            const itemsData = await itemsRes.json();
            setBreakfasts(foodsData.filter(i => i.category === 'Breakfast'));
            setFoods(foodsData.filter(i => i.category === 'Food'));
            setItems(itemsData);
        } catch (err) {
            console.log(err);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => { fetchData(); }, [fetchData]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchData();
        setRefreshing(false);
    }, [fetchData]);

    const openPopup = (name, cat = '', idx = null) => {
        setCategory(cat);
        setFoodIndex(idx);
        setPopup(name);
        setVisible(true);
    };

    const onSuccess = (msg) => {
        setToastMsg(msg);
        setPopup('Toast');
        setVisible(true);
        fetchData();
    };

    const filteredItems = useMemo(() =>
        items.filter(item =>
            (item.itemName || item.name || '').toLowerCase().includes(itemSearch.toLowerCase())
        ), [items, itemSearch]);

    const availableItems = filteredItems.filter(i => i.availability);
    const unavailableItems = filteredItems.filter(i => !i.availability);

    const toggleItem = async (item) => {
        try {
            const res = await fetch(`https://expenso-zvdm.onrender.com/kitchen-item/${item._id}/toggle`, { 
                method: 'PATCH',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!res.ok) return;
            const updated = await res.json();
            setItems(prev => prev.map(i => i._id === updated._id ? updated : i));
        } catch (err) { console.log(err); }
    };

    const SectionHeader = ({ title, onAdd, addLabel }) => (
        <View className="flex-row justify-between items-center pb-3 mb-1" style={{ borderBottomWidth: 1, borderColor }}>
            <Text style={{ color: theme.text }} className="text-base font-semibold">{title}</Text>
            <TouchableOpacity
                onPress={onAdd}
                className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600"
            >
                <Ionicons name="add" size={16} color="#fff" />
                <Text className="text-white text-xs font-medium">{addLabel}</Text>
            </TouchableOpacity>
        </View>
    );

    const FoodRow = ({ item, index, cat, listData }) => (
        <View
            className="flex-row items-center justify-between px-3 py-3 mt-2 rounded-xl"
            style={{ backgroundColor: surfaceBg, borderWidth: 1, borderColor }}
        >
            <View className="flex-row items-center gap-2 flex-1">
                <View className="w-7 h-7 rounded-full items-center justify-center" style={{ backgroundColor: isDark ? '#333' : '#e5e7eb' }}>
                    <Text style={{ color: labelColor }} className="text-xs font-bold">{index + 1}</Text>
                </View>
                <Text style={{ color: theme.text }} className="text-sm font-medium flex-1" numberOfLines={1}>{item.foodName}</Text>
            </View>
            <View className="flex-row gap-2">
                <TouchableOpacity
                    onPress={() => openPopup('ViewIngredients', cat, index)}
                    className="px-2.5 py-1.5 rounded-lg"
                    style={{ backgroundColor: isDark ? '#2d1f4e' : '#f3e8ff' }}
                >
                    <Text style={{ color: '#9333ea' }} className="text-xs font-medium">Ingredients</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={() => openPopup('Recipe', cat, index)}
                    className="px-2.5 py-1.5 rounded-lg"
                    style={{ backgroundColor: isDark ? '#431407' : '#fff7ed' }}
                >
                    <Text style={{ color: '#ea580c' }} className="text-xs font-medium">Recipe</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const EmptyState = ({ label }) => (
        <View className="items-center py-8">
            <Ionicons name="restaurant-outline" size={32} color={labelColor} />
            <Text style={{ color: labelColor }} className="text-sm mt-2">{label}</Text>
        </View>
    );

    const ItemChip = ({ item }) => {
        const avail = item.availability;
        return (
            <TouchableOpacity
                onPress={() => toggleItem(item)}
                style={{
                    flexDirection: 'row', alignItems: 'center', gap: 5,
                    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, borderWidth: 1,
                    marginRight: 8, marginBottom: 8,
                    borderColor: avail ? '#16a34a' : borderColor,
                    backgroundColor: avail
                        ? (isDark ? '#14532d33' : '#f0fdf4')
                        : (isDark ? '#1a1a1a' : '#f9fafb'),
                }}
            >
                <View style={{
                    width: 6, height: 6, borderRadius: 3,
                    backgroundColor: avail ? '#16a34a' : (isDark ? '#555' : '#d1d5db'),
                }} />
                <Text style={{
                    fontSize: 12, fontWeight: '500',
                    color: avail ? (isDark ? '#4ade80' : '#15803d') : labelColor,
                    textDecorationLine: avail ? 'none' : 'line-through',
                }}>
                    {item.itemName || item.name}
                </Text>
            </TouchableOpacity>
        );
    };

    return (
        <View style={{ flex: 1, backgroundColor: theme.bg }}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

            {/* Modals */}
            {popup === 'addFood' && (
                <AddFood setPopup={setPopup} setToastMsg={setToastMsg} visible={visible} setVisible={setVisible} category={category} onSuccess={onSuccess} />
            )}
            {popup === 'ViewIngredients' && foodIndex !== null && (
                <ViewIngredients setPopup={setPopup} visible={visible} setVisible={setVisible} breakfasts={breakfasts} foods={foods} category={category} foodIndex={foodIndex} onEdit={() => openPopup('EditFood', category, foodIndex)} />
            )}
            {popup === 'EditFood' && foodIndex !== null && (
                <EditFood setPopup={setPopup} setToastMsg={setToastMsg} category={category} breakfasts={breakfasts} foods={foods} foodIndex={foodIndex} onSuccess={onSuccess} />
            )}
            {popup === 'Recipe' && foodIndex !== null && (
                <Recipe setPopup={setPopup} visible={visible} setVisible={setVisible} breakfasts={breakfasts} foods={foods} category={category} foodIndex={foodIndex} />
            )}
            {popup === 'Toast' && (
                <Toast setPopup={setPopup} toastMsg={toastMsg} visible={visible} />
            )}

            {loading ? (
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#16a34a" />
                    <Text style={{ color: labelColor }} className="text-sm mt-3">Loading kitchen...</Text>
                </View>
            ) : (
                <ScrollView
                    contentContainerStyle={{ padding: 12, paddingBottom: 80 }}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                >
                    <View className="gap-4">
                        {/* Kitchen Items */}
                        <View style={{ backgroundColor: cardBg, borderWidth: 1, borderColor, borderRadius: 12, overflow: 'hidden' }}>
                            {/* Card Header */}
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderColor }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                    <Text style={{ color: theme.text, fontSize: 15, fontWeight: '700' }}>Kitchen Items 🧂</Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20, backgroundColor: isDark ? '#1a2e1a' : '#f0fdf4', borderWidth: 1, borderColor: '#16a34a33' }}>
                                        <Text style={{ color: '#16a34a', fontSize: 11, fontWeight: '600' }}>{availableItems.length}</Text>
                                        <Text style={{ color: labelColor, fontSize: 11 }}>/ {filteredItems.length}</Text>
                                    </View>
                                </View>
                                <TouchableOpacity
                                    onPress={() => openPopup('addFood', 'Item')}
                                    style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, backgroundColor: '#16a34a' }}
                                >
                                    <Ionicons name="add" size={15} color="#fff" />
                                    <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>Add</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Search */}
                            <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor, backgroundColor: surfaceBg }}>
                                    <Ionicons name="search-outline" size={15} color={labelColor} />
                                    <TextInput
                                        style={{ flex: 1, paddingVertical: 9, fontSize: 13, color: theme.text }}
                                        placeholder="Search items..."
                                        placeholderTextColor={labelColor}
                                        value={itemSearch}
                                        onChangeText={setItemSearch}
                                    />
                                    {itemSearch ? (
                                        <TouchableOpacity onPress={() => setItemSearch('')}>
                                            <Ionicons name="close-circle" size={15} color={labelColor} />
                                        </TouchableOpacity>
                                    ) : null}
                                </View>
                            </View>

                            {/* Available */}
                            <View style={{ padding: 16, paddingBottom: 8 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#16a34a' }} />
                                    <Text style={{ color: '#16a34a', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 }}>Available</Text>
                                    <Text style={{ color: labelColor, fontSize: 11 }}>({availableItems.length})</Text>
                                </View>
                                {availableItems.length === 0
                                    ? <Text style={{ color: labelColor, fontSize: 12, paddingLeft: 14 }}>None available</Text>
                                    : <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                                        {availableItems.map(item => <ItemChip key={item._id} item={item} />)}
                                      </View>
                                }
                            </View>

                            {/* Divider */}
                            <View style={{ height: 1, backgroundColor: borderColor, marginHorizontal: 16 }} />

                            {/* Unavailable */}
                            <View style={{ padding: 16, paddingTop: 12 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: isDark ? '#555' : '#d1d5db' }} />
                                    <Text style={{ color: labelColor, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 }}>Unavailable</Text>
                                    <Text style={{ color: labelColor, fontSize: 11 }}>({unavailableItems.length})</Text>
                                </View>
                                {unavailableItems.length === 0
                                    ? <Text style={{ color: labelColor, fontSize: 12, paddingLeft: 14 }}>None</Text>
                                    : <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                                        {unavailableItems.map(item => <ItemChip key={item._id} item={item} />)}
                                      </View>
                                }
                            </View>
                        </View>

                        {/* Breakfast */}
                        <View style={{ backgroundColor: cardBg, borderWidth: 1, borderColor, borderRadius: 12, padding: 16 }}>
                            <SectionHeader title="Breakfast 🍳" addLabel="Add" onAdd={() => openPopup('addFood', 'Breakfast')} />
                            {breakfasts.length === 0
                                ? <EmptyState label="No breakfast items yet" />
                                : breakfasts.map((item, index) => (
                                    <FoodRow key={item._id || index} item={item} index={index} cat="Breakfast" />
                                ))
                            }
                        </View>

                        {/* Food */}
                        <View style={{ backgroundColor: cardBg, borderWidth: 1, borderColor, borderRadius: 12, padding: 16 }}>
                            <SectionHeader title="Food 🥘" addLabel="Add" onAdd={() => openPopup('addFood', 'Food')} />
                            {foods.length === 0
                                ? <EmptyState label="No food items yet" />
                                : foods.map((item, index) => (
                                    <FoodRow key={item._id || index} item={item} index={index} cat="Food" />
                                ))
                            }
                        </View>
                    </View>
                </ScrollView>
            )}
        </View>
    );
};

export default Kitchen;
