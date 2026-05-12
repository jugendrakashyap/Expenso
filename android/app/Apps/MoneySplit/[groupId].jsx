import { View, Text, TouchableOpacity, ScrollView, StatusBar, ActivityIndicator, TextInput, Modal, Alert, RefreshControl } from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useSelector } from 'react-redux';
import useTheme from '../../../hooks/useTheme';

export default function GroupPage() {
    const { groupId } = useLocalSearchParams();
    const { theme, isDark } = useTheme();
    const { token } = useSelector((state) => state.auth);

    const [group, setGroup] = useState(null);
    const [isMember, setIsMember] = useState(false);
    const [currentUserId, setCurrentUserId] = useState(null);
    const [expenses, setExpenses] = useState([]);
    const [balances, setBalances] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [editingExpenseId, setEditingExpenseId] = useState(null);
    const [desc, setDesc] = useState('');
    const [amount, setAmount] = useState('');
    
    // Split States
    const [splitMode, setSplitMode] = useState('EQUAL'); // EQUAL, EXACT, PERCENT, SHARE, ADJUST
    const [splitValues, setSplitValues] = useState({});
    const [involvedUsers, setInvolvedUsers] = useState({});

    const borderColor = isDark ? '#333' : '#e5e7eb';
    const labelColor = isDark ? '#9ca3af' : '#6b7280';
    const surfaceBg = isDark ? '#272727' : '#f9fafb';

    const fetchData = useCallback(async (showLoader = true) => {
        try {
            if (showLoader) setLoading(true);
            const headers = { Authorization: `Bearer ${token}` };
            const res = await axios.get(`https://expenso-zvdm.onrender.com/group/${groupId}`, { headers });
            setGroup(res.data.group);
            setIsMember(res.data.isMember);

            if (res.data.isMember) {
                const expRes = await axios.get(`https://expenso-zvdm.onrender.com/group/${groupId}/expenses`, { headers });
                setExpenses(expRes.data.expenses);
                if (expRes.data.currentUserId) setCurrentUserId(expRes.data.currentUserId);
                
                const balRes = await axios.get(`https://expenso-zvdm.onrender.com/group/${groupId}/balances`, { headers });
                setBalances(balRes.data);
            }
        } catch (error) {
            console.error("Error fetching group details:", error);
        } finally {
            if (showLoader) setLoading(false);
        }
    }, [groupId, token]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchData(false);
        setRefreshing(false);
    }, [fetchData]);

    useEffect(() => {
        if (groupId) fetchData();
    }, [fetchData, groupId]);

    const getCalculatedSplits = () => {
        if (!group || !group.members) return [];
        
        const totalAmount = parseFloat(amount) || 0;
        const members = group.members;
        const activeMembers = members.filter(m => involvedUsers[m.user._id] ?? true);
        const count = activeMembers.length;
        if (count === 0) return [];

        let finalSplits = members.map(m => ({ user: m.user._id, amount: 0 }));

        if (splitMode === 'EQUAL') {
            const baseAmount = totalAmount / count;
            finalSplits.forEach(s => { if (involvedUsers[s.user] ?? true) s.amount = baseAmount; });
        } else if (splitMode === 'EXACT') {
            finalSplits.forEach(s => { if (involvedUsers[s.user] ?? true) s.amount = parseFloat(splitValues[s.user]) || 0; });
        } else if (splitMode === 'PERCENT') {
            finalSplits.forEach(s => { if (involvedUsers[s.user] ?? true) s.amount = totalAmount * ((parseFloat(splitValues[s.user]) || 0) / 100); });
        } else if (splitMode === 'SHARE') {
            const totalShares = finalSplits.reduce((acc, s) => acc + ((involvedUsers[s.user] ?? true) ? (parseFloat(splitValues[s.user]) || 0) : 0), 0);
            if (totalShares > 0) {
                finalSplits.forEach(s => { if (involvedUsers[s.user] ?? true) s.amount = totalAmount * ((parseFloat(splitValues[s.user]) || 0) / totalShares); });
            }
        } else if (splitMode === 'ADJUST') {
            const totalAdjustments = finalSplits.reduce((acc, s) => acc + ((involvedUsers[s.user] ?? true) ? (parseFloat(splitValues[s.user]) || 0) : 0), 0);
            const baseAmount = (totalAmount - totalAdjustments) / count;
            finalSplits.forEach(s => { if (involvedUsers[s.user] ?? true) s.amount = baseAmount + (parseFloat(splitValues[s.user]) || 0); });
        }

        const activeSplits = finalSplits.filter(s => involvedUsers[s.user] ?? true);
        if (activeSplits.length > 0 && splitMode !== 'EXACT') {
            const currentTotal = finalSplits.reduce((acc, curr) => acc + curr.amount, 0);
            if (Math.abs(currentTotal - totalAmount) > 0.001) {
                activeSplits[0].amount += (totalAmount - currentTotal);
            }
        }

        finalSplits.forEach(s => s.amount = Math.round(s.amount * 100) / 100);
        
        if (activeSplits.length > 0 && splitMode !== 'EXACT') {
            const roundedTotal = finalSplits.reduce((acc, curr) => acc + curr.amount, 0);
            if (Math.abs(roundedTotal - totalAmount) > 0.001) {
                 activeSplits[0].amount += (totalAmount - roundedTotal);
                 activeSplits[0].amount = Math.round(activeSplits[0].amount * 100) / 100;
            }
        }

        return finalSplits.filter(s => s.amount > 0 || (involvedUsers[s.user] ?? true));
    };

    const handleAddExpense = async () => {
        const totalAmount = parseFloat(amount);
        if (!desc || isNaN(totalAmount) || totalAmount <= 0) {
            Alert.alert("Error", "Please enter a valid description and amount");
            return;
        }

        const splits = getCalculatedSplits();

        if (splits.length === 0) {
            Alert.alert("Error", "No members in group yet to split with!");
            return;
        }

        if (splitMode === 'EXACT') {
            const totalSplits = splits.reduce((acc, curr) => acc + curr.amount, 0);
            if (Math.abs(totalSplits - totalAmount) > 0.01) {
                Alert.alert("Error", `Exact amounts must sum up to the total! (Currently ₹${totalSplits.toFixed(2)} / ₹${totalAmount.toFixed(2)})`);
                return;
            }
        } else if (splitMode === 'PERCENT') {
            const totalPercent = group.members.reduce((acc, m) => acc + (parseFloat(splitValues[m.user._id]) || 0), 0);
            if (Math.abs(totalPercent - 100) > 0.01) {
                Alert.alert("Error", `Percentages must sum up to 100%! (Currently ${totalPercent.toFixed(2)}%)`);
                return;
            }
        }

        const payload = {
            groupId,
            description: desc,
            amount: totalAmount,
            splits,
            date: new Date()
        };

        try {
            const headers = { Authorization: `Bearer ${token}` };
            if (editingExpenseId) {
                await axios.put(`https://expenso-zvdm.onrender.com/expense/${editingExpenseId}`, payload, { headers });
            } else {
                await axios.post(`https://expenso-zvdm.onrender.com/expense`, payload, { headers });
            }
            
            setDesc('');
            setAmount('');
            setEditingExpenseId(null);
            setIsExpenseModalOpen(false);

            fetchData();
        } catch (error) {
            console.error("Failed to add expense:", error);
            Alert.alert("Error", "Failed to add expense");
        }
    };

    const handleJoinGroup = async () => {
        try {
            setLoading(true);
            await axios.post(`https://expenso-zvdm.onrender.com/group/${groupId}/join`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchData();
        } catch (error) {
            console.error("Failed to join group:", error);
            Alert.alert("Error", "Failed to join the group.");
            setLoading(false);
        }
    };

    const handleDeleteGroup = async () => {
        Alert.alert(
            "Delete Group",
            "Are you sure you want to delete this group? All expenses will be permanently deleted.",
            [
                { text: "Cancel", style: "cancel" },
                { text: "Delete", style: "destructive", onPress: async () => {
                    try {
                        setLoading(true);
                        await axios.delete(`https://expenso-zvdm.onrender.com/group/${groupId}`, {
                            headers: { Authorization: `Bearer ${token}` }
                        });
                        router.back();
                    } catch (error) {
                        if (error.response?.status === 403) {
                            Alert.alert("Error", "You do not have permission to delete this group.");
                        } else {
                            Alert.alert("Error", "Failed to delete the group.");
                        }
                        setLoading(false);
                    }
                }}
            ]
        );
    };

    const handleDeleteExpense = async (expenseId) => {
        Alert.alert(
            "Delete Expense",
            "Are you sure you want to delete this expense? This will recalculate all balances.",
            [
                { text: "Cancel", style: "cancel" },
                { text: "Delete", style: "destructive", onPress: async () => {
                    try {
                        setLoading(true);
                        await axios.delete(`https://expenso-zvdm.onrender.com/expense/${expenseId}`, {
                            headers: { Authorization: `Bearer ${token}` }
                        });
                        fetchData();
                    } catch (error) {
                        Alert.alert("Error", "Failed to delete the expense.");
                        setLoading(false);
                    }
                }}
            ]
        );
    };

    const handleEditExpense = (expense) => {
        setDesc(expense.description);
        setAmount(expense.amount.toString());
        setEditingExpenseId(expense._id);
        
        setSplitMode('EXACT');
        const exactValues = {};
        const activeUsers = {};
        expense.splits.forEach(s => {
            const uid = typeof s.user === 'object' ? s.user._id : s.user;
            exactValues[uid] = s.amount.toString();
            activeUsers[uid] = s.amount > 0;
        });
        setSplitValues(exactValues);
        
        group?.members?.forEach(m => {
            if (activeUsers[m.user._id] === undefined) {
                activeUsers[m.user._id] = false;
            }
        });
        setInvolvedUsers(activeUsers);
        
        setIsExpenseModalOpen(true);
    };

    if (loading) {
        return (
            <View className="flex-1" style={{ backgroundColor: theme.bg }}>
                <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
                <Stack.Screen options={{ title: "Loading...", headerRight: () => null }} />
                <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
                    <View className="w-40 h-5 rounded-full mb-4" style={{ backgroundColor: isDark ? '#334155' : '#e2e8f0' }} />
                    <View className="p-4 rounded-2xl border mb-6" style={{ borderColor, backgroundColor: surfaceBg }}>
                        <View className="gap-4">
                            <View className="pb-3 border-b" style={{ borderColor }}>
                                <View className="w-48 h-4 rounded-lg" style={{ backgroundColor: isDark ? '#334155' : '#e2e8f0' }} />
                            </View>
                            <View className="flex-row justify-between p-3 rounded-lg border" style={{ borderColor }}>
                                <View className="w-32 h-3.5 rounded-md" style={{ backgroundColor: isDark ? '#334155' : '#e2e8f0' }} />
                                <View className="w-12 h-3.5 rounded-md" style={{ backgroundColor: isDark ? '#334155' : '#e2e8f0' }} />
                            </View>
                        </View>
                    </View>
                    
                    <View className="w-32 h-5 rounded-full mb-4" style={{ backgroundColor: isDark ? '#334155' : '#e2e8f0' }} />
                    <View className="gap-3">
                        {[1, 2, 3].map((_, i) => (
                            <View key={i} className="flex-row items-center justify-between p-4 rounded-2xl border" style={{ borderColor, backgroundColor: surfaceBg }}>
                                <View className="flex-row items-center gap-3 flex-1">
                                    <View className="w-10 h-10 rounded-full" style={{ backgroundColor: isDark ? '#334155' : '#e2e8f0' }} />
                                    <View className="flex-1 gap-1.5">
                                        <View className="w-[60%] h-3.5 rounded-md" style={{ backgroundColor: isDark ? '#334155' : '#e2e8f0' }} />
                                        <View className="w-[40%] h-3 rounded-md" style={{ backgroundColor: isDark ? '#334155' : '#e2e8f0' }} />
                                    </View>
                                </View>
                                <View className="items-end gap-1.5">
                                    <View className="w-16 h-2.5 rounded-sm" style={{ backgroundColor: isDark ? '#334155' : '#e2e8f0' }} />
                                    <View className="w-10 h-3.5 rounded-md" style={{ backgroundColor: isDark ? '#334155' : '#e2e8f0' }} />
                                </View>
                            </View>
                        ))}
                    </View>
                </ScrollView>
            </View>
        );
    }

    if (!group) {
        return (
            <View className="flex-1 items-center justify-center" style={{ backgroundColor: theme.bg }}>
                <Text className="text-red-500 text-base">Group not found</Text>
            </View>
        );
    }

    if (!isMember) {
        return (
            <View className="flex-1 items-center justify-center p-6" style={{ backgroundColor: theme.bg }}>
                <View className="w-20 h-20 rounded-full items-center justify-center mb-6" style={{ backgroundColor: isDark ? '#1e3a8a33' : '#eff6ff' }}>
                    <Ionicons name="person-add" size={40} color="#2563eb" />
                </View>
                <Text className="text-2xl font-bold mb-2 text-center" style={{ color: theme.text }}>Join {group.name}</Text>
                <Text className="text-sm text-center mb-8" style={{ color: labelColor }}>You have been invited to join this group to share and track expenses!</Text>
                
                <TouchableOpacity onPress={handleJoinGroup} className="bg-blue-600 px-8 py-4 rounded-2xl flex-row items-center gap-2">
                    <Ionicons name="person-add" size={20} color="#fff" />
                    <Text className="text-white text-base font-semibold">Join Group</Text>
                </TouchableOpacity>
                
                <TouchableOpacity onPress={() => router.back()} className="mt-6">
                    <Text className="text-sm" style={{ color: labelColor }}>Back to Dashboard</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const myNetBalance = balances?.netBalances?.[currentUserId] || 0;
    const isCompletelySettled = balances?.simplifiedDebts?.length === 0;
    const myOwedDebts = balances?.simplifiedDebts?.filter(d => d.toId === currentUserId) || [];
    const myOweDebts = balances?.simplifiedDebts?.filter(d => d.fromId === currentUserId) || [];
    const otherDebts = balances?.simplifiedDebts?.filter(d => d.fromId !== currentUserId && d.toId !== currentUserId) || [];

    return (
        <View className="flex-1" style={{ backgroundColor: theme.bg }}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
            
            <Stack.Screen 
                options={{ 
                    title: group.name || "Group name",
                    headerRight: () => (
                        <View className="flex-row gap-2">
                            <TouchableOpacity onPress={handleDeleteGroup} className="w-9 h-9 rounded-xl items-center justify-center" style={{ backgroundColor: isDark ? '#450a0a' : '#fee2e2' }}>
                                <Ionicons name="trash-outline" size={18} color="#ef4444" />
                            </TouchableOpacity>
                            <TouchableOpacity 
                                onPress={() => {
                                    setDesc(''); setAmount(''); setEditingExpenseId(null); setSplitMode('EQUAL'); setSplitValues({});
                                    const allInvolved = {};
                                    group?.members?.forEach(m => allInvolved[m.user._id] = true);
                                    setInvolvedUsers(allInvolved);
                                    setIsExpenseModalOpen(true);
                                }}
                                className="flex-row items-center gap-1 px-3 py-2 rounded-xl bg-blue-600"
                            >
                                <Ionicons name="add" size={18} color="#fff" />
                                <Text className="text-white text-xs font-semibold">Expense</Text>
                            </TouchableOpacity>
                        </View>
                    )
                }} 
            />

            <ScrollView 
                contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.text} />}
            >
                {/* Settlement Summary */}
                <Text className="text-lg font-bold mb-4" style={{ color: theme.text }}>Settlement Summary</Text>
                <View className="p-4 rounded-2xl border mb-6" style={{ borderColor, backgroundColor: surfaceBg }}>
                    {isCompletelySettled ? (
                        <Text className="text-sm text-center py-2" style={{ color: labelColor }}>All settled up! 🎉</Text>
                    ) : (
                        <View className="gap-4">
                            <View className="pb-3 border-b" style={{ borderColor }}>
                                {myNetBalance > 0.01 ? (
                                    <Text className="text-green-600 font-bold text-[15px]">You are owed ₹{myNetBalance.toFixed(2)} overall</Text>
                                ) : myNetBalance < -0.01 ? (
                                    <Text className="text-red-500 font-bold text-[15px]">You owe ₹{Math.abs(myNetBalance).toFixed(2)} overall</Text>
                                ) : (
                                    <Text className="font-bold text-[15px]" style={{ color: labelColor }}>You are settled up</Text>
                                )}
                            </View>
                            
                            {myOwedDebts.length > 0 && (
                                <View className="gap-2">
                                    {myOwedDebts.map((debt, idx) => (
                                        <View key={`owed-${idx}`} className="flex-row justify-between p-3 rounded-lg border" style={{ backgroundColor: isDark ? '#14532d33' : '#f0fdf4', borderColor: isDark ? '#14532d' : '#dcfce7' }}>
                                            <Text className="text-sm" style={{ color: theme.text }}><Text className="font-bold">{debt.from}</Text> owes you</Text>
                                            <Text className="text-green-600 font-bold text-sm">₹{debt.amount.toFixed(2)}</Text>
                                        </View>
                                    ))}
                                </View>
                            )}

                            {myOweDebts.length > 0 && (
                                <View className="gap-2">
                                    {myOweDebts.map((debt, idx) => (
                                        <View key={`owe-${idx}`} className="flex-row justify-between p-3 rounded-lg border" style={{ backgroundColor: isDark ? '#450a0a33' : '#fef2f2', borderColor: isDark ? '#450a0a' : '#fee2e2' }}>
                                            <Text className="text-sm" style={{ color: theme.text }}>You owe <Text className="font-bold">{debt.to}</Text></Text>
                                            <Text className="text-red-500 font-bold text-sm">₹{debt.amount.toFixed(2)}</Text>
                                        </View>
                                    ))}
                                </View>
                            )}
                        </View>
                    )}
                </View>

                {/* Expenses Feed */}
                <Text className="text-lg font-bold mb-4" style={{ color: theme.text }}>Expenses</Text>
                {expenses.length === 0 ? (
                    <View className="items-center justify-center py-10 border border-dashed rounded-2xl" style={{ borderColor }}>
                        <Ionicons name="receipt-outline" size={48} color={labelColor} />
                        <Text className="text-base font-semibold mt-4" style={{ color: theme.text }}>No expenses yet</Text>
                        <Text className="text-sm mt-1" style={{ color: labelColor }}>Add an expense to start splitting!</Text>
                    </View>
                ) : (
                    <View className="gap-3">
                        {expenses.map(exp => {
                            const isPayer = exp.paidBy?._id === currentUserId;
                            const mySplit = exp.splits?.find(s => s.user?._id === currentUserId || s.user === currentUserId);
                            const myShare = mySplit ? mySplit.amount : 0;
                            
                            let userStatus = "Not involved";
                            let statusColor = labelColor;
                            let displayAmount = 0;

                            if (isPayer) {
                                const lentAmount = exp.amount - myShare;
                                if (lentAmount > 0) {
                                    userStatus = "You lent";
                                    statusColor = "#16a34a";
                                    displayAmount = lentAmount;
                                } else {
                                    userStatus = "You paid for yourself";
                                    displayAmount = exp.amount;
                                }
                            } else if (myShare > 0) {
                                userStatus = "You borrowed";
                                statusColor = "#ef4444";
                                displayAmount = myShare;
                            }

                            return (
                                <TouchableOpacity 
                                    key={exp._id}
                                    onPress={() => setSelectedExpense(exp)}
                                    className="flex-row items-center justify-between p-4 rounded-2xl border" style={{ borderColor, backgroundColor: surfaceBg }}
                                >
                                    <View className="flex-row items-center gap-3 flex-1">
                                        <View className="w-10 h-10 rounded-full items-center justify-center" style={{ backgroundColor: isDark ? '#1e3a8a33' : '#eff6ff' }}>
                                            <Ionicons name="receipt-outline" size={20} color="#2563eb" />
                                        </View>
                                        <View className="flex-1 pr-2">
                                            <Text className="text-[15px] font-semibold" style={{ color: theme.text }} numberOfLines={1}>{exp.description}</Text>
                                            <Text className="text-xs mt-0.5" style={{ color: labelColor }}>
                                                {isPayer ? 'You' : (exp.paidBy?.name || 'Someone')} paid <Text className="font-bold">₹{exp.amount.toFixed(2)}</Text>
                                            </Text>
                                        </View>
                                    </View>
                                    <View className="items-end">
                                        <Text className="text-[11px] mb-0.5" style={{ color: labelColor }}>{userStatus}</Text>
                                        {displayAmount > 0 && (
                                            <Text className="text-sm font-bold" style={{ color: statusColor }}>₹{displayAmount.toFixed(2)}</Text>
                                        )}
                                    </View>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}
            </ScrollView>

            {/* Selected Expense Modal */}
            <Modal visible={!!selectedExpense} transparent animationType="fade" onRequestClose={() => setSelectedExpense(null)}>
                <View className="flex-1 justify-center items-center bg-black/60 p-4">
                    <View className="rounded-3xl w-full max-w-[400px] p-6" style={{ backgroundColor: theme.bg }}>
                        <TouchableOpacity onPress={() => setSelectedExpense(null)} className="absolute top-4 right-4 z-10">
                            <Ionicons name="close" size={24} color={labelColor} />
                        </TouchableOpacity>

                        {selectedExpense && (
                            <>
                                <View className="items-center mb-8 mt-2">
                                    <View className="w-16 h-16 rounded-full items-center justify-center mb-4" style={{ backgroundColor: isDark ? '#1e3a8a33' : '#eff6ff' }}>
                                        <Ionicons name="receipt-outline" size={32} color="#2563eb" />
                                    </View>
                                    <Text className="text-2xl font-bold text-center" style={{ color: theme.text }}>{selectedExpense.description}</Text>
                                    <Text className="text-4xl font-bold mt-3" style={{ color: theme.text }}>₹{selectedExpense.amount.toFixed(2)}</Text>
                                    <Text className="text-sm mt-2" style={{ color: labelColor }}>
                                        Added by {selectedExpense.paidBy?.name} on {new Date(selectedExpense.date).toLocaleDateString()}
                                    </Text>
                                </View>

                                <View className="flex-row gap-3 pt-4 border-t" style={{ borderColor }}>
                                    <TouchableOpacity 
                                        onPress={() => {
                                            const exp = selectedExpense;
                                            setSelectedExpense(null);
                                            handleEditExpense(exp);
                                        }}
                                        className="flex-1 py-3.5 rounded-xl items-center flex-row justify-center gap-2" style={{ backgroundColor: surfaceBg }}
                                    >
                                        <Ionicons name="pencil" size={16} color={theme.text} />
                                        <Text className="font-semibold" style={{ color: theme.text }}>Edit</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity 
                                        onPress={() => {
                                            const id = selectedExpense._id;
                                            setSelectedExpense(null);
                                            handleDeleteExpense(id);
                                        }}
                                        className="flex-1 py-3.5 rounded-xl items-center flex-row justify-center gap-2" style={{ backgroundColor: isDark ? '#450a0a' : '#fee2e2' }}
                                    >
                                        <Ionicons name="trash" size={16} color="#ef4444" />
                                        <Text className="font-semibold text-red-500">Delete</Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        )}
                    </View>
                </View>
            </Modal>

            {/* Add Expense Modal */}
            <Modal visible={isExpenseModalOpen} transparent animationType="slide" onRequestClose={() => setIsExpenseModalOpen(false)}>
                <View className="flex-1 justify-end bg-black/50">
                    <View className="rounded-t-3xl p-6 max-h-[90%]" style={{ backgroundColor: theme.bg }}>
                        <View className="flex-row justify-between items-center mb-5">
                            <Text className="text-xl font-bold" style={{ color: theme.text }}>{editingExpenseId ? 'Edit Expense' : 'Add an Expense'}</Text>
                            <TouchableOpacity onPress={() => setIsExpenseModalOpen(false)} className="w-8 h-8 rounded-full items-center justify-center" style={{ backgroundColor: surfaceBg }}>
                                <Ionicons name="close" size={20} color={theme.text} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            <Text className="text-xs font-semibold uppercase mb-2" style={{ color: labelColor }}>Description</Text>
                            <TextInput
                                value={desc}
                                onChangeText={setDesc}
                                placeholder="Dinner, Uber, etc."
                                placeholderTextColor={labelColor}
                                className="border rounded-xl px-4 py-3 text-[15px] mb-4"
                                style={{ borderColor, color: theme.text }}
                            />

                            <Text className="text-xs font-semibold uppercase mb-2" style={{ color: labelColor }}>Amount (₹)</Text>
                            <TextInput
                                value={amount}
                                onChangeText={setAmount}
                                placeholder="0.00"
                                keyboardType="numeric"
                                placeholderTextColor={labelColor}
                                className="border rounded-xl px-4 py-3 text-[15px] mb-4"
                                style={{ borderColor, color: theme.text }}
                            />

                            <Text className="text-xs font-semibold uppercase mb-2" style={{ color: labelColor }}>Split Option</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginBottom: 16 }}>
                                {[
                                    { id: 'EQUAL', label: 'Equally' },
                                    { id: 'EXACT', label: 'Unequally' },
                                    { id: 'PERCENT', label: 'Percent' },
                                    { id: 'SHARE', label: 'Shares' },
                                    { id: 'ADJUST', label: 'Adjust' }
                                ].map(mode => (
                                    <TouchableOpacity 
                                        key={mode.id}
                                        onPress={() => { setSplitMode(mode.id); setSplitValues({}); }} 
                                        className="px-4 py-2 rounded-xl"
                                        style={{ backgroundColor: splitMode === mode.id ? '#2563eb' : surfaceBg }}
                                    >
                                        <Text className="text-xs font-semibold" style={{ color: splitMode === mode.id ? '#fff' : labelColor }}>{mode.label}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>

                            <View className="mb-6 gap-3">
                                {group?.members?.map(m => {
                                    const user = m.user;
                                    const calculatedSplits = getCalculatedSplits();
                                    const userSplit = calculatedSplits.find(s => s.user === user._id);
                                    const calculatedAmount = userSplit ? userSplit.amount : 0;
                                    const isInvolved = involvedUsers[user._id] ?? true;

                                    return (
                                        <View key={user._id} className="flex-row items-center justify-between pb-3 border-b" style={{ borderColor: isDark ? '#444' : '#e5e7eb' }}>
                                            <TouchableOpacity 
                                                onPress={() => setInvolvedUsers({...involvedUsers, [user._id]: !isInvolved})}
                                                className="flex-row items-center gap-3 flex-1"
                                            >
                                                <View className="w-6 h-6 rounded-md border items-center justify-center" style={{ borderColor: isInvolved ? '#2563eb' : labelColor, backgroundColor: isInvolved ? '#2563eb' : 'transparent' }}>
                                                    {isInvolved && <Ionicons name="checkmark" size={16} color="#fff" />}
                                                </View>
                                                <Text className="text-sm font-medium" style={{ color: isInvolved ? theme.text : labelColor, textDecorationLine: isInvolved ? 'none' : 'line-through' }} numberOfLines={1}>
                                                    {user.name || user.email}
                                                </Text>
                                            </TouchableOpacity>

                                            <View className="flex-row items-center gap-3">
                                                {splitMode !== 'EQUAL' && (
                                                    <TextInput 
                                                        editable={isInvolved}
                                                        keyboardType="numeric"
                                                        value={splitValues[user._id] !== undefined ? splitValues[user._id] : ''}
                                                        onChangeText={(val) => setSplitValues({...splitValues, [user._id]: val})}
                                                        placeholder={splitMode === 'PERCENT' ? '0%' : splitMode === 'SHARE' ? '1 sh' : splitMode === 'ADJUST' ? '+10/-5' : '0.00'}
                                                        placeholderTextColor={labelColor}
                                                        className="w-20 p-2 border rounded-lg text-right"
                                                        style={{ borderColor, color: theme.text, opacity: isInvolved ? 1 : 0.4 }}
                                                    />
                                                )}
                                                <Text className="text-sm font-bold w-16 text-right" style={{ color: isInvolved ? theme.text : labelColor }}>
                                                    ₹{calculatedAmount.toFixed(2)}
                                                </Text>
                                            </View>
                                        </View>
                                    );
                                })}
                            </View>

                            <TouchableOpacity onPress={handleAddExpense} className="py-3.5 rounded-xl items-center bg-blue-600 mb-5">
                                <Text className="text-white font-semibold text-[15px]">{editingExpenseId ? 'Update Expense' : 'Save Expense'}</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </View>
    );
}
