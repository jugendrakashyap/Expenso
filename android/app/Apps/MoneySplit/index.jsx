import { View, Text, TouchableOpacity, ScrollView, StatusBar, ActivityIndicator, TextInput, Modal, RefreshControl } from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useSelector } from 'react-redux';
import useTheme from '../../../hooks/useTheme';

export default function MoneySplit() {
    const { theme, isDark } = useTheme();
    const { token } = useSelector((state) => state.auth);
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Form
    const [groupName, setGroupName] = useState('');
    const [selectedType, setSelectedType] = useState('Trip');

    const borderColor = isDark ? '#333' : '#e5e7eb';
    const labelColor = isDark ? '#9ca3af' : '#6b7280';
    const surfaceBg = isDark ? '#272727' : '#f9fafb';

    const TYPES = [
        { id: 'Trip', icon: 'airplane-outline' },
        { id: 'Home', icon: 'home-outline' },
        { id: 'Couple', icon: 'heart-outline' },
        { id: 'Other', icon: 'ellipsis-horizontal-outline' }
    ];

    const fetchGroups = useCallback(async (showLoader = true) => {
        try {
            if (showLoader) setLoading(true);
            const res = await axios.get('https://expenso-zvdm.onrender.com/groups', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.data && res.data.groups) {
                setGroups(res.data.groups);
            }
        } catch (error) {
            console.error(error);
        } finally {
            if (showLoader) setLoading(false);
        }
    }, [token]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchGroups(false);
        setRefreshing(false);
    }, [fetchGroups]);

    useEffect(() => {
        fetchGroups();
    }, [fetchGroups]);

    const handleCreateGroup = async () => {
        if (!groupName.trim()) return;
        try {
            await axios.post('https://expenso-zvdm.onrender.com/group', {
                name: groupName,
                type: selectedType,
                members: []
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setGroupName('');
            setIsModalOpen(false);
            fetchGroups();
        } catch (error) {
            console.error(error);
        }
    };

    const getTypeIcon = (typeStr) => {
        switch(typeStr) {
            case 'Trip': return 'airplane-outline';
            case 'Home': return 'home-outline';
            case 'Couple': return 'heart-outline';
            default: return 'ellipsis-horizontal-outline';
        }
    };

    return (
        <View className="flex-1" style={{ backgroundColor: theme.bg }}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
            
            <Stack.Screen 
                options={{ 
                    title: "Money Split 💱",
                    headerLeft: () => (
                        <TouchableOpacity onPress={() => router.back()} className="mr-3">
                            <Ionicons name="arrow-back" size={24} color={theme.text} />
                        </TouchableOpacity>
                    ),
                    headerRight: () => (
                        <TouchableOpacity 
                            onPress={() => setIsModalOpen(true)}
                            className="flex-row items-center gap-1 px-3 py-2 rounded-xl bg-blue-600"
                        >
                            <Ionicons name="add" size={18} color="#fff" />
                            <Text className="text-white text-xs font-semibold">New</Text>
                        </TouchableOpacity>
                    )
                }} 
            />

            {loading ? (
                <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
                    <View className="w-32 h-5 rounded-full mb-4" style={{ backgroundColor: isDark ? '#334155' : '#e2e8f0' }} />
                    <View className="gap-3">
                        {[1, 2, 3].map((_, i) => (
                            <View key={i} className="p-4 rounded-2xl border" style={{ borderColor, backgroundColor: surfaceBg }}>
                                <View className="flex-row items-start justify-between mb-4">
                                    <View className="flex-row items-center gap-3">
                                        <View className="w-12 h-12 rounded-full" style={{ backgroundColor: isDark ? '#334155' : '#e2e8f0' }} />
                                        <View className="gap-2">
                                            <View className="w-24 h-4 rounded-lg" style={{ backgroundColor: isDark ? '#334155' : '#e2e8f0' }} />
                                            <View className="w-16 h-3 rounded-md" style={{ backgroundColor: isDark ? '#334155' : '#e2e8f0' }} />
                                        </View>
                                    </View>
                                </View>
                                <View className="pt-3 border-t flex-row justify-between items-center" style={{ borderColor: isDark ? '#444' : '#e5e7eb' }}>
                                    <View className="w-28 h-3 rounded-md" style={{ backgroundColor: isDark ? '#334155' : '#e2e8f0' }} />
                                    <View className="w-12 h-4 rounded-lg" style={{ backgroundColor: isDark ? '#334155' : '#e2e8f0' }} />
                                </View>
                            </View>
                        ))}
                    </View>
                </ScrollView>
            ) : (
                <ScrollView 
                    contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.text} />}
                >
                    <Text className="text-lg font-bold mb-4" style={{ color: theme.text }}>Your Groups</Text>
                    
                    {groups.length === 0 ? (
                        <View className="items-center justify-center py-10 border border-dashed rounded-2xl" style={{ borderColor }}>
                            <Ionicons name="people-outline" size={48} color={labelColor} />
                            <Text className="text-base font-semibold mt-3" style={{ color: theme.text }}>No groups yet</Text>
                            <Text className="text-xs mt-1" style={{ color: labelColor }}>Create a group to start splitting expenses</Text>
                        </View>
                    ) : (
                        <View className="gap-3">
                            {groups.map(group => (
                                <TouchableOpacity
                                    key={group._id}
                                    onPress={() => router.push(`/Apps/MoneySplit/${group._id}`)}
                                    className="p-4 rounded-2xl border"
                                    style={{ borderColor, backgroundColor: surfaceBg }}
                                >
                                    <View className="flex-row items-start justify-between mb-4">
                                        <View className="flex-row items-center gap-3">
                                            <View className="w-12 h-12 rounded-full items-center justify-center" style={{ backgroundColor: isDark ? '#1e3a8a33' : '#eff6ff' }}>
                                                <Ionicons name={getTypeIcon(group.type)} size={24} color="#2563eb" />
                                            </View>
                                            <View>
                                                <Text className="text-base font-semibold" style={{ color: theme.text }}>{group.name}</Text>
                                                <Text className="text-xs mt-1" style={{ color: labelColor }}>{group.members?.length || 0} members</Text>
                                            </View>
                                        </View>
                                        <Ionicons name="chevron-forward" size={20} color={labelColor} />
                                    </View>
                                    
                                    <View className="pt-3 border-t flex-row justify-between items-center" style={{ borderColor: isDark ? '#444' : '#e5e7eb' }}>
                                        <Text className="text-sm" style={{ color: labelColor }}>Total Group Spending</Text>
                                        <Text className="text-base font-bold text-red-500">₹{(group.totalSpent || 0).toFixed(2)}</Text>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </ScrollView>
            )}

            {/* Create Group Modal */}
            <Modal visible={isModalOpen} transparent animationType="slide" onRequestClose={() => setIsModalOpen(false)}>
                <View className="flex-1 justify-end bg-black/50">
                    <View className="p-6 rounded-t-3xl" style={{ backgroundColor: theme.bg }}>
                        <View className="flex-row justify-between items-center mb-5">
                            <Text className="text-xl font-bold" style={{ color: theme.text }}>Create New Group</Text>
                            <TouchableOpacity onPress={() => setIsModalOpen(false)} className="w-8 h-8 rounded-full items-center justify-center" style={{ backgroundColor: surfaceBg }}>
                                <Ionicons name="close" size={20} color={theme.text} />
                            </TouchableOpacity>
                        </View>

                        <Text className="text-xs font-semibold uppercase mb-2" style={{ color: labelColor }}>Group Name</Text>
                        <TextInput
                            value={groupName}
                            onChangeText={setGroupName}
                            placeholder="Enter group name"
                            placeholderTextColor={labelColor}
                            className="border rounded-xl px-4 py-3 text-[15px] mb-5"
                            style={{ borderColor, color: theme.text }}
                        />

                        <Text className="text-xs font-semibold uppercase mb-2" style={{ color: labelColor }}>Type</Text>
                        <View className="flex-row gap-2 mb-6">
                            {TYPES.map(type => (
                                <TouchableOpacity
                                    key={type.id}
                                    onPress={() => setSelectedType(type.id)}
                                    className="flex-1 items-center justify-center py-3 rounded-xl border"
                                    style={{ 
                                        borderColor: selectedType === type.id ? '#2563eb' : borderColor,
                                        backgroundColor: selectedType === type.id ? (isDark ? '#1e3a8a33' : '#eff6ff') : surfaceBg
                                    }}
                                >
                                    <Ionicons name={type.icon} size={20} color={selectedType === type.id ? '#2563eb' : labelColor} />
                                    <Text className="text-[11px] font-medium mt-1" style={{ color: selectedType === type.id ? '#2563eb' : labelColor }}>{type.id}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <View className="flex-row gap-3">
                            <TouchableOpacity onPress={() => setIsModalOpen(false)} className="flex-1 py-3.5 rounded-xl items-center" style={{ backgroundColor: surfaceBg }}>
                                <Text className="font-semibold" style={{ color: theme.text }}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={handleCreateGroup} className="flex-[2] py-3.5 rounded-xl items-center bg-blue-600">
                                <Text className="text-white font-semibold">Create Group</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}
