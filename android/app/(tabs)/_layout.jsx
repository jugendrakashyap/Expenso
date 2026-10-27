import { Tabs } from "expo-router";
import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity, View, Text, Image, Platform, Alert } from "react-native";
import useTheme from "../../hooks/useTheme";

const TABS = [
    { name: "Dashboard", label: "Home",    icon: "home",         iconOutline: "home-outline"         },
    { name: "Budget",    label: "Budget",  icon: "bar-chart",    iconOutline: "bar-chart-outline"    },
    { name: "Study",     label: "Study",   icon: "book",         iconOutline: "book-outline"         },
    { name: "Profile",   label: "Profile", icon: "person",       iconOutline: "person-outline"       },
];

const HomeHeaderLogo = ({ isDark, theme }) => {
    const logoSource = isDark
        ? require('../../assets/icon/logo_white.png')
        : require('../../assets/icon/logo_black.png');

    return (
        <View className="flex-row items-center gap-2">
            <Image
                source={logoSource}
                style={{ width: 28, height: 28 }}
                resizeMode="contain"
            />
            <Text className="text-lg font-bold tracking-wide" style={{ color: theme.text }}>
                Expenso
            </Text>
        </View>
    );
};

const TabIcon = ({ icon, iconOutline, label, focused, theme }) => {
    const activeColor = theme.text;
    const inactiveColor = theme['text-muted'] || (theme.bg === '#ffffff' ? '#6b7280' : '#9ca3af');
    const color = focused ? activeColor : inactiveColor;

    return (
        <View className="items-center justify-center w-14">
            {focused && (
                <View
                    className="absolute -top-2 w-8 h-1 rounded-full"
                    style={{ backgroundColor: activeColor }}
                />
            )}
            <Ionicons
                name={focused ? icon : iconOutline}
                size={22}
                color={color}
            />
            <Text
                className={`text-[10px] mt-0.5 text-center ${focused ? 'font-semibold' : 'font-normal'}`}
                style={{ color, includeFontPadding: false }}
            >
                {label}
            </Text>
        </View>
    );
};

const HeaderButton = ({ icon, onPress, theme, isDark, showBadge }) => (
    <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        className="w-9 h-9 rounded-full items-center justify-center mr-3.5"
        style={{
            backgroundColor: isDark ? '#2a2a2a' : '#f3f4f6',
        }}
    >
        <Ionicons name={icon} size={19} color={theme.text} />
        {showBadge && (
            <View
                className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500 border"
                style={{
                    borderColor: isDark ? '#2a2a2a' : '#f3f4f6',
                }}
            />
        )}
    </TouchableOpacity>
);

const _layout = () => {
    const { theme, isDark } = useTheme();

    const handleNotificationPress = () => {
        Alert.alert("Notifications", "You're all caught up! No new notifications at this time.");
    };

    const handleSettingsPress = () => {
        Alert.alert("Settings", "App preferences and account settings are available right here in your Profile section.");
    };

    const tabBarStyle = {
        backgroundColor: theme.bg,
        borderTopWidth: 1,
        borderTopColor: theme.border || (isDark ? '#333333' : '#e5e7eb'),
        height: Platform.OS === 'ios' ? 80 : 62,
        paddingBottom: Platform.OS === 'ios' ? 20 : 6,
        paddingTop: 4,
        elevation: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: isDark ? 0.4 : 0.08,
        shadowRadius: 8,
    };

    const headerStyle = {
        backgroundColor: theme.bg,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: isDark ? 0.3 : 0.06,
        shadowRadius: 4,
        elevation: 4,
    };

    const commonOptions = {
        headerStyle,
        headerTintColor: theme.text,
        headerTitleStyle: { fontWeight: '600', fontSize: 16 },
        tabBarStyle,
        tabBarShowLabel: false,
        tabBarItemStyle: { paddingVertical: 4 },
        headerShown: true,
    };

    return (
        <Tabs screenOptions={commonOptions}>
            {TABS.map(({ name, label, icon, iconOutline }) => (
                <Tabs.Screen
                    key={name}
                    name={name}
                    options={{
                        title: label,
                        headerTitle: name === "Dashboard" ? () => <HomeHeaderLogo isDark={isDark} theme={theme} /> : label,
                        headerRight: () => (
                            name === "Profile" ? (
                                <HeaderButton
                                    icon="settings-outline"
                                    onPress={handleSettingsPress}
                                    theme={theme}
                                    isDark={isDark}
                                />
                            ) : (
                                <HeaderButton
                                    icon="notifications-outline"
                                    onPress={handleNotificationPress}
                                    theme={theme}
                                    isDark={isDark}
                                    showBadge
                                />
                            )
                        ),
                        tabBarIcon: ({ focused }) => (
                            <TabIcon
                                icon={icon}
                                iconOutline={iconOutline}
                                label={label}
                                focused={focused}
                                theme={theme}
                            />
                        ),
                    }}
                />
            ))}
        </Tabs>
    );
};

export default _layout;
