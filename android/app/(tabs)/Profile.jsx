import React from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    ScrollView,
    Switch,
    StatusBar,
    Linking,
    Alert,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import useTheme from '../../hooks/useTheme';
import { toggleTheme } from '../../redux/themeSlice';
import { logout } from '../../redux/authSlice';

const DEFAULT_PROFILE = {
    name: 'Jugendra Kashyap',
    dob: '15/07/2006',
    age: '19',
    phone: '+91 <phone number>',
    gmail: '<email>',
    outlook: '<email>',
    uid: '24BTCSE079',
    role: 'Full Stack Developer',
    education: 'B.Tech - CSE',
    socials: [
        {
            platform: 'GitHub',
            handle: '@jugendrakashyap',
            url: 'https://github.com/jugendrakashyap',
            icon: 'logo-github',
            iconColor: '#24292e',
            darkIconColor: '#f0f6fc',
        },
        {
            platform: 'LinkedIn',
            handle: '@jugendrakashyap',
            url: 'https://linkedin.com/in/jugendrakashyap',
            icon: 'logo-linkedin',
            iconColor: '#0a66c2',
            darkIconColor: '#0a66c2',
        },
        {
            platform: 'Instagram',
            handle: '@iamjugendra',
            url: 'https://instagram.com/iamjugendra',
            icon: 'logo-instagram',
            iconColor: '#e1306c',
            darkIconColor: '#e1306c',
        },
        {
            platform: 'Facebook',
            handle: '@iamjugendra',
            url: 'https://facebook.com/iamjugendra',
            icon: 'logo-facebook',
            iconColor: '#1877f2',
            darkIconColor: '#1877f2',
        },
    ],
};

const Profile = () => {
    const router = useRouter();
    const dispatch = useDispatch();
    const { theme, isDark } = useTheme();
    const authUser = useSelector((state) => state.auth?.user);

    // Profile values (fallback to Jugendra's details)
    const displayName = authUser?.name || DEFAULT_PROFILE.name;
    const displayEmail = authUser?.email || DEFAULT_PROFILE.gmail;
    const displayPhone = authUser?.phone || DEFAULT_PROFILE.phone;
    const avatarUri = authUser?.avatar;

    const surfaceBg = isDark ? '#272727' : '#f9fafb';
    const cardBg = isDark ? '#1e1e1e' : '#ffffff';
    const borderColor = isDark ? '#333333' : '#e5e7eb';
    const mutedColor = theme['text-muted'] || (isDark ? '#9ca3af' : '#6b7280');

    const handleOpenURL = async (url) => {
        try {
            const supported = await Linking.canOpenURL(url);
            if (supported) {
                await Linking.openURL(url);
            } else {
                Alert.alert('Unable to Open', `Cannot open link: ${url}`);
            }
        } catch (err) {
            Alert.alert('Error', err?.message || 'Could not open URL');
        }
    };

    const handleCallPhone = () => {
        const cleanNumber = displayPhone.replace(/\s+/g, '');
        Alert.alert('Contact', `Call ${displayPhone}?`, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Call',
                onPress: () => handleOpenURL(`tel:${cleanNumber}`),
            },
        ]);
    };

    const handleEmail = (emailAddress) => {
        handleOpenURL(`mailto:${emailAddress}`);
    };

    const handleLogout = () => {
        Alert.alert('Sign Out', 'Are you sure you want to sign out of your account?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Sign Out',
                style: 'destructive',
                onPress: async () => {
                    await dispatch(logout());
                    router.replace('/Login');
                },
            },
        ]);
    };

    return (
        <View className="flex-1" style={{ backgroundColor: theme.bg }}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 }}
            >
                {/* ─── Hero Profile Card ─── */}
                <View
                    className="rounded-2xl border py-6 px-5 items-center mb-3.5 shadow-sm"
                    style={{ backgroundColor: cardBg, borderColor }}
                >
                    <View className="relative mb-3.5">
                        {avatarUri ? (
                            <Image
                                source={{ uri: avatarUri }}
                                className="rounded-full border-2"
                                style={{ width: 88, height: 88, borderColor: '#3b82f6' }}
                            />
                        ) : (
                            <Image
                                source={require('../../assets/images/Jugendra.png')}
                                className="rounded-full border-2"
                                style={{ width: 88, height: 88, borderColor: '#3b82f6' }}
                            />
                        )}
                        <View className="absolute bottom-0.5 right-0.5 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white items-center justify-center">
                            <Ionicons name="checkmark-sharp" size={10} color="#ffffff" />
                        </View>
                    </View>

                    <Text className="text-xl font-bold mb-1 text-center tracking-wide" style={{ color: theme.text }}>
                        {displayName}
                    </Text>

                    <Text className="text-xs mb-3.5 text-center" style={{ color: mutedColor }}>
                        {displayEmail}
                    </Text>

                    {/* Role & UID Badges */}
                    <View className="flex-row flex-wrap justify-center gap-2">
                        <View
                            className="flex-row items-center px-2.5 py-1 rounded-xl gap-1"
                            style={{ backgroundColor: isDark ? 'rgba(59, 130, 246, 0.18)' : '#eff6ff' }}
                        >
                            <Ionicons name="code-slash" size={12} color="#3b82f6" />
                            <Text className="text-xs font-semibold text-blue-500">
                                {DEFAULT_PROFILE.role}
                            </Text>
                        </View>
                        <View
                            className="flex-row items-center px-2.5 py-1 rounded-xl gap-1"
                            style={{ backgroundColor: isDark ? 'rgba(16, 185, 129, 0.18)' : '#ecfdf5' }}
                        >
                            <Ionicons name="school-outline" size={12} color="#10b981" />
                            <Text className="text-xs font-semibold text-emerald-500">
                                {DEFAULT_PROFILE.uid}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* ─── Highlights Row ─── */}
                <View className="flex-row gap-2.5 mb-5">
                    <View
                        className="flex-1 rounded-xl border py-3 items-center justify-center"
                        style={{ backgroundColor: cardBg, borderColor }}
                    >
                        <Text className="text-base font-bold mb-0.5" style={{ color: theme.text }}>
                            {DEFAULT_PROFILE.age}
                        </Text>
                        <Text className="text-xs font-medium" style={{ color: mutedColor }}>
                            Age (Years)
                        </Text>
                    </View>
                    <View
                        className="flex-1 rounded-xl border py-3 items-center justify-center"
                        style={{ backgroundColor: cardBg, borderColor }}
                    >
                        <Text className="text-base font-bold mb-0.5" style={{ color: theme.text }}>
                            B.Tech
                        </Text>
                        <Text className="text-xs font-medium" style={{ color: mutedColor }}>
                            CSE Core
                        </Text>
                    </View>
                    <View
                        className="flex-1 rounded-xl border py-3 items-center justify-center"
                        style={{ backgroundColor: cardBg, borderColor }}
                    >
                        <Text className="text-base font-bold mb-0.5 text-emerald-500">
                            Active
                        </Text>
                        <Text className="text-xs font-medium" style={{ color: mutedColor }}>
                            Status
                        </Text>
                    </View>
                </View>

                {/* ─── Personal Information ─── */}
                <View className="flex-row items-center gap-1.5 mb-2 px-1">
                    <Ionicons name="person-circle-outline" size={17} color={mutedColor} />
                    <Text className="text-xs font-bold tracking-wider uppercase" style={{ color: mutedColor }}>
                        PERSONAL DETAILS
                    </Text>
                </View>

                <View
                    className="rounded-2xl border overflow-hidden mb-5"
                    style={{ backgroundColor: cardBg, borderColor }}
                >
                    {/* Full Name */}
                    <View className="flex-row items-center justify-between py-3.5 px-3.5 border-b" style={{ borderBottomColor: borderColor }}>
                        <View className="flex-row items-center gap-2.5 flex-1">
                            <Ionicons name="person-outline" size={17} color={mutedColor} />
                            <Text className="text-xs" style={{ color: mutedColor }}>
                                Full Name
                            </Text>
                        </View>
                        <Text className="text-xs font-medium max-w-[55%] text-right" style={{ color: theme.text }}>
                            {displayName}
                        </Text>
                    </View>

                    {/* Phone */}
                    <TouchableOpacity
                        onPress={handleCallPhone}
                        activeOpacity={0.7}
                        className="flex-row items-center justify-between py-3.5 px-3.5 border-b"
                        style={{ borderBottomColor: borderColor }}
                    >
                        <View className="flex-row items-center gap-2.5 flex-1">
                            <Ionicons name="call-outline" size={17} color="#3b82f6" />
                            <Text className="text-xs" style={{ color: mutedColor }}>
                                Phone
                            </Text>
                        </View>
                        <View className="flex-row items-center max-w-[58%]">
                            <Text className="text-xs font-medium text-blue-500">
                                {displayPhone}
                            </Text>
                            <Ionicons name="call" size={14} color="#3b82f6" className="ml-1.5" />
                        </View>
                    </TouchableOpacity>

                    {/* Gmail */}
                    <TouchableOpacity
                        onPress={() => handleEmail(displayEmail)}
                        activeOpacity={0.7}
                        className="flex-row items-center justify-between py-3.5 px-3.5 border-b"
                        style={{ borderBottomColor: borderColor }}
                    >
                        <View className="flex-row items-center gap-2.5 flex-1">
                            <Ionicons name="mail-outline" size={17} color="#ef4444" />
                            <Text className="text-xs" style={{ color: mutedColor }}>
                                Gmail
                            </Text>
                        </View>
                        <View className="flex-row items-center max-w-[58%]">
                            <Text className="text-xs font-medium max-w-[90%]" style={{ color: theme.text }} numberOfLines={1}>
                                {displayEmail}
                            </Text>
                            <Ionicons name="open-outline" size={13} color={mutedColor} className="ml-1.5" />
                        </View>
                    </TouchableOpacity>

                    {/* Outlook */}
                    <TouchableOpacity
                        onPress={() => handleEmail(DEFAULT_PROFILE.outlook)}
                        activeOpacity={0.7}
                        className="flex-row items-center justify-between py-3.5 px-3.5 border-b"
                        style={{ borderBottomColor: borderColor }}
                    >
                        <View className="flex-row items-center gap-2.5 flex-1">
                            <Ionicons name="at-circle-outline" size={17} color="#0284c7" />
                            <Text className="text-xs" style={{ color: mutedColor }}>
                                Outlook
                            </Text>
                        </View>
                        <View className="flex-row items-center max-w-[58%]">
                            <Text className="text-xs font-medium max-w-[90%]" style={{ color: theme.text }} numberOfLines={1}>
                                {DEFAULT_PROFILE.outlook}
                            </Text>
                            <Ionicons name="open-outline" size={13} color={mutedColor} className="ml-1.5" />
                        </View>
                    </TouchableOpacity>

                    {/* DOB */}
                    <View className="flex-row items-center justify-between py-3.5 px-3.5 border-b" style={{ borderBottomColor: borderColor }}>
                        <View className="flex-row items-center gap-2.5 flex-1">
                            <Ionicons name="calendar-outline" size={17} color={mutedColor} />
                            <Text className="text-xs" style={{ color: mutedColor }}>
                                Date of Birth
                            </Text>
                        </View>
                        <Text className="text-xs font-medium" style={{ color: theme.text }}>
                            {DEFAULT_PROFILE.dob}
                        </Text>
                    </View>

                    {/* UID */}
                    <View className="flex-row items-center justify-between py-3.5 px-3.5">
                        <View className="flex-row items-center gap-2.5 flex-1">
                            <Ionicons name="id-card-outline" size={17} color={mutedColor} />
                            <Text className="text-xs" style={{ color: mutedColor }}>
                                University UID
                            </Text>
                        </View>
                        <Text className="text-xs font-medium" style={{ color: theme.text }}>
                            {DEFAULT_PROFILE.uid}
                        </Text>
                    </View>
                </View>

                {/* ─── Social Profiles ─── */}
                <View className="flex-row items-center gap-1.5 mb-2 px-1">
                    <Ionicons name="globe-outline" size={17} color={mutedColor} />
                    <Text className="text-xs font-bold tracking-wider uppercase" style={{ color: mutedColor }}>
                        CONNECT & SOCIAL
                    </Text>
                </View>

                <View
                    className="rounded-2xl border overflow-hidden mb-5"
                    style={{ backgroundColor: cardBg, borderColor }}
                >
                    {DEFAULT_PROFILE.socials.map((social, index) => {
                        const isLast = index === DEFAULT_PROFILE.socials.length - 1;
                        const iconColor = isDark ? social.darkIconColor : social.iconColor;
                        return (
                            <TouchableOpacity
                                key={social.platform}
                                onPress={() => handleOpenURL(social.url)}
                                activeOpacity={0.7}
                                className={`flex-row items-center justify-between py-3.5 px-3.5 ${isLast ? '' : 'border-b'}`}
                                style={{ borderBottomColor: borderColor }}
                            >
                                <View className="flex-row items-center gap-2.5 flex-1">
                                    <Ionicons name={social.icon} size={18} color={iconColor} />
                                    <Text className="text-xs font-medium" style={{ color: theme.text }}>
                                        {social.platform}
                                    </Text>
                                </View>
                                <View className="flex-row items-center max-w-[58%]">
                                    <Text className="text-xs" style={{ color: mutedColor }}>
                                        {social.handle}
                                    </Text>
                                    <Ionicons
                                        name="chevron-forward"
                                        size={15}
                                        color={mutedColor}
                                        className="ml-1"
                                    />
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* ─── Preferences & App ─── */}
                <View className="flex-row items-center gap-1.5 mb-2 px-1">
                    <Ionicons name="settings-outline" size={17} color={mutedColor} />
                    <Text className="text-xs font-bold tracking-wider uppercase" style={{ color: mutedColor }}>
                        PREFERENCES & APP
                    </Text>
                </View>

                <View
                    className="rounded-2xl border overflow-hidden mb-5"
                    style={{ backgroundColor: cardBg, borderColor }}
                >
                    {/* Dark Mode Switch */}
                    <View className="flex-row items-center justify-between py-3.5 px-3.5 border-b" style={{ borderBottomColor: borderColor }}>
                        <View className="flex-row items-center gap-2.5 flex-1">
                            <Ionicons
                                name={isDark ? 'moon' : 'sunny'}
                                size={18}
                                color={isDark ? '#fbbf24' : '#6366f1'}
                            />
                            <View>
                                <Text className="text-xs font-medium" style={{ color: theme.text }}>
                                    Dark Theme
                                </Text>
                                <Text className="text-[11px] mt-0.5" style={{ color: mutedColor }}>
                                    {isDark ? 'Dark mode enabled' : 'Light mode enabled'}
                                </Text>
                            </View>
                        </View>
                        <Switch
                            value={isDark}
                            onValueChange={() => dispatch(toggleTheme())}
                            trackColor={{ false: '#d1d5db', true: '#3b82f6' }}
                            thumbColor={Platform.OS === 'android' ? (isDark ? '#ffffff' : '#f4f3f4') : undefined}
                        />
                    </View>

                    {/* App Version */}
                    <View className="flex-row items-center justify-between py-3.5 px-3.5">
                        <View className="flex-row items-center gap-2.5 flex-1">
                            <Ionicons name="information-circle-outline" size={18} color={mutedColor} />
                            <View>
                                <Text className="text-xs font-medium" style={{ color: theme.text }}>
                                    Expenso Version
                                </Text>
                                <Text className="text-[11px] mt-0.5" style={{ color: mutedColor }}>
                                    1.0.0 (Release Build)
                                </Text>
                            </View>
                        </View>
                        <View
                            className="px-2.5 py-1 rounded-xl"
                            style={{ backgroundColor: isDark ? '#2e2e2e' : '#f3f4f6' }}
                        >
                            <Text className="text-[11px] font-medium" style={{ color: mutedColor }}>
                                Up to Date
                            </Text>
                        </View>
                    </View>
                </View>

                {/* ─── Sign Out Button ─── */}
                <TouchableOpacity
                    onPress={handleLogout}
                    activeOpacity={0.8}
                    className="flex-row items-center justify-center rounded-2xl border py-3.5 mb-4"
                    style={{
                        backgroundColor: isDark ? 'rgba(239, 68, 68, 0.12)' : '#fef2f2',
                        borderColor: isDark ? 'rgba(239, 68, 68, 0.3)' : '#fecaca',
                    }}
                >
                    <Ionicons name="log-out-outline" size={18} color="#ef4444" className="mr-2" />
                    <Text className="text-red-500 text-sm font-semibold ml-2">Sign Out</Text>
                </TouchableOpacity>

                <Text className="text-xs text-center mb-2.5" style={{ color: mutedColor }}>
                    Expenso • Built with React Native & Expo
                </Text>
            </ScrollView>
        </View>
    );
};

export default Profile;
