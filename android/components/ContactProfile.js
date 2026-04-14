import {
    View, Text, TextInput, Linking, TouchableOpacity,
    Image, Alert, Modal, ScrollView,
    ActivityIndicator, Clipboard, Animated, Platform,
} from 'react-native';
import { useState, useEffect, useRef } from 'react';
import * as Contacts from 'expo-contacts';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import useTheme from '../hooks/useTheme';

const AVATAR_COLORS = ['#7c3aed', '#0891b2', '#16a34a', '#dc2626', '#d97706', '#db2777', '#2563eb', '#059669'];
const getAvatarColor = (name = '') => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
const getInitials = (name = '') => {
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || '?';
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const Avatar = ({ contact, size = 46, fontSize = 15, localImage = null }) => {
    const avatarColor = getAvatarColor(contact.name || '');
    const initials = getInitials(contact.name || '');
    const uri = localImage || (contact.imageAvailable && contact.image?.uri ? contact.image.uri : null);
    if (uri) return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} />;
    return (
        <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: avatarColor, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: 'bold', fontSize }}>{initials}</Text>
        </View>
    );
};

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
        <Animated.View style={{ position: 'absolute', bottom: 24, alignSelf: 'center', backgroundColor: '#1f2937', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, zIndex: 50, opacity }}>
            <Text style={{ color: '#fff', fontSize: 12 }}>{msg}</Text>
        </Animated.View>
    );
    return { show, Toast };
};

const SectionLabel = ({ label, labelColor }) => (
    <Text className="text-xs font-semibold uppercase tracking-wide mt-3 mb-1.5" style={{ color: labelColor }}>{label}</Text>
);

const EmptyField = ({ label, labelColor }) => (
    <Text className="text-sm py-1" style={{ color: labelColor }}>{label}</Text>
);

const EditRow = ({ value, onChange, onRemove, placeholder, keyboardType, theme, labelColor, borderColor, inputBg }) => (
    <View className="flex-row items-center gap-2 mb-2">
        <TextInput
            className="flex-1 rounded-xl px-3 py-2.5 text-sm border"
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
        <Text className="text-sm font-medium text-blue-500">{label}</Text>
    </TouchableOpacity>
);

export default function ContactProfile({ contact, visible, onClose, onSave }) {
    const { theme, isDark } = useTheme();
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
            const rawPhones = contact.phoneNumbers?.map(p => p.number) || [];
            const seen = new Set();
            setPhones(rawPhones.filter(n => {
                const key = n.replace(/\D/g, '').slice(-10);
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            }));
            setEmails(contact.emails?.map(e => e.email) || []);
            setLocalImage(null);
            setEditing(false);
        }
    }, [contact]);

    if (!contact) return null;

    const avatarColor = getAvatarColor(contact.name);

    const callNumber = (n) => Linking.openURL(`tel:${n}`).catch(() => Alert.alert('Error', 'Could not open dialer.'));
    const openWhatsApp = (n) => Linking.openURL(`whatsapp://send?phone=${n.replace(/\D/g, '')}`).catch(() => Alert.alert('WhatsApp not installed'));
    const sendSMS = (n) => Linking.openURL(`sms:${n}`).catch(() => {});
    const sendEmail = (e) => Linking.openURL(`mailto:${e}`).catch(() => {});
    const copyToClipboard = (val) => { Clipboard.setString(val); show('Copied to clipboard'); };

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') return Alert.alert('Permission needed', 'Allow photo library access.');
        const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.8 });
        if (!result.canceled) setLocalImage(result.assets[0].uri);
    };

    const handleSave = async () => {
        if (!name.trim()) return Alert.alert('Validation', 'Name cannot be empty.');
        setSaving(true);
        try {
            const { status } = await Contacts.requestPermissionsAsync();
            if (status !== 'granted') { Alert.alert('Permission Denied', 'Write access required.'); setSaving(false); return; }
            if (Platform.OS === 'android') { await Linking.openURL(`content://contacts/people/${contact.id}`); onClose(); setSaving(false); return; }
            await Contacts.updateContactAsync({
                id: contact.id, name,
                phoneNumbers: phones.filter(p => p.trim()).map(p => ({ number: p, label: 'mobile' })),
                emails: emails.filter(e => e.trim()).map(e => ({ email: e, label: 'work' })),
                ...(localImage ? { image: { uri: localImage } } : {}),
            });
            onSave({ ...contact, name, phoneNumbers: phones.map(p => ({ number: p })), emails: emails.map(e => ({ email: e })), ...(localImage ? { imageAvailable: true, image: { uri: localImage } } : {}) });
            setEditing(false);
            show('Contact updated');
        } catch { Alert.alert('Error', 'Could not update contact.'); }
        finally { setSaving(false); }
    };

    const ActionBtn = ({ icon, label, color, bg, onPress }) => (
        <TouchableOpacity onPress={onPress} className="items-center gap-1.5">
            <View className="w-14 h-14 rounded-full items-center justify-center" style={{ backgroundColor: bg }}>
                <Ionicons name={icon} size={22} color={color} />
            </View>
            <Text className="text-xs" style={{ color: labelColor }}>{label}</Text>
        </TouchableOpacity>
    );

    const IconRow = ({ children, last }) => (
        <View className="flex-row items-center gap-3 py-2" style={{ borderBottomWidth: last ? 0 : 1, borderColor }}>
            {children}
        </View>
    );

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    return (
        <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
            <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' }}>
                <View style={{ backgroundColor: theme.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '92%' }}>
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

                    <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>

                        {/* Avatar */}
                        <View className="items-center pt-4 pb-3">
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
                                        value={name} onChangeText={setName}
                                        placeholder="Full name" placeholderTextColor={labelColor}
                                    />
                                    <Text className="text-xs mt-1.5" style={{ color: labelColor }}>Tap photo to change</Text>
                                </>
                            ) : (
                                <>
                                    <Text className="mt-3.5 text-2xl font-bold" style={{ color: theme.text }}>{contact.name || 'Unknown'}</Text>
                                    {contact.jobTitle || contact.company ? (
                                        <Text className="text-sm mt-1" style={{ color: labelColor }}>
                                            {[contact.jobTitle, contact.company].filter(Boolean).join(' · ')}
                                        </Text>
                                    ) : null}
                                    {phones[0] ? <Text className="text-sm mt-0.5" style={{ color: labelColor }}>{phones[0]}</Text> : null}
                                </>
                            )}
                        </View>

                        {/* Quick actions */}
                        {!editing && phones[0] && (
                            <View className="flex-row justify-center gap-5 pb-4" style={{ borderBottomWidth: 1, borderColor }}>
                                <ActionBtn icon="call" label="Call" color="#2563eb" bg={isDark ? '#1e3a5f' : '#dbeafe'} onPress={() => callNumber(phones[0])} />
                                <ActionBtn icon="logo-whatsapp" label="WhatsApp" color="#25d366" bg={isDark ? '#14532d' : '#dcfce7'} onPress={() => openWhatsApp(phones[0])} />
                                <ActionBtn icon="chatbubble-outline" label="SMS" color="#f97316" bg={isDark ? '#431407' : '#ffedd5'} onPress={() => sendSMS(phones[0])} />
                                {emails[0] ? <ActionBtn icon="mail-outline" label="Email" color="#d97706" bg={isDark ? '#451a03' : '#fef3c7'} onPress={() => sendEmail(emails[0])} /> : null}
                            </View>
                        )}

                        <View className="px-5">
                            {/* Phones */}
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
                                    <IconRow key={i} last={i === phones.length - 1}>
                                        <View className="w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: surfaceBg }}>
                                            <Ionicons name="call-outline" size={17} color={labelColor} />
                                        </View>
                                        <View className="flex-1">
                                            <Text className="text-sm font-medium" style={{ color: theme.text }}>{p}</Text>
                                            <Text className="text-xs mt-0.5" style={{ color: labelColor }}>{contact.phoneNumbers?.[i]?.label || 'mobile'}</Text>
                                        </View>
                                        <View className="flex-row gap-2">
                                            <TouchableOpacity onPress={() => callNumber(p)} className="w-8 h-8 rounded-full items-center justify-center" style={{ backgroundColor: isDark ? '#1e3a5f' : '#dbeafe' }}>
                                                <Ionicons name="call" size={15} color="#2563eb" />
                                            </TouchableOpacity>
                                            <TouchableOpacity onPress={() => openWhatsApp(p)} className="w-8 h-8 rounded-full items-center justify-center" style={{ backgroundColor: isDark ? '#14532d' : '#dcfce7' }}>
                                                <Ionicons name="logo-whatsapp" size={15} color="#25d366" />
                                            </TouchableOpacity>
                                            <TouchableOpacity onPress={() => copyToClipboard(p)} className="w-8 h-8 rounded-full items-center justify-center" style={{ backgroundColor: isDark ? '#2d1f4e' : '#f3e8ff' }}>
                                                <Ionicons name="copy-outline" size={15} color="#9333ea" />
                                            </TouchableOpacity>
                                        </View>
                                    </IconRow>
                                ))
                            }
                            {editing && <AddFieldButton label="Add phone" onPress={() => setPhones(p => [...p, ''])} />}

                            {/* Emails */}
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
                                    <IconRow key={i} last={i === emails.length - 1}>
                                        <View className="w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: surfaceBg }}>
                                            <Ionicons name="mail-outline" size={17} color={labelColor} />
                                        </View>
                                        <View className="flex-1">
                                            <Text className="text-sm font-medium" style={{ color: theme.text }}>{e}</Text>
                                            <Text className="text-xs mt-0.5" style={{ color: labelColor }}>{contact.emails?.[i]?.label || 'email'}</Text>
                                        </View>
                                        <View className="flex-row gap-2">
                                            <TouchableOpacity onPress={() => sendEmail(e)} className="w-8 h-8 rounded-full items-center justify-center" style={{ backgroundColor: isDark ? '#451a03' : '#fef3c7' }}>
                                                <Ionicons name="send-outline" size={15} color="#d97706" />
                                            </TouchableOpacity>
                                            <TouchableOpacity onPress={() => copyToClipboard(e)} className="w-8 h-8 rounded-full items-center justify-center" style={{ backgroundColor: isDark ? '#2d1f4e' : '#f3e8ff' }}>
                                                <Ionicons name="copy-outline" size={15} color="#9333ea" />
                                            </TouchableOpacity>
                                        </View>
                                    </IconRow>
                                ))
                            }
                            {editing && <AddFieldButton label="Add email" onPress={() => setEmails(e => [...e, ''])} />}

                            {/* Birthday */}
                            {contact.birthday && (() => {
                                const b = contact.birthday;
                                const dobStr = b.day && b.month ? `${b.day} ${months[(b.month ?? 1) - 1]}${b.year ? ` ${b.year}` : ''}` : null;
                                return dobStr ? (
                                    <>
                                        <SectionLabel label="Birthday" labelColor={labelColor} />
                                        <IconRow last>
                                            <View className="w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: surfaceBg }}>
                                                <Ionicons name="gift-outline" size={17} color={labelColor} />
                                            </View>
                                            <Text className="text-sm font-medium" style={{ color: theme.text }}>{dobStr}</Text>
                                        </IconRow>
                                    </>
                                ) : null;
                            })()}

                            {/* Organization */}
                            {(contact.company || contact.jobTitle || contact.department) && (
                                <>
                                    <SectionLabel label="Organization" labelColor={labelColor} />
                                    <IconRow last>
                                        <View className="w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: surfaceBg }}>
                                            <Ionicons name="business-outline" size={17} color={labelColor} />
                                        </View>
                                        <View className="flex-1">
                                            {contact.company ? <Text className="text-sm font-medium" style={{ color: theme.text }}>{contact.company}</Text> : null}
                                            {contact.jobTitle ? <Text className="text-xs mt-0.5" style={{ color: labelColor }}>{contact.jobTitle}</Text> : null}
                                            {contact.department ? <Text className="text-xs" style={{ color: labelColor }}>{contact.department}</Text> : null}
                                        </View>
                                    </IconRow>
                                </>
                            )}

                            {/* Addresses */}
                            {contact.addresses?.length > 0 && (
                                <>
                                    <SectionLabel label="Addresses" labelColor={labelColor} />
                                    {contact.addresses.map((a, i) => {
                                        const parts = [a.street, a.city, a.region, a.postalCode, a.country].filter(Boolean);
                                        return parts.length > 0 ? (
                                            <IconRow key={i} last={i === contact.addresses.length - 1}>
                                                <View className="w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: surfaceBg }}>
                                                    <Ionicons name="location-outline" size={17} color={labelColor} />
                                                </View>
                                                <View className="flex-1">
                                                    <Text className="text-sm font-medium" style={{ color: theme.text }}>{parts.join(', ')}</Text>
                                                    {a.label ? <Text className="text-xs mt-0.5" style={{ color: labelColor }}>{a.label}</Text> : null}
                                                </View>
                                            </IconRow>
                                        ) : null;
                                    })}
                                </>
                            )}

                            {/* Note */}
                            {contact.note ? (
                                <>
                                    <SectionLabel label="Note" labelColor={labelColor} />
                                    <IconRow last>
                                        <View className="w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: surfaceBg }}>
                                            <Ionicons name="document-text-outline" size={17} color={labelColor} />
                                        </View>
                                        <Text className="text-sm flex-1" style={{ color: theme.text, lineHeight: 20 }}>{contact.note}</Text>
                                    </IconRow>
                                </>
                            ) : null}
                        </View>
                    </ScrollView>
                </View>
                <View style={{ height: 34, backgroundColor: theme.bg }} />
            </View>
        </Modal>
    );
}
