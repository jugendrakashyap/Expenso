import { View, Text, TouchableOpacity, TextInput, Modal, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useState } from 'react';
import useTheme from '../hooks/useTheme';
import { useSelector } from 'react-redux';

export default function EditFood({ setPopup, setToastMsg, category, breakfasts, foods, foodIndex, onSuccess }) {
    const { theme, isDark } = useTheme();
    const { token } = useSelector((state) => state.auth);
    const object = category === 'Breakfast' ? breakfasts : foods;
    const food = object[foodIndex];

    const [foodName, setFoodName] = useState(food.foodName);
    const [ingredients, setIngredients] = useState([...food.ingredients]);
    const [ingredient, setIngredient] = useState('');
    const [loading, setLoading] = useState(false);

    const borderColor = isDark ? '#444' : '#d1d5db';
    const labelColor = isDark ? '#9ca3af' : '#6b7280';
    const surfaceBg = isDark ? '#2a2a2a' : '#f3f4f6';

    const addIngredient = () => {
        if (!ingredient.trim()) return Alert.alert('Validation', 'Ingredient cannot be empty.');
        setIngredients(prev => [...prev, ingredient.trim()]);
        setIngredient('');
    };

    const removeIngredient = (i) => setIngredients(prev => prev.filter((_, idx) => idx !== i));

    const handleUpdate = async () => {
        if (!foodName.trim()) return Alert.alert('Validation', 'Food name is required.');
        setLoading(true);
        try {
            const res = await axios.post('https://expenso-zvdm.onrender.com/update-food', {
                id: food._id, category, foodName, ingredients,
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            onSuccess?.(res.data.message);
            setPopup('');
        } catch (err) {
            setToastMsg(err.message);
            setPopup('Toast');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal transparent animationType="slide" visible onRequestClose={() => setPopup('')}>
            <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
                <View style={{ backgroundColor: theme.bg, borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
                    {/* Handle */}
                    <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 4 }}>
                        <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: '#6b7280' }} />
                    </View>

                    {/* Header */}
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderColor: isDark ? '#333' : '#e5e7eb' }}>
                        <Text style={{ color: '#3b82f6', fontSize: 16, fontWeight: '700' }}>Edit {category}</Text>
                        <TouchableOpacity
                            onPress={() => setPopup('')}
                            style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: surfaceBg }}
                        >
                            <Ionicons name="close" size={18} color={theme.text} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={{ paddingHorizontal: 20, paddingTop: 16 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                        {/* Food name */}
                        <Text style={{ color: labelColor, fontSize: 11, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase' }}>
                            {category} Name
                        </Text>
                        <TextInput
                            style={{ borderWidth: 1, borderColor, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: theme.text, marginBottom: 16 }}
                            placeholder={`Enter ${category} name`}
                            placeholderTextColor={labelColor}
                            value={foodName}
                            onChangeText={setFoodName}
                        />

                        {/* Ingredients */}
                        <Text style={{ color: labelColor, fontSize: 11, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>
                            Ingredients
                        </Text>

                        {ingredients.map((item, i) => (
                            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: surfaceBg, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 6 }}>
                                <Text style={{ color: labelColor, width: 24, fontSize: 12 }}>{i + 1}.</Text>
                                <Text style={{ color: theme.text, flex: 1, fontSize: 13 }}>{item}</Text>
                                <TouchableOpacity onPress={() => removeIngredient(i)}>
                                    <Ionicons name="trash-outline" size={16} color="#ef4444" />
                                </TouchableOpacity>
                            </View>
                        ))}

                        {/* Add ingredient row */}
                        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 20 }}>
                            <TextInput
                                style={{ flex: 1, borderWidth: 1, borderColor, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: theme.text }}
                                placeholder="New ingredient"
                                placeholderTextColor={labelColor}
                                value={ingredient}
                                onChangeText={setIngredient}
                                onSubmitEditing={addIngredient}
                            />
                            <TouchableOpacity
                                onPress={addIngredient}
                                style={{ paddingHorizontal: 14, justifyContent: 'center', borderRadius: 10, backgroundColor: '#3b82f6' }}
                            >
                                <Ionicons name="add" size={20} color="#fff" />
                            </TouchableOpacity>
                        </View>

                        {/* Footer */}
                        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 32 }}>
                            <TouchableOpacity
                                onPress={() => setPopup('')}
                                style={{ flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor }}
                            >
                                <Text style={{ color: theme.text, fontWeight: '500' }}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={handleUpdate}
                                disabled={loading}
                                style={{ flex: 2, paddingVertical: 12, borderRadius: 12, alignItems: 'center', backgroundColor: '#16a34a' }}
                            >
                                {loading
                                    ? <ActivityIndicator color="#fff" />
                                    : <Text style={{ color: '#fff', fontWeight: '600' }}>Update</Text>
                                }
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}
