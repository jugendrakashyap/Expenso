"use client";

import React, { useState, useEffect, use } from 'react';
import PageHeader from '@/components/PageHeader';
import { ArrowLeft, Plus, Receipt, IndianRupee, X, Share2, UserPlus, Trash2, Pencil } from 'lucide-react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getToken, removeToken } from '@/app/lib/auth';
import { useSession, signOut } from 'next-auth/react';
import { MoneySplitGroupSkeleton } from '@/components/Skeleton';

export default function GroupPage({ params }) {
    const { groupId } = use(params);
    const router = useRouter();

    const [group, setGroup] = useState(null);
    const [isMember, setIsMember] = useState(false);
    const [currentUserId, setCurrentUserId] = useState(null);
    const [expenses, setExpenses] = useState([]);
    const [balances, setBalances] = useState(null);
    const [loading, setLoading] = useState(true);
    const { data: session, status } = useSession();

    const getHeaders = () => {
        const token = getToken();
        return { headers: { Authorization: `Bearer ${session?.appToken || token}` } };
    };

    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [editingExpenseId, setEditingExpenseId] = useState(null);
    const [desc, setDesc] = useState('');
    const [amount, setAmount] = useState('');
    
    // Split States
    const [splitMode, setSplitMode] = useState('EQUAL'); // EQUAL, EXACT, PERCENT, SHARE, ADJUST
    const [splitValues, setSplitValues] = useState({});
    const [involvedUsers, setInvolvedUsers] = useState({});

    const fetchData = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/group/${groupId}`, getHeaders());
            setGroup(res.data.group);
            setIsMember(res.data.isMember);

            // Only fetch expenses and balances if they are a member
            if (res.data.isMember) {
                const expRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/group/${groupId}/expenses`, getHeaders());
                setExpenses(expRes.data.expenses);
                if (expRes.data.currentUserId) setCurrentUserId(expRes.data.currentUserId);
                
                const balRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/group/${groupId}/balances`, getHeaders());
                setBalances(balRes.data);
            }

        } catch (error) {
            console.error("Error fetching group details:", error);
            if (error.response?.status === 401) {
                console.error("Token invalid. Please log in again.");
                removeToken();
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (status === 'loading') return;
        if (groupId) fetchData();
    }, [groupId, status, session]);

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

        // Handle rounding drift by allocating remainder to the first active person
        const activeSplits = finalSplits.filter(s => involvedUsers[s.user] ?? true);
        if (activeSplits.length > 0 && splitMode !== 'EXACT') {
            const currentTotal = finalSplits.reduce((acc, curr) => acc + curr.amount, 0);
            if (Math.abs(currentTotal - totalAmount) > 0.001) {
                activeSplits[0].amount += (totalAmount - currentTotal);
            }
        }

        // Round all to 2 decimals
        finalSplits.forEach(s => s.amount = Math.round(s.amount * 100) / 100);
        
        // Final sanity check for rounding drift
        if (activeSplits.length > 0 && splitMode !== 'EXACT') {
            const roundedTotal = finalSplits.reduce((acc, curr) => acc + curr.amount, 0);
            if (Math.abs(roundedTotal - totalAmount) > 0.001) {
                 activeSplits[0].amount += (totalAmount - roundedTotal);
                 activeSplits[0].amount = Math.round(activeSplits[0].amount * 100) / 100;
            }
        }

        // Only return splits for involved users (or those with >0 amount to be safe)
        return finalSplits.filter(s => s.amount > 0 || (involvedUsers[s.user] ?? true));
    };

    const handleAddExpense = async (e) => {
        e.preventDefault();

        const totalAmount = parseFloat(amount);
        if (!desc || isNaN(totalAmount) || totalAmount <= 0) {
            alert("Please enter a valid description and amount");
            return;
        }

        const splits = getCalculatedSplits();

        if (splits.length === 0) {
            alert("No members in group yet to split with!");
            return;
        }

        // Validation
        if (splitMode === 'EXACT') {
            const totalSplits = splits.reduce((acc, curr) => acc + curr.amount, 0);
            if (Math.abs(totalSplits - totalAmount) > 0.01) {
                alert(`Exact amounts must sum up to the total! (Currently ₹${totalSplits.toFixed(2)} / ₹${totalAmount.toFixed(2)})`);
                return;
            }
        } else if (splitMode === 'PERCENT') {
            const totalPercent = group.members.reduce((acc, m) => acc + (parseFloat(splitValues[m.user._id]) || 0), 0);
            if (Math.abs(totalPercent - 100) > 0.01) {
                alert(`Percentages must sum up to 100%! (Currently ${totalPercent.toFixed(2)}%)`);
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
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
            
            if (editingExpenseId) {
                await axios.put(`${apiUrl}/expense/${editingExpenseId}`, payload, getHeaders());
            } else {
                await axios.post(`${apiUrl}/expense`, payload, getHeaders());
            }
            
            setDesc('');
            setAmount('');
            setEditingExpenseId(null);
            setIsExpenseModalOpen(false);

            fetchData(); // Refresh data
        } catch (error) {
            console.error("Failed to add expense:", error);
            alert("Failed to add expense");
        }
    };

    const handleShareLink = () => {
        const url = window.location.href;
        navigator.clipboard.writeText(url);
        alert("Invite link copied to clipboard! Share this with your friends so they can join.");
    };

    const handleJoinGroup = async () => {
        try {
            setLoading(true);
            await axios.post(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/group/${groupId}/join`, {}, getHeaders());
            fetchData(); // Refreshes everything and sets isMember to true
        } catch (error) {
            console.error("Failed to join group:", error);
            alert("Failed to join the group.");
            setLoading(false);
        }
    };

    const handleDeleteGroup = async () => {
        if (!window.confirm("Are you sure you want to delete this group? All expenses will be permanently deleted. This cannot be undone.")) {
            return;
        }
        try {
            setLoading(true);
            await axios.delete(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/group/${groupId}`, getHeaders());
            router.push('/dashboard/moneySplit');
        } catch (error) {
            console.error("Failed to delete group:", error);
            if (error.response?.status === 403) {
                alert("You do not have permission to delete this group. Only the creator can delete it.");
            } else {
                alert("Failed to delete the group.");
            }
            setLoading(false);
        }
    };

    const handleDeleteExpense = async (expenseId) => {
        if (!window.confirm("Are you sure you want to delete this expense? This will recalculate all balances.")) {
            return;
        }
        try {
            setLoading(true);
            await axios.delete(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/expense/${expenseId}`, getHeaders());
            fetchData(); // Refreshes expenses and balances
        } catch (error) {
            console.error("Failed to delete expense:", error);
            alert("Failed to delete the expense.");
            setLoading(false);
        }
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
            exactValues[uid] = s.amount;
            activeUsers[uid] = s.amount > 0;
        });
        setSplitValues(exactValues);
        
        // If a group member wasn't in the splits array at all, they are not involved
        group?.members?.forEach(m => {
            if (activeUsers[m.user._id] === undefined) {
                activeUsers[m.user._id] = false;
            }
        });
        setInvolvedUsers(activeUsers);
        
        setIsExpenseModalOpen(true);
    };

    if (loading) {
        return <MoneySplitGroupSkeleton />;
    }

    if (!group) {
        return <div className="p-8 text-center text-red-500">Group not found</div>;
    }

    if (!isMember) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] p-4 text-center">
                <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-6 text-blue-600">
                    <UserPlus className="w-10 h-10" />
                </div>
                <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text)' }}>Join {group.name}</h1>
                <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md">
                    You have been invited to join this group to share and track expenses!
                </p>
                <button
                    onClick={handleJoinGroup}
                    className="px-8 py-3 rounded-xl font-semibold shadow-md transition-all flex items-center gap-2 hover:opacity-90 cursor-pointer"
                    style={{ background: 'var(--text)', color: 'var(--bg)' }}
                >
                    <UserPlus className="w-5 h-5" />
                    Join Group
                </button>
                <Link href="/dashboard/moneySplit" className="mt-6 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                    Back to Dashboard
                </Link>
            </div>
        );
    }

    return (
        <div className="">
            <PageHeader title={
                <div className="flex items-center gap-3">
                    <Link href="/dashboard/moneySplit" className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    {group.name}
                </div>
            }>
                <div className="flex gap-2">
                    <button
                        onClick={handleDeleteGroup}
                        className="flex items-center gap-2 px-3 lg:px-4 py-2 rounded-lg bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 text-sm transition-colors cursor-pointer"
                        title="Delete Group"
                    >
                        <Trash2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Delete</span>
                    </button>
                    <button
                        onClick={handleShareLink}
                        className="flex items-center gap-2 px-3 lg:px-4 py-2 rounded-lg border text-sm transition-colors hover:opacity-75 cursor-pointer"
                        style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                    >
                        <Share2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Share Link</span>
                    </button>
                    <button
                        onClick={() => {
                            setDesc('');
                            setAmount('');
                            setEditingExpenseId(null);
                            setSplitMode('EQUAL');
                            setSplitValues({});
                            const allInvolved = {};
                            group?.members?.forEach(m => allInvolved[m.user._id] = true);
                            setInvolvedUsers(allInvolved);
                            setIsExpenseModalOpen(true);
                        }}
                        className="flex items-center gap-2 px-3 lg:px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-90 shadow-xs cursor-pointer"
                        style={{ background: 'var(--text)', color: 'var(--bg)' }}
                    >
                        <Plus className="w-4 h-4" />
                        <span className="hidden sm:inline">Add Expense</span>
                    </button>
                </div>
            </PageHeader>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8 px-2 lg:px-6">
                {/* Left Column: Expenses Feed */}
                <div className="lg:col-span-2 space-y-4">
                    <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text)' }}>Expenses</h2>

                    {expenses.length === 0 ? (
                        <div className="text-center py-12 rounded-2xl border border-dashed" style={{ borderColor: 'var(--border)' }}>
                            <Receipt className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                            <h3 className="text-lg font-medium" style={{ color: 'var(--text)' }}>No expenses yet</h3>
                            <p className="text-gray-500 dark:text-gray-400 mt-1">Add an expense to start splitting!</p>
                        </div>
                    ) : (
                        expenses.map(exp => {
                            const isPayer = exp.paidBy?._id === currentUserId;
                            const mySplit = exp.splits?.find(s => s.user?._id === currentUserId || s.user === currentUserId);
                            const myShare = mySplit ? mySplit.amount : 0;
                            
                            let userStatus = "Not involved";
                            let statusColor = "text-gray-500";
                            let displayAmount = 0;

                            if (isPayer) {
                                const lentAmount = exp.amount - myShare;
                                if (lentAmount > 0) {
                                    userStatus = "You lent";
                                    statusColor = "text-green-500";
                                    displayAmount = lentAmount;
                                } else {
                                    userStatus = "You paid for yourself";
                                    displayAmount = exp.amount;
                                }
                            } else if (myShare > 0) {
                                userStatus = "You borrowed";
                                statusColor = "text-red-500";
                                displayAmount = myShare;
                            }

                            return (
                                <div 
                                    key={exp._id} 
                                    onClick={() => setSelectedExpense(exp)}
                                    className="flex items-center justify-between p-4 rounded-xl border cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors" 
                                    style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center">
                                            <Receipt className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h4 className="font-medium" style={{ color: 'var(--text)' }}>{exp.description}</h4>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                {isPayer ? 'You' : (exp.paidBy?.name || exp.paidBy?.email || 'Someone')} paid <span className="font-medium">₹{exp.amount.toFixed(2)}</span> • {new Date(exp.date).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right flex flex-col justify-between items-end gap-2">
                                        <div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{userStatus}</p>
                                            {displayAmount > 0 && (
                                                <p className={`font-bold ${statusColor}`}>
                                                    ₹{displayAmount.toFixed(2)}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Right Column: Balances & Simplification */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text)' }}>Settlement Summary</h2>
                    <div className="p-5 rounded-2xl border" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                        
                        {(() => {
                            if (!balances) return <p className="text-sm text-gray-500 text-center py-4">Loading balances...</p>;
                            
                            const myNetBalance = balances.netBalances?.[currentUserId] || 0;
                            const isCompletelySettled = balances.simplifiedDebts?.length === 0;
                            
                            if (isCompletelySettled) {
                                return <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">All settled up! 🎉</p>;
                            }

                            // Filter debts relevant to me
                            const myOwedDebts = balances.simplifiedDebts.filter(d => d.toId === currentUserId);
                            const myOweDebts = balances.simplifiedDebts.filter(d => d.fromId === currentUserId);
                            const otherDebts = balances.simplifiedDebts.filter(d => d.fromId !== currentUserId && d.toId !== currentUserId);

                            return (
                                <div className="space-y-4">
                                    <div className="pb-3 border-b border-gray-100 dark:border-gray-800">
                                        {myNetBalance > 0.01 ? (
                                            <p className="font-bold text-green-600">You are owed ₹{myNetBalance.toFixed(2)} overall</p>
                                        ) : myNetBalance < -0.01 ? (
                                            <p className="font-bold text-red-600">You owe ₹{Math.abs(myNetBalance).toFixed(2)} overall</p>
                                        ) : (
                                            <p className="font-bold text-gray-600 dark:text-gray-400">You are settled up</p>
                                        )}
                                    </div>

                                    {myOwedDebts.length > 0 && (
                                        <div className="space-y-2">
                                            {myOwedDebts.map((debt, idx) => (
                                                <div key={`owed-${idx}`} className="flex items-center justify-between text-sm p-3 bg-green-50 dark:bg-green-900/10 rounded-lg border border-green-100 dark:border-green-900/30">
                                                    <span className="text-gray-700 dark:text-gray-300">
                                                        <strong>{debt.from}</strong> owes you
                                                    </span>
                                                    <span className="font-bold text-green-600">₹{debt.amount.toFixed(2)}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {myOweDebts.length > 0 && (
                                        <div className="space-y-2">
                                            {myOweDebts.map((debt, idx) => (
                                                <div key={`owe-${idx}`} className="flex items-center justify-between text-sm p-3 bg-red-50 dark:bg-red-900/10 rounded-lg border border-red-100 dark:border-red-900/30">
                                                    <span className="text-gray-700 dark:text-gray-300">
                                                        You owe <strong>{debt.to}</strong>
                                                    </span>
                                                    <span className="font-bold text-red-600">₹{debt.amount.toFixed(2)}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    
                                    {otherDebts.length > 0 && (
                                        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                                            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Other Group Balances</h3>
                                            <div className="space-y-2">
                                                {otherDebts.map((debt, idx) => (
                                                    <div key={`other-${idx}`} className="flex items-center justify-between text-xs p-2 text-gray-500 dark:text-gray-400">
                                                        <span><strong>{debt.from}</strong> owes <strong>{debt.to}</strong></span>
                                                        <span>₹{debt.amount.toFixed(2)}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })()}
                    </div>
                </div>
            </div>

            {/* Add Expense Modal */}
            {isExpenseModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div
                        className="rounded-2xl shadow-xl w-full max-w-md p-6 relative border"
                        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                    >
                        <button
                            type="button"
                            onClick={() => {
                                setIsExpenseModalOpen(false);
                                setEditingExpenseId(null);
                            }}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <h2 className="text-2xl font-semibold mb-6" style={{ color: 'var(--text)' }}>{editingExpenseId ? 'Edit Expense' : 'Add an Expense'}</h2>

                        <form onSubmit={handleAddExpense} className="space-y-4">
                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                                <input
                                    type="text"
                                    required
                                    value={desc}
                                    onChange={(e) => setDesc(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all dark:bg-gray-700 dark:text-white"
                                    placeholder="Dinner, Uber, etc."
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Amount (₹)</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <IndianRupee className="h-4 w-4 text-gray-400" />
                                    </div>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        className="w-full pl-10 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all dark:bg-gray-700 dark:text-white"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            {/* Split Options UI */}
                            <div className="pt-2 pb-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Split Option</label>
                                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                                    {[
                                        { id: 'EQUAL', label: 'Equally' },
                                        { id: 'EXACT', label: 'Unequally' },
                                        { id: 'PERCENT', label: 'Percent' },
                                        { id: 'SHARE', label: 'Shares' },
                                        { id: 'ADJUST', label: 'Adjust' }
                                    ].map(mode => (
                                        <button 
                                            key={mode.id}
                                            type="button" 
                                            onClick={() => { setSplitMode(mode.id); setSplitValues({}); }} 
                                            className={`px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${splitMode === mode.id ? 'shadow-xs' : 'hover:opacity-75'}`}
                                            style={splitMode === mode.id ? { background: 'var(--text)', color: 'var(--bg)' } : { background: 'var(--surface-muted)', color: 'var(--text-muted)' }}
                                        >
                                            {mode.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Split Details List */}
                            <div className="max-h-48 overflow-y-auto space-y-2 pr-2">
                                {group && group.members && group.members.map(m => {
                                    const user = m.user;
                                    const calculatedSplits = getCalculatedSplits();
                                    const userSplit = calculatedSplits.find(s => s.user === user._id);
                                    const calculatedAmount = userSplit ? userSplit.amount : 0;
                                    const isInvolved = involvedUsers[user._id] ?? true;
                                    
                                    return (
                                        <div key={user._id} className="flex items-center justify-between text-sm py-1 border-b border-gray-100 dark:border-gray-800 last:border-0">
                                            <div className="flex items-center gap-3 w-2/5 pr-2">
                                                <div 
                                                    onClick={() => setInvolvedUsers({...involvedUsers, [user._id]: !isInvolved})}
                                                    className={`w-5 h-5 rounded border flex-shrink-0 flex items-center justify-center cursor-pointer transition-colors ${isInvolved ? 'border-transparent' : 'border-gray-300 dark:border-gray-600'}`}
                                                    style={isInvolved ? { background: 'var(--text)', borderColor: 'var(--text)' } : { background: 'var(--surface)' }}
                                                >
                                                    {isInvolved && <svg className="w-3 h-3" style={{ color: 'var(--bg)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                                </div>
                                                <span className={`truncate font-medium transition-colors ${!isInvolved ? 'text-gray-400 dark:text-gray-500 line-through' : ''}`} style={{ color: isInvolved ? 'var(--text)' : undefined }}>
                                                    {user.name || user.email}
                                                </span>
                                            </div>
                                            
                                            {splitMode !== 'EQUAL' && (
                                                <input 
                                                    type="number" 
                                                    step="any"
                                                    disabled={!isInvolved}
                                                    value={splitValues[user._id] !== undefined ? splitValues[user._id] : ''}
                                                    onChange={(e) => setSplitValues({...splitValues, [user._id]: e.target.value})}
                                                    placeholder={splitMode === 'PERCENT' ? '0%' : splitMode === 'SHARE' ? '1 share' : splitMode === 'ADJUST' ? '+10 / -5' : '0.00'}
                                                    className={`w-1/3 p-1.5 text-right border rounded focus:bg-white focus:ring-1 focus:ring-neutral-400 focus:outline-none transition-all dark:bg-gray-800 dark:border-gray-700 dark:text-white ${!isInvolved ? 'opacity-30 cursor-not-allowed bg-gray-100' : 'bg-gray-50'}`}
                                                />
                                            )}
                                            
                                            <span className={`text-right font-bold w-1/4 ${splitMode === 'EQUAL' ? 'w-3/5' : ''} ${!isInvolved ? 'text-gray-300 dark:text-gray-600' : 'text-gray-600 dark:text-gray-300'}`}>
                                                ₹{calculatedAmount.toFixed(2)}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 dark:border-gray-800 mt-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsExpenseModalOpen(false);
                                        setEditingExpenseId(null);
                                    }}
                                    className="px-4 py-2 text-sm font-medium border rounded-lg transition-colors hover:opacity-75 cursor-pointer"
                                    style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 text-sm font-semibold rounded-lg transition-all hover:opacity-90 shadow-xs cursor-pointer"
                                    style={{ background: 'var(--text)', color: 'var(--bg)' }}
                                >
                                    {editingExpenseId ? 'Update Expense' : 'Save Expense'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Selected Expense Modal */}
            {selectedExpense && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50" onClick={(e) => { if(e.target===e.currentTarget) setSelectedExpense(null); }}>
                    <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-md p-6 relative shadow-2xl">
                        <button 
                            onClick={() => setSelectedExpense(null)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                        >
                            <X className="w-6 h-6" />
                        </button>
                        
                        <div className="flex flex-col items-center mb-8 mt-2">
                            <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center mb-4">
                                <Receipt className="w-8 h-8" />
                            </div>
                            <h2 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>{selectedExpense.description}</h2>
                            <p className="text-4xl font-bold text-gray-900 dark:text-white mt-3">
                                ₹{selectedExpense.amount.toFixed(2)}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                                Added by {selectedExpense.paidBy?.name || selectedExpense.paidBy?.email} on {new Date(selectedExpense.date).toLocaleDateString()}
                            </p>
                        </div>

                        <div className="flex gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                            <button
                                onClick={() => {
                                    const exp = selectedExpense;
                                    setSelectedExpense(null);
                                    handleEditExpense(exp);
                                }}
                                className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl font-medium transition-colors flex justify-center items-center gap-2"
                            >
                                <Pencil className="w-4 h-4" /> Edit
                            </button>
                            <button
                                onClick={() => {
                                    const id = selectedExpense._id;
                                    setSelectedExpense(null);
                                    handleDeleteExpense(id);
                                }}
                                className="flex-1 py-3 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 rounded-xl font-medium transition-colors flex justify-center items-center gap-2"
                            >
                                <Trash2 className="w-4 h-4" /> Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
