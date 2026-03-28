import { View, Text, FlatList, TouchableOpacity, StatusBar, TextInput, ActivityIndicator } from 'react-native'
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect, useMemo } from 'react'
import useTheme from '../../hooks/useTheme';

import allItems from '../../components/Items';
import AddFood from '../../components/AddFood';
import ViewIngredients from '../../components/ViewIngredients';
import EditFood from '../../components/EditFood';
import Recipe from '../../components/Recipe';
import Toast from '../../components/Toast';

const Kitchen = () => {
    const { theme, isDark } = useTheme();
    const [loading, setLoading] = useState(true);
    const [popup, setPopup] = useState('');
    const [toastMsg, setToastMsg] = useState('');
    const [visible, setVisible] = useState(false);
    const [breakfasts, setBreakfasts] = useState([]);
    const [foods, setFoods] = useState([]);
    const [category, setCategory] = useState('');
    const [foodIndex, setFoodIndex] = useState(null);
    const [itemSearch, setItemSearch] = useState('');
    const [availFilter, setAvailFilter] = useState('all');

    const borderColor = isDark ? '#333' : '#e5e7eb';
    const labelColor = isDark ? '#9ca3af' : '#6b7280';
    const surfaceBg = isDark ? '#272727' : '#f9fafb';
    const cardBg = isDark ? '#1e1e1e' : '#ffffff';

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await fetch('https://expenso-zvdm.onrender.com/foods');
            const data = await res.json();
            setBreakfasts(data.filter(i => i.category === 'Breakfast'));
            setFoods(data.filter(i => i.category === 'Food'));
        } catch (err) {
            console.log(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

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

    const filteredItems = useMemo(() => {
        return allItems.filter(item => {
            const matchSearch = item.name.toLowerCase().includes(itemSearch.toLowerCase());
            const avail = item.availability.toLowerCase();
            const matchFilter =
                availFilter === 'all' ||
                (availFilter === 'available' && avail === 'available') ||
                (availFilter === 'unavailable' && avail !== 'available');
            return matchSearch && matchFilter;
        });
    }, [itemSearch, availFilter]);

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

    const FilterPill = ({ label, value }) => (
        <TouchableOpacity
            onPress={() => setAvailFilter(value)}
            className="px-3 py-1.5 rounded-full border mr-2"
            style={{
                borderColor: availFilter === value ? '#16a34a' : borderColor,
                backgroundColor: availFilter === value ? (isDark ? '#14532d' : '#dcfce7') : 'transparent',
            }}
        >
            <Text style={{ color: availFilter === value ? '#16a34a' : labelColor }} className="text-xs font-medium">{label}</Text>
        </TouchableOpacity>
    );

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
                <FlatList
                    data={filteredItems}
                    keyExtractor={(_, i) => String(i)}
                    contentContainerStyle={{ padding: 12, paddingBottom: 80 }}
                    ListHeaderComponent={
                        <View className="gap-4">
                            {/* Breakfast */}
                            <View style={{ backgroundColor: cardBg, borderWidth: 1, borderColor, borderRadius: 12, padding: 16 }}>
                                <SectionHeader
                                    title="Breakfast 🍳"
                                    addLabel="Add"
                                    onAdd={() => openPopup('addFood', 'Breakfast')}
                                />
                                {breakfasts.length === 0
                                    ? <EmptyState label="No breakfast items yet" />
                                    : breakfasts.map((item, index) => (
                                        <FoodRow key={item._id || index} item={item} index={index} cat="Breakfast" listData={breakfasts} />
                                    ))
                                }
                            </View>

                            {/* Food */}
                            <View style={{ backgroundColor: cardBg, borderWidth: 1, borderColor, borderRadius: 12, padding: 16 }}>
                                <SectionHeader
                                    title="Food 🥘"
                                    addLabel="Add"
                                    onAdd={() => openPopup('addFood', 'Food')}
                                />
                                {foods.length === 0
                                    ? <EmptyState label="No food items yet" />
                                    : foods.map((item, index) => (
                                        <FoodRow key={item._id || index} item={item} index={index} cat="Food" listData={foods} />
                                    ))
                                }
                            </View>

                            {/* Kitchen Items */}
                            <View style={{ backgroundColor: cardBg, borderWidth: 1, borderColor, borderRadius: 12, padding: 16 }}>
                                <SectionHeader title="Kitchen Items 🧂" addLabel="Add" onAdd={() => {}} />

                                {/* Search + Filter */}
                                <View className="gap-3 mt-3">
                                    <View className="flex-row items-center gap-2 px-3 rounded-xl border" style={{ borderColor, backgroundColor: surfaceBg }}>
                                        <Ionicons name="search-outline" size={16} color={labelColor} />
                                        <TextInput
                                            className="flex-1 py-2.5 text-sm"
                                            style={{ color: theme.text }}
                                            placeholder="Search items..."
                                            placeholderTextColor={labelColor}
                                            value={itemSearch}
                                            onChangeText={setItemSearch}
                                        />
                                        {itemSearch ? (
                                            <TouchableOpacity onPress={() => setItemSearch('')}>
                                                <Ionicons name="close-circle" size={16} color={labelColor} />
                                            </TouchableOpacity>
                                        ) : null}
                                    </View>
                                    <View className="flex-row">
                                        <FilterPill label="All" value="all" />
                                        <FilterPill label="Available" value="available" />
                                        <FilterPill label="Unavailable" value="unavailable" />
                                    </View>
                                </View>

                                {filteredItems.length === 0 && (
                                    <EmptyState label="No items match your filter" />
                                )}
                            </View>
                        </View>
                    }
                    renderItem={({ item }) => (
                        <View
                            className="flex-row items-center justify-between px-3 py-3 mt-2 mx-0 rounded-xl"
                            style={{ backgroundColor: surfaceBg, borderWidth: 1, borderColor }}
                        >
                            <Text style={{ color: theme.text }} className="text-sm font-medium flex-1">{item.name}</Text>
                            <View
                                className="px-2.5 py-1 rounded-full"
                                style={{
                                    backgroundColor: item.availability.toLowerCase() === 'available'
                                        ? (isDark ? '#14532d' : '#dcfce7')
                                        : (isDark ? '#3b1a1a' : '#fee2e2'),
                                }}
                            >
                                <Text
                                    className="text-xs font-medium"
                                    style={{
                                        color: item.availability.toLowerCase() === 'available' ? '#16a34a' : '#dc2626'
                                    }}
                                >
                                    {item.availability.toLowerCase() === 'available' ? 'Available' : 'Unavailable'}
                                </Text>
                            </View>
                        </View>
                    )}
                />
            )}
        </View>
    );
};

export default Kitchen;
