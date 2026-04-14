import {
    View, Text, TextInput, FlatList, Linking, TouchableOpacity,
    Image, BackHandler, Alert, StatusBar, ActivityIndicator,
} from 'react-native';
import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import * as Contacts from 'expo-contacts';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import useTheme from '../../hooks/useTheme';
import ContactProfile from '../../components/ContactProfile';

const AVATAR_COLORS = ['#7c3aed', '#0891b2', '#16a34a', '#dc2626', '#d97706', '#db2777', '#2563eb', '#059669'];
const getAvatarColor = (name = '') => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
const getInitials = (name = '') => {
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || '?';
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const PAGE_SIZE = 20;

const Avatar = ({ contact, size = 46, fontSize = 15 }) => {
    const avatarColor = getAvatarColor(contact.name || '');
    const initials = getInitials(contact.name || '');
    const uri = contact.imageAvailable && contact.image?.uri ? contact.image.uri : null;
    if (uri) return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} />;
    return (
        <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: avatarColor, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: 'bold', fontSize }}>{initials}</Text>
        </View>
    );
};

const Contact = () => {
    const { theme, isDark } = useTheme();
    const [contacts, setContacts] = useState([]);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [selectedContact, setSelectedContact] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const listRef = useRef(null);

    const borderColor = isDark ? '#333' : '#e5e7eb';
    const labelColor = isDark ? '#9ca3af' : '#6b7280';
    const surfaceBg = isDark ? '#272727' : '#f3f4f6';

    useEffect(() => {
        (async () => {
            try {
                const { status } = await Contacts.requestPermissionsAsync();
                if (status !== 'granted') { Alert.alert('Permission Denied', 'Cannot access contacts.'); setLoading(false); return; }
                const { data } = await Contacts.getContactsAsync({
                    fields: [
                        Contacts.Fields.PhoneNumbers,
                        Contacts.Fields.Emails,
                        Contacts.Fields.Name,
                        Contacts.Fields.Image,
                        Contacts.Fields.Birthday,
                        Contacts.Fields.Addresses,
                        Contacts.Fields.Organization,
                        Contacts.Fields.JobTitle,
                        Contacts.Fields.Note,
                    ].filter(Boolean),
                });
                const shuffled = [...data];
                for (let i = shuffled.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
                }
                setContacts(shuffled);
            } catch (e) {
                console.error('Contacts error:', e);
                Alert.alert('Error', e?.message || 'Could not load contacts.');
            } finally { setLoading(false); }
        })();
    }, []);

    useEffect(() => {
        const bh = BackHandler.addEventListener('hardwareBackPress', () => { router.replace('/(tabs)/Dashboard'); return true; });
        return () => bh.remove();
    }, []);

    const filteredContacts = useMemo(() =>
        search.trim()
            ? contacts.filter(c => (c.name || '').toLowerCase().includes(search.toLowerCase()))
            : contacts.slice(0, page * PAGE_SIZE)
        , [contacts, search, page]);

    const loadMore = useCallback(() => {
        if (search.trim()) return;
        if (page * PAGE_SIZE < contacts.length) setPage(p => p + 1);
    }, [page, contacts.length, search]);

    const handleSave = (updated) => {
        setContacts(prev => prev.map(c => c.id === updated.id ? { ...c, ...updated } : c));
        setSelectedContact(updated);
    };

    const renderItem = useCallback(({ item }) => {
        const phone = item.phoneNumbers?.[0]?.number;
        return (
            <TouchableOpacity
                onPress={() => { setSelectedContact(item); setModalVisible(true); }}
                className="flex-row items-center py-2.5 px-4"
                style={{ borderBottomWidth: 1, borderColor }}
                activeOpacity={0.7}
            >
                <Avatar contact={item} size={44} fontSize={14} />
                <View className="flex-1 ml-3">
                    <Text className="font-semibold text-sm" style={{ color: theme.text }} numberOfLines={1}>{item.name || 'Unknown'}</Text>
                    {phone ? <Text className="text-xs mt-0.5" style={{ color: labelColor }}>{phone}</Text> : null}
                </View>
                {phone ? (
                    <View className="flex-row gap-2">
                        <TouchableOpacity
                            onPress={() => Linking.openURL(`tel:${phone}`).catch(() => {})}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                            className="w-9 h-9 rounded-full items-center justify-center"
                            style={{ backgroundColor: isDark ? '#1e3a5f' : '#dbeafe' }}
                        >
                            <Ionicons name="call" size={16} color="#2563eb" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => Linking.openURL(`whatsapp://send?phone=${phone.replace(/\D/g, '')}`).catch(() => Alert.alert('WhatsApp not installed'))}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                            className="w-9 h-9 rounded-full items-center justify-center"
                            style={{ backgroundColor: isDark ? '#14532d' : '#dcfce7' }}
                        >
                            <Ionicons name="logo-whatsapp" size={16} color="#16a34a" />
                        </TouchableOpacity>
                    </View>
                ) : <Ionicons name="chevron-forward" size={15} color={labelColor} />}
            </TouchableOpacity>
        );
    }, [theme, borderColor, labelColor, isDark]);

    return (
        <View style={{ flex: 1, backgroundColor: theme.bg }}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

            <ContactProfile
                contact={selectedContact}
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                onSave={handleSave}
            />

            {/* Search */}
            <View className="px-3 pt-3 pb-1.5">
                <View className="flex-row items-center gap-2.5 px-3 rounded-xl border" style={{ borderColor, backgroundColor: surfaceBg }}>
                    <Ionicons name="search-outline" size={16} color={labelColor} />
                    <TextInput
                        className="flex-1 py-2.5 text-sm"
                        style={{ color: theme.text }}
                        placeholder="Search contacts..."
                        placeholderTextColor={labelColor}
                        value={search}
                        onChangeText={(t) => { setSearch(t); setPage(1); }}
                    />
                    {search ? (
                        <TouchableOpacity onPress={() => setSearch('')}>
                            <Ionicons name="close-circle" size={16} color={labelColor} />
                        </TouchableOpacity>
                    ) : null}
                </View>
                <Text className="text-xs mt-1.5 ml-0.5" style={{ color: labelColor }}>
                    {search.trim() ? `${filteredContacts.length} result${filteredContacts.length !== 1 ? 's' : ''}` : `${contacts.length} contacts`}
                </Text>
            </View>

            {loading ? (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                    <ActivityIndicator size="large" color="#3b82f6" />
                    <Text style={{ color: labelColor, fontSize: 14, marginTop: 10 }}>Loading contacts...</Text>
                </View>
            ) : filteredContacts.length === 0 ? (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="search-outline" size={40} color={labelColor} />
                    <Text style={{ color: labelColor, fontSize: 14, marginTop: 10 }}>No contacts found</Text>
                </View>
            ) : (
                <FlatList
                    ref={listRef}
                    data={filteredContacts}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    onEndReached={loadMore}
                    onEndReachedThreshold={0.4}
                    contentContainerStyle={{ paddingBottom: 80 }}
                    initialNumToRender={20}
                    maxToRenderPerBatch={20}
                    windowSize={10}
                />
            )}
        </View>
    );
};

export default Contact;
