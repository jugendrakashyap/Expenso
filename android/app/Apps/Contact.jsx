import {
    View, Text, TextInput, FlatList, Linking, TouchableOpacity,
    Image, BackHandler, Alert, StatusBar, Modal, ScrollView,
    ActivityIndicator, SectionList, Clipboard, Animated, Dimensions, Platform,
} from 'react-native';
import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import * as Contacts from 'expo-contacts';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import useTheme from '../../hooks/useTheme';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const AVATAR_COLORS = ['#7c3aed', '#0891b2', '#16a34a', '#dc2626', '#d97706', '#db2777', '#2563eb', '#059669'];
const getAvatarColor = (name = '') => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
const getInitials = (name = '') => {
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || '?';
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const PAGE_SIZE = 20;

// ─── Avatar ───────────────────────────────────────────────────────────────────
const Avatar = ({ contact, size = 46, fontSize = 15, localImage = null }) => {
    const avatarColor = getAvatarColor(contact.name || '');
    const initials = getInitials(contact.name || '');
    const uri = localImage || (contact.imageAvailable && contact.image?.uri ? contact.image.uri : null);
    if (uri) {
        return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} />;
    }
    return (
        <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: avatarColor }} className="items-center justify-center">
            <Text className="text-white font-bold" style={{ fontSize }}>{initials}</Text>
        </View>
    );
};

// ─── Toast ────────────────────────────────────────────────────────────────────
const useToast = () => {
    const opacity = useRef(new Animated.Value(0)).current;
    const [msg, setMsg] = useState('');
    const show = (text) => {
        setMsg(text);
        Animated.sequence([
            Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
            Animated.delay(1500),
            Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
        ]).start();
    };
    const Toast = () => (
        <Animated.View className="absolute bottom-6 self-center bg-gray-800 px-4 py-2 rounded-full z-50" style={{ opacity }}>
            <Text className="text-white text-xs">{msg}</Text>
        </Animated.View>
    );
    return { show, Toast };
};

// ─── Sub-components ───────────────────────────────────────────────────────────
const SectionLabel = ({ label, labelColor }) => (
    <Text className="text-xs font-semibold uppercase tracking-wide mt-5 mb-2" style={{ color: labelColor }}>{label}</Text>
);

const EmptyField = ({ label, labelColor }) => (
    <Text className="text-sm py-1" style={{ color: labelColor }}>{label}</Text>
);

const InfoRow = ({ value, icon, subLabel, onPress, onLongPress, theme, labelColor, borderColor, surfaceBg }) => (
    <TouchableOpacity
        onPress={onPress}
        onLongPress={onLongPress}
        className="flex-row items-center gap-3 py-3"
        style={{ borderBottomWidth: 1, borderColor }}
    >
        <View className="w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: surfaceBg }}>
            <Ionicons name={icon} size={17} color={labelColor} />
        </View>
        <View className="flex-1">
            <Text className="text-sm" style={{ color: theme.text }}>{value}</Text>
            {subLabel ? <Text className="text-xs mt-0.5" style={{ color: labelColor }}>{subLabel}</Text> : null}
        </View>
        <Ionicons name="copy-outline" size={14} color={labelColor} />
    </TouchableOpacity>
);

const EditRow = ({ value, onChange, onRemove, placeholder, keyboardType, theme, labelColor, borderColor, inputBg }) => (
    <View className="flex-row items-center gap-2 mb-2">
        <TextInput
            className="flex-1 border rounded-xl px-3 py-2.5 text-sm"
            style={{ borderColor, color: theme.text, backgroundColor: inputBg }}
            value={value}
            onChangeText={onChange}
            placeholder={placeholder}
            placeholderTextColor={labelColor}
            keyboardType={keyboardType}
        />
        <TouchableOpacity onPress={onRemove} className="w-9 h-9 rounded-full items-center justify-center bg-red-100">
            <Ionicons name="trash-outline" size={16} color="#dc2626" />
        </TouchableOpacity>
    </View>
);

const AddFieldButton = ({ label, onPress }) => (
    <TouchableOpacity onPress={onPress} className="flex-row items-center gap-2 py-2.5">
        <Ionicons name="add-circle-outline" size={20} color="#3b82f6" />
        <Text className="text-blue-500 text-sm font-medium">{label}</Text>
    </TouchableOpacity>
);

// ─── Profile Modal ────────────────────────────────────────────────────────────
const ContactProfileModal = ({ contact, visible, onClose, onSave, isDark, theme }) => {
    const borderColor = isDark ? '#333' : '#e5e7eb';
    const labelColor = isDark ? '#9ca3af' : '#6b7280';
    const surfaceBg = isDark ? '#2a2a2a' : '#f3f4f6';
    const inputBg = isDark ? '#1e1e1e' : '#fff';
    const { show, Toast } = useToast();

    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [name, setName] = useState('');
    const [phones, setPhones] = useState([]);
    const [emails, setEmails] = useState([]);
    const [localImage, setLocalImage] = useState(null);

    useEffect(() => {
        if (contact) {
            setName(contact.name || '');
            setPhones(contact.phoneNumbers?.map(p => p.number) || []);
            setEmails(contact.emails?.map(e => e.email) || []);
            setLocalImage(null);
            setEditing(false);
        }
    }, [contact]);

    if (!contact) return null;

    const primaryPhone = phones[0];
    const avatarColor = getAvatarColor(contact.name);

    const callNumber = (n) => Linking.openURL(`tel:${n}`).catch(() => Alert.alert('Error', 'Could not open dialer.'));
    const openWhatsApp = (n) => Linking.openURL(`whatsapp://send?phone=${n.replace(/\D/g, '')}`).catch(() => Alert.alert('WhatsApp not installed'));
    const sendSMS = (n) => Linking.openURL(`sms:${n}`).catch(() => {});
    const sendEmail = (e) => Linking.openURL(`mailto:${e}`).catch(() => {});
    const copyToClipboard = (val) => { Clipboard.setString(val); show('Copied to clipboard'); };

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') return Alert.alert('Permission needed', 'Allow photo library access to change picture.');
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true, aspect: [1, 1], quality: 0.8,
        });
        if (!result.canceled) setLocalImage(result.assets[0].uri);
    };

    const handleSave = async () => {
        if (!name.trim()) return Alert.alert('Validation', 'Name cannot be empty.');
        setSaving(true);
        try {
            const { status } = await Contacts.requestPermissionsAsync();
            if (status !== 'granted') { Alert.alert('Permission Denied', 'Write access to contacts is required.'); setSaving(false); return; }
            if (Platform.OS === 'android') {
                await Linking.openURL(`content://contacts/people/${contact.id}`);
                onClose(); setSaving(false); return;
            }
            await Contacts.updateContactAsync({
                id: contact.id, name,
                phoneNumbers: phones.filter(p => p.trim()).map(p => ({ number: p, label: 'mobile' })),
                emails: emails.filter(e => e.trim()).map(e => ({ email: e, label: 'work' })),
                ...(localImage ? { image: { uri: localImage } } : {}),
            });
            onSave({ ...contact, name, phoneNumbers: phones.map(p => ({ number: p })), emails: emails.map(e => ({ email: e })), ...(localImage ? { imageAvailable: true, image: { uri: localImage } } : {}) });
            setEditing(false);
            show('Contact updated');
        } catch {
            Alert.alert('Error', 'Could not update contact.');
        } finally {
            setSaving(false);
        }
    };

    const ActionBtn = ({ icon, label, color, bg, onPress }) => (
        <TouchableOpacity onPress={onPress} className="items-center gap-1.5">
            <View className="w-14 h-14 rounded-full items-center justify-center" style={{ backgroundColor: bg }}>
                <Ionicons name={icon} size={22} color={color} />
            </View>
            <Text className="text-xs" style={{ color: labelColor }}>{label}</Text>
        </TouchableOpacity>
    );

    return (
        <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
            <View className="flex-1 justify-end" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
                <View style={{ height: SCREEN_HEIGHT * 0.88, backgroundColor: theme.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24 }}>
                    <Toast />

                    {/* Handle */}
                    <View className="items-center pt-3">
                        <View className="w-10 h-1 rounded-full bg-gray-500" />
                    </View>

                    {/* Header */}
                    <View className="flex-row justify-between items-center px-5 py-3.5" style={{ borderBottomWidth: 1, borderColor }}>
                        <TouchableOpacity onPress={onClose} className="w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: surfaceBg }}>
                            <Ionicons name="close" size={18} color={theme.text} />
                        </TouchableOpacity>
                        <Text className="text-base font-bold" style={{ color: theme.text }}>
                            {editing ? (Platform.OS === 'android' ? 'Edit in Contacts' : 'Edit Contact') : 'Profile'}
                        </Text>
                        {editing ? (
                            <TouchableOpacity onPress={handleSave} disabled={saving} className="px-4 py-1.5 rounded-xl bg-green-600">
                                {saving ? <ActivityIndicator size="small" color="#fff" /> : <Text className="text-white font-semibold text-sm">Save</Text>}
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity onPress={() => setEditing(true)} className="w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: isDark ? '#1e3a5f' : '#dbeafe' }}>
                                <Ionicons name="pencil-outline" size={16} color="#3b82f6" />
                            </TouchableOpacity>
                        )}
                    </View>

                    <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

                        {/* Avatar hero */}
                        <View className="items-center pt-7 pb-5">
                            <TouchableOpacity onPress={editing ? pickImage : undefined} activeOpacity={editing ? 0.7 : 1}>
                                <View className="p-0.5 rounded-full" style={{ borderWidth: 2, borderColor: avatarColor }}>
                                    <Avatar contact={contact} size={88} fontSize={30} localImage={localImage} />
                                </View>
                                {editing && (
                                    <View className="absolute bottom-0.5 right-0.5 w-7 h-7 rounded-full bg-blue-500 items-center justify-center" style={{ borderWidth: 2, borderColor: theme.bg }}>
                                        <Ionicons name="camera" size={14} color="#fff" />
                                    </View>
                                )}
                            </TouchableOpacity>

                            {editing ? (
                                <>
                                    <TextInput
                                        className="mt-3.5 text-xl font-bold text-center pb-1"
                                        style={{ color: theme.text, borderBottomWidth: 2, borderColor: '#3b82f6', minWidth: 180 }}
                                        value={name}
                                        onChangeText={setName}
                                        placeholder="Full name"
                                        placeholderTextColor={labelColor}
                                    />
                                    <Text className="text-xs mt-1.5" style={{ color: labelColor }}>Tap photo to change</Text>
                                </>
                            ) : (
                                <>
                                    <Text className="mt-3.5 text-2xl font-bold" style={{ color: theme.text }}>{contact.name || 'Unknown'}</Text>
                                    {primaryPhone ? <Text className="text-sm mt-1" style={{ color: labelColor }}>{primaryPhone}</Text> : null}
                                </>
                            )}
                        </View>

                        {/* Quick actions */}
                        {!editing && primaryPhone ? (
                            <View className="flex-row justify-center gap-6 pb-6" style={{ borderBottomWidth: 1, borderColor }}>
                                <ActionBtn icon="call" label="Call" color="#16a34a" bg={isDark ? '#14532d' : '#dcfce7'} onPress={() => callNumber(primaryPhone)} />
                                <ActionBtn icon="logo-whatsapp" label="WhatsApp" color="#16a34a" bg={isDark ? '#14532d' : '#dcfce7'} onPress={() => openWhatsApp(primaryPhone)} />
                                <ActionBtn icon="chatbubble-outline" label="SMS" color="#2563eb" bg={isDark ? '#1e3a5f' : '#dbeafe'} onPress={() => sendSMS(primaryPhone)} />
                                {emails[0] ? <ActionBtn icon="mail-outline" label="Email" color="#d97706" bg={isDark ? '#451a03' : '#fef3c7'} onPress={() => sendEmail(emails[0])} /> : null}
                            </View>
                        ) : null}

                        <View className="px-5">
                            <SectionLabel label="Phone Numbers" labelColor={labelColor} />
                            {phones.length === 0 && !editing
                                ? <EmptyField label="No phone number" labelColor={labelColor} />
                                : phones.map((p, i) => editing ? (
                                    <EditRow key={i} value={p}
                                        onChange={(v) => setPhones(arr => arr.map((x, idx) => idx === i ? v : x))}
                                        onRemove={() => setPhones(arr => arr.filter((_, idx) => idx !== i))}
                                        placeholder="Phone number" keyboardType="phone-pad"
                                        theme={theme} labelColor={labelColor} borderColor={borderColor} inputBg={inputBg}
                                    />
                                ) : (
                                    <InfoRow key={i} value={p} icon="call-outline" subLabel="mobile"
                                        onPress={() => callNumber(p)} onLongPress={() => copyToClipboard(p)}
                                        theme={theme} labelColor={labelColor} borderColor={borderColor} surfaceBg={surfaceBg}
                                    />
                                ))
                            }
                            {editing && <AddFieldButton label="Add phone" onPress={() => setPhones(p => [...p, ''])} />}

                            <SectionLabel label="Email Addresses" labelColor={labelColor} />
                            {emails.length === 0 && !editing
                                ? <EmptyField label="No email address" labelColor={labelColor} />
                                : emails.map((e, i) => editing ? (
                                    <EditRow key={i} value={e}
                                        onChange={(v) => setEmails(arr => arr.map((x, idx) => idx === i ? v : x))}
                                        onRemove={() => setEmails(arr => arr.filter((_, idx) => idx !== i))}
                                        placeholder="Email address" keyboardType="email-address"
                                        theme={theme} labelColor={labelColor} borderColor={borderColor} inputBg={inputBg}
                                    />
                                ) : (
                                    <InfoRow key={i} value={e} icon="mail-outline" subLabel="email"
                                        onPress={() => sendEmail(e)} onLongPress={() => copyToClipboard(e)}
                                        theme={theme} labelColor={labelColor} borderColor={borderColor} surfaceBg={surfaceBg}
                                    />
                                ))
                            }
                            {editing && <AddFieldButton label="Add email" onPress={() => setEmails(e => [...e, ''])} />}
                        </View>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

// ─── Main Screen ──────────────────────────────────────────────────────────────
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
                if (status !== 'granted') { Alert.alert('Permission Denied', 'Cannot access contacts.'); return; }
                const { data } = await Contacts.getContactsAsync({
                    fields: [Contacts.Fields.PhoneNumbers, Contacts.Fields.Emails, Contacts.Fields.Name, Contacts.Fields.Image],
                });
                setContacts([...data].sort((a, b) => (a.name || '').localeCompare(b.name || '')));
            } catch { Alert.alert('Error', 'Could not load contacts.'); }
            finally { setLoading(false); }
        })();
    }, []);

    useEffect(() => {
        const bh = BackHandler.addEventListener('hardwareBackPress', () => { router.replace('/(tabs)/Dashboard'); return true; });
        return () => bh.remove();
    }, []);

    const sections = useMemo(() => {
        const source = search.trim()
            ? contacts.filter(c => (c.name || '').toLowerCase().includes(search.toLowerCase()))
            : contacts.slice(0, page * PAGE_SIZE);
        const map = {};
        source.forEach(c => {
            const letter = (c.name?.[0] || '#').toUpperCase();
            const key = /[A-Z]/.test(letter) ? letter : '#';
            if (!map[key]) map[key] = [];
            map[key].push(c);
        });
        return Object.keys(map).sort().map(k => ({ title: k, data: map[k] }));
    }, [contacts, search, page]);

    const letters = useMemo(() => sections.map(s => s.title), [sections]);

    const scrollToLetter = (letter) => {
        const idx = sections.findIndex(s => s.title === letter);
        if (idx !== -1) listRef.current?.scrollToLocation({ sectionIndex: idx, itemIndex: 0, animated: true });
    };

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
                <Ionicons name="chevron-forward" size={15} color={labelColor} />
            </TouchableOpacity>
        );
    }, [theme, borderColor, labelColor]);

    const renderSectionHeader = useCallback(({ section }) => (
        <View className="px-4 py-1.5" style={{ backgroundColor: isDark ? '#181818' : '#f3f4f6' }}>
            <Text className="text-xs font-bold" style={{ color: labelColor }}>{section.title}</Text>
        </View>
    ), [isDark, labelColor]);

    const totalVisible = sections.reduce((s, sec) => s + sec.data.length, 0);

    return (
        <View className="flex-1" style={{ backgroundColor: theme.bg }}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

            <ContactProfileModal
                contact={selectedContact}
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                onSave={handleSave}
                isDark={isDark}
                theme={theme}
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
                    {search.trim() ? `${totalVisible} result${totalVisible !== 1 ? 's' : ''}` : `${contacts.length} contacts`}
                </Text>
            </View>

            {loading ? (
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#3b82f6" />
                    <Text className="text-sm mt-2.5" style={{ color: labelColor }}>Loading contacts...</Text>
                </View>
            ) : sections.length === 0 ? (
                <View className="flex-1 items-center justify-center">
                    <Ionicons name="search-outline" size={40} color={labelColor} />
                    <Text className="text-sm mt-2.5" style={{ color: labelColor }}>No contacts found</Text>
                </View>
            ) : (
                <View className="flex-1 flex-row">
                    <SectionList
                        ref={listRef}
                        className="flex-1"
                        sections={sections}
                        keyExtractor={(item) => item.id}
                        renderItem={renderItem}
                        renderSectionHeader={renderSectionHeader}
                        onEndReached={loadMore}
                        onEndReachedThreshold={0.4}
                        contentContainerStyle={{ paddingBottom: 80 }}
                        stickySectionHeadersEnabled
                        initialNumToRender={20}
                        maxToRenderPerBatch={20}
                        windowSize={10}
                    />
                </View>
            )}
        </View>
    );
};

export default Contact;
