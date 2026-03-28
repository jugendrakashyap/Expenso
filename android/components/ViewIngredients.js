import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useTheme from '../hooks/useTheme';

export default function ViewIngredients({ setPopup, visible, setVisible, breakfasts, foods, category, foodIndex, onEdit }) {
    const { theme, isDark } = useTheme();
    const object = category === 'Breakfast' ? breakfasts : foods;
    const food = object?.[foodIndex];

    const borderColor = isDark ? '#333' : '#e5e7eb';
    const labelColor = isDark ? '#9ca3af' : '#6b7280';
    const surfaceBg = isDark ? '#2a2a2a' : '#f3f4f6';

    const close = () => { setPopup(''); setVisible(false); };

    if (!food) return null;

    return (
        <Modal transparent animationType="slide" visible={visible} onRequestClose={close}>
            <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
                <View style={{ backgroundColor: theme.bg, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '80%' }}>
                    {/* Handle */}
                    <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 4 }}>
                        <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: '#6b7280' }} />
                    </View>

                    {/* Header */}
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderColor }}>
                        <View>
                            <Text style={{ color: theme.text, fontSize: 16, fontWeight: '700' }}>{food.foodName}</Text>
                            <Text style={{ color: labelColor, fontSize: 12, marginTop: 2 }}>{food.ingredients?.length || 0} ingredients</Text>
                        </View>
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                            <TouchableOpacity
                                onPress={() => { setVisible(false); onEdit?.(); }}
                                style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: isDark ? '#1e3a5f' : '#dbeafe' }}
                            >
                                <Ionicons name="pencil-outline" size={16} color="#3b82f6" />
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={close}
                                style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: surfaceBg }}
                            >
                                <Ionicons name="close" size={18} color={theme.text} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <ScrollView style={{ paddingHorizontal: 20, paddingTop: 16 }} showsVerticalScrollIndicator={false}>
                        {food.ingredients?.length === 0 ? (
                            <View style={{ alignItems: 'center', paddingVertical: 32 }}>
                                <Ionicons name="leaf-outline" size={36} color={labelColor} />
                                <Text style={{ color: labelColor, fontSize: 13, marginTop: 8 }}>No ingredients added yet</Text>
                            </View>
                        ) : (
                            food.ingredients.map((item, i) => (
                                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderColor }}>
                                    <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: isDark ? '#14532d' : '#dcfce7', alignItems: 'center', justifyContent: 'center' }}>
                                        <Text style={{ color: '#16a34a', fontSize: 11, fontWeight: '700' }}>{i + 1}</Text>
                                    </View>
                                    <Text style={{ color: theme.text, fontSize: 14, flex: 1 }}>{item}</Text>
                                </View>
                            ))
                        )}
                        <View style={{ height: 32 }} />
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}
