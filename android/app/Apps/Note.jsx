import { View, Text, TouchableOpacity, ScrollView, RefreshControl, TextInput, Modal, Alert, ActivityIndicator } from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useSelector } from 'react-redux';
import useTheme from '../../hooks/useTheme';

const API_URL = 'https://expenso-zvdm.onrender.com';

const Note = () => {
    const { theme, isDark } = useTheme();
    const { token } = useSelector((state) => state.auth);
    
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [saving, setSaving] = useState(false);

    // Modal state
    const [modalMode, setModalMode] = useState(null); // 'view', 'edit', 'create', null
    const [selectedNote, setSelectedNote] = useState(null);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');

    const borderColor = isDark ? '#333' : '#e5e7eb';
    const labelColor = isDark ? '#9ca3af' : '#6b7280';
    const surfaceBg = isDark ? '#272727' : '#f9fafb';

    const fetchNotes = useCallback(async (showLoader = true) => {
        try {
            if (showLoader) setLoading(true);
            const res = await axios.get(`${API_URL}/notes`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotes(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            if (showLoader) setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchNotes();
    }, [fetchNotes]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchNotes(false);
        setRefreshing(false);
    }, [fetchNotes]);

    const openNote = (note) => {
        setSelectedNote(note);
        setTitle(note.title);
        setContent(note.content);
        setModalMode('view');
    };

    const closeHandle = () => {
        setTitle('');
        setContent('');
        setSelectedNote(null);
        setModalMode(null);
    };

    const deleteHandle = async () => {
        if (!selectedNote) return;
        Alert.alert(
            "Delete Note",
            "Are you sure you want to delete this note?",
            [
                { text: "Cancel", style: "cancel" },
                { 
                    text: "Delete", 
                    style: "destructive",
                    onPress: async () => {
                        try {
                            setSaving(true);
                            await axios.delete(`${API_URL}/note/${selectedNote._id}`, {
                                headers: { Authorization: `Bearer ${token}` }
                            });
                            await fetchNotes(false);
                            closeHandle();
                        } catch (error) {
                            console.error(error);
                        } finally {
                            setSaving(false);
                        }
                    }
                }
            ]
        );
    };

    const saveHandle = async () => {
        try {
            setSaving(true);
            const finalTitle = title.trim() ? title : 'Untitled Note';

            if (modalMode === 'edit' && selectedNote) {
                await axios.put(`${API_URL}/note/${selectedNote._id}`, {
                    title: finalTitle,
                    content
                }, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else if (modalMode === 'create') {
                await axios.post(`${API_URL}/note`, {
                    title: finalTitle,
                    content
                }, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }

            await fetchNotes(false);
            closeHandle();
        } catch (error) {
            console.error(error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <View className="flex-1" style={{ backgroundColor: theme.bg }}>
            {loading ? (
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#2563eb" />
                </View>
            ) : (
                <ScrollView 
                    contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.text} />}
                >
                    {notes.length === 0 ? (
                        <View className="items-center justify-center py-20 border border-dashed rounded-2xl" style={{ borderColor }}>
                            <Ionicons name="document-text-outline" size={64} color={labelColor} />
                            <Text className="text-lg font-semibold mt-4" style={{ color: theme.text }}>No notes yet</Text>
                            <Text className="text-sm mt-2 text-center px-8" style={{ color: labelColor }}>Tap the + button below to create your first note.</Text>
                        </View>
                    ) : (
                        <View className="flex-row flex-wrap justify-between gap-y-4">
                            {notes.map((note) => (
                                <TouchableOpacity
                                    key={note._id}
                                    onPress={() => openNote(note)}
                                    className="w-[48%] p-4 rounded-2xl border"
                                    style={{ backgroundColor: surfaceBg, borderColor }}
                                >
                                    <Text className="text-base font-bold mb-2" style={{ color: theme.text }} numberOfLines={2}>
                                        {note.title}
                                    </Text>
                                    <Text className="text-xs leading-relaxed" style={{ color: labelColor }} numberOfLines={6}>
                                        {note.content}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </ScrollView>
            )}

            {/* Floating Action Button */}
            <TouchableOpacity 
                onPress={() => setModalMode('create')}
                className="absolute bottom-6 right-6 w-14 h-14 rounded-full items-center justify-center bg-blue-600 shadow-lg"
            >
                <Ionicons name="add" size={30} color="#ffffff" />
            </TouchableOpacity>

            {/* Note Modal */}
            <Modal visible={!!modalMode} transparent animationType="slide" onRequestClose={closeHandle}>
                <View className="flex-1 justify-end bg-black/60">
                    <View className="rounded-t-3xl p-6 h-[85%]" style={{ backgroundColor: theme.bg }}>
                        <View className="flex-row justify-between items-start mb-6 border-b pb-4" style={{ borderColor }}>
                            {modalMode === 'view' ? (
                                <Text className="text-2xl font-bold flex-1 mr-4" style={{ color: theme.text }}>{title}</Text>
                            ) : (
                                <TextInput
                                    value={title}
                                    onChangeText={setTitle}
                                    placeholder="Title"
                                    placeholderTextColor={labelColor}
                                    multiline
                                    className="text-2xl font-bold flex-1 mr-4 p-0 leading-tight"
                                    style={{ color: theme.text }}
                                />
                            )}
                            <TouchableOpacity onPress={closeHandle} className="w-8 h-8 rounded-full items-center justify-center mt-1" style={{ backgroundColor: surfaceBg }}>
                                <Ionicons name="close" size={20} color={theme.text} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView className="flex-1 mb-6" showsVerticalScrollIndicator={false}>
                            {modalMode === 'view' ? (
                                <Text className="text-base leading-relaxed" style={{ color: theme.text }}>
                                    {content}
                                </Text>
                            ) : (
                                <TextInput
                                    value={content}
                                    onChangeText={setContent}
                                    placeholder="Type your note here..."
                                    placeholderTextColor={labelColor}
                                    multiline
                                    textAlignVertical="top"
                                    className="text-base leading-relaxed min-h-[200px]"
                                    style={{ color: theme.text }}
                                />
                            )}
                        </ScrollView>

                        <View className="flex-row gap-3 pt-4 border-t" style={{ borderColor }}>
                            {modalMode === 'view' ? (
                                <>
                                    <TouchableOpacity 
                                        onPress={() => setModalMode('edit')}
                                        className="flex-[2] py-4 rounded-xl items-center flex-row justify-center gap-2 bg-blue-600"
                                    >
                                        <Ionicons name="pencil" size={18} color="#fff" />
                                        <Text className="text-white font-semibold text-base">Edit</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity 
                                        onPress={deleteHandle}
                                        className="flex-1 py-4 rounded-xl items-center flex-row justify-center gap-2"
                                        style={{ backgroundColor: isDark ? '#450a0a' : '#fee2e2' }}
                                    >
                                        <Ionicons name="trash" size={18} color="#ef4444" />
                                    </TouchableOpacity>
                                </>
                            ) : (
                                <>
                                    <TouchableOpacity 
                                        onPress={() => modalMode === 'edit' ? setModalMode('view') : closeHandle()}
                                        className="flex-1 py-4 rounded-xl items-center"
                                        style={{ backgroundColor: surfaceBg }}
                                    >
                                        <Text className="font-semibold text-base" style={{ color: theme.text }}>Cancel</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity 
                                        onPress={saveHandle}
                                        disabled={saving}
                                        className={`flex-[2] py-4 rounded-xl items-center ${saving ? 'opacity-50' : ''} bg-green-600`}
                                    >
                                        <Text className="text-white font-semibold text-base">
                                            {saving ? 'Saving...' : 'Save Note'}
                                        </Text>
                                    </TouchableOpacity>
                                </>
                            )}
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

export default Note;