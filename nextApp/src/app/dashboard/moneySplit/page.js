"use client";

import React, { useState, useEffect } from 'react'
import PageHeader from '@/components/PageHeader'
import { Plus, X, Plane, Home, Heart, MoreHorizontal, Users, ArrowRight, Lock } from 'lucide-react'
import axios from 'axios'
import Link from 'next/link'
import { getToken, removeToken } from '@/app/lib/auth'
import { useSession, signOut } from 'next-auth/react'
import { MoneySplitSkeleton } from '@/components/Skeleton'

export default function Page() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [enableDates, setEnableDates] = useState(false);
    const [selectedType, setSelectedType] = useState('Trip');
    
    // Form States
    const [groupName, setGroupName] = useState('');
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState('');
    
    // Data States
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const { data: session, status } = useSession();
    const isAuthed = status === 'authenticated' || !!getToken();
    
    const getHeaders = () => {
        const token = getToken();
        return { headers: { Authorization: `Bearer ${session?.appToken || token}` } };
    };

    const fetchGroups = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/groups`, getHeaders());
            if (res.data && res.data.groups) {
                setGroups(res.data.groups);
            }
        } catch (error) {
            console.error("Failed to fetch groups:", error);
            if (error.response?.status === 401) {
                console.error("Token invalid. Please log in again.");
                // We won't forcefully redirect to avoid infinite loops, but we'll clear local token
                removeToken();
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (status === 'loading') return;
        if (isAuthed) {
            fetchGroups();
        } else {
            setLoading(false);
        }
    }, [status, session, isAuthed]);

    const handleCreateGroup = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                name: groupName,
                type: selectedType,
                members: [] // You can add logic to select members later
            };
            if (enableDates) {
                payload.startDate = startDate;
                payload.endDate = endDate;
            }

            await axios.post(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/group`, payload, getHeaders());
            
            // Reset form and close modal
            setGroupName('');
            setIsModalOpen(false);
            
            // Refresh groups
            fetchGroups();
        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Unknown error";
            console.error("Failed to create group:", error.response?.data || error);
            alert("Failed to create group: " + errorMsg);
        }
    };

    const getTypeIcon = (typeStr) => {
        switch(typeStr) {
            case 'Trip': return <Plane className="w-5 h-5" />;
            case 'Home': return <Home className="w-5 h-5" />;
            case 'Couple': return <Heart className="w-5 h-5" />;
            default: return <MoreHorizontal className="w-5 h-5" />;
        }
    }

    return (
        <div className="">
            {/* Header */}
            <PageHeader title="Money Split">
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-90 shadow-xs cursor-pointer"
                    style={{ background: 'var(--text)', color: 'var(--bg)' }}
                >
                    <Plus className="w-4 h-4" />
                    Create a New Group
                </button>
            </PageHeader>

            {!isAuthed ? (
                <div className="flex flex-col items-center justify-center py-24 gap-4" style={{ color: 'var(--text-muted)' }}>
                    <div className="w-16 h-16 rounded-full flex items-center justify-center border" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                        <Lock size={30} style={{ color: 'var(--text-muted)' }} />
                    </div>
                    <p className="text-lg font-semibold" style={{ color: 'var(--text)' }}>Please login to use Money Split</p>
                    <Link href="/login" className="px-5 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 shadow-xs" style={{ background: 'var(--text)', color: 'var(--bg)' }}>Go to Login</Link>
                </div>
            ) : (
                <div className="mt-8 px-2 lg:px-6 ">
                    <h2 className="text-xl font-bold mb-6" style={{ color: 'var(--text)' }}>Your Groups</h2>
                
                {loading ? (
                    <MoneySplitSkeleton />
                ) : groups.length === 0 ? (
                    <div className="text-center py-12 rounded-2xl border border-dashed" style={{ borderColor: 'var(--border)' }}>
                        <Users className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium" style={{ color: 'var(--text)' }}>No groups yet</h3>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Create a group to start splitting expenses</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {groups.map(group => (
                            <Link href={`/dashboard/moneySplit/${group._id}`} key={group._id} className="block group">
                                <div 
                                    className="p-5 rounded-2xl border transition-all hover:shadow-lg hover:-translate-y-1"
                                    style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center">
                                                {getTypeIcon(group.type)}
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-lg" style={{ color: 'var(--text)' }}>{group.name}</h3>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    {group.members?.length || 0} members
                                                </p>
                                            </div>
                                        </div>
                                        <ArrowRight className="w-5 h-5 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:translate-x-1" />
                                    </div>
                                    
                                    <div className="pt-4 mt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-gray-500 dark:text-gray-400">Total Group Spending</span>
                                            <span className="font-bold text-lg text-red-500 dark:text-red-400">₹{(group.totalSpent || 0).toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
            )}

            {/* Create New group Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div 
                        className="rounded-2xl shadow-xl w-full max-w-md p-6 relative border"
                        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                    >
                        <button 
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        
                        <h2 className="text-2xl font-semibold mb-6" style={{ color: 'var(--text)' }}>Create New Group</h2>
                        
                        <form onSubmit={handleCreateGroup} className="space-y-4">
                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Group Name</label>
                                <input 
                                    type="text" 
                                    required
                                    value={groupName}
                                    onChange={(e) => setGroupName(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all dark:bg-gray-700 dark:text-white"
                                    placeholder="Enter group name"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Type</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {[
                                        { id: 'Trip', icon: Plane },
                                        { id: 'Home', icon: Home },
                                        { id: 'Couple', icon: Heart },
                                        { id: 'Other', icon: MoreHorizontal }
                                    ].map((type) => (
                                        <button
                                            key={type.id}
                                            type="button"
                                            onClick={() => setSelectedType(type.id)}
                                            className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                                                selectedType === type.id 
                                                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' 
                                                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 text-gray-500 dark:text-gray-400'
                                            }`}
                                        >
                                            <type.icon className="w-5 h-5 mb-1" />
                                            <span className="text-xs font-medium">{type.id}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-1">
                                <div className="flex items-center justify-between mb-2">
                                    <label className="block text-sm font-medium" style={{ color: 'var(--text)' }}>Add Dates</label>
                                    <button 
                                        type="button" 
                                        onClick={() => setEnableDates(!enableDates)}
                                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 dark:focus:ring-offset-gray-800 ${enableDates ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                                    >
                                        <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${enableDates ? 'translate-x-4' : 'translate-x-1'}`} />
                                    </button>
                                </div>
                                <div className={`grid grid-cols-2 gap-4 transition-opacity ${enableDates ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                                    <div className="space-y-1">
                                        <label className="block text-xs text-gray-500 dark:text-gray-400">Start</label>
                                        <input 
                                            type="date" 
                                            value={startDate}
                                            onChange={(e) => setStartDate(e.target.value)}
                                            disabled={!enableDates}
                                            required={enableDates}
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all dark:bg-gray-700 dark:text-white text-sm disabled:opacity-75 disabled:cursor-not-allowed"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="block text-xs text-gray-500 dark:text-gray-400">End</label>
                                        <input 
                                            type="date" 
                                            value={endDate}
                                            onChange={(e) => setEndDate(e.target.value)}
                                            disabled={!enableDates}
                                            required={enableDates}
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all dark:bg-gray-700 dark:text-white text-sm disabled:opacity-75 disabled:cursor-not-allowed"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4 flex justify-end gap-3">
                                <button 
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 dark:text-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit"
                                    className="px-4 py-2 text-sm font-semibold rounded-lg transition-all hover:opacity-90 shadow-xs cursor-pointer"
                                    style={{ background: 'var(--text)', color: 'var(--bg)' }}
                                >
                                    Create Group
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
