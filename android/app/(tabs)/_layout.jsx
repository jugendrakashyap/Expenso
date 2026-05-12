import { Tabs, useRouter } from "expo-router";
import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity, View, Text, Platform, Alert } from "react-native";
import { useDispatch } from "react-redux";
import { toggleTheme } from "../../redux/themeSlice";
import { logout } from "../../redux/authSlice";
import useTheme from "../../hooks/useTheme";

const TABS = [
    { name: "Dashboard", label: "Home",    icon: "home",         iconOutline: "home-outline"         },
    { name: "Budget",    label: "Budget",  icon: "bar-chart",    iconOutline: "bar-chart-outline"    },
    { name: "Kitchen",   label: "Kitchen", icon: "nutrition",    iconOutline: "nutrition-outline"    },
    { name: "Study",     label: "Scan",    icon: "scan-circle",  iconOutline: "scan-circle-outline"  },
];

const TabIcon = ({ icon, iconOutline, label, focused, isDark }) => {
    const activeColor = isDark ? '#4ade80' : '#16a34a';
    const inactiveColor = isDark ? '#6b7280' : '#9ca3af';
    const color = focused ? activeColor : inactiveColor;

    return (
        <View style={{ alignItems: 'center', justifyContent: 'center', width: 60 }}>
            {focused && (
                <View style={{
                    position: 'absolute',
                    top: -8,
                    width: 32,
                    height: 3,
                    borderRadius: 2,
                    backgroundColor: activeColor,
                }} />
            )}
            <Ionicons
                name={focused ? icon : iconOutline}
                size={22}
                color={color}
            />
            <Text style={{
                fontSize: 10,
                marginTop: 3,
                fontWeight: focused ? '600' : '400',
                color,
                textAlign: 'center',
                includeFontPadding: false,
            }}>
                {label}
            </Text>
        </View>
    );
};

const _layout = () => {
    const dispatch = useDispatch();
    const router = useRouter();
    const { theme, isDark } = useTheme();

    const handleLogout = () => {
        Alert.alert("Sign Out", "Are you sure you want to sign out?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Sign Out",
                style: "destructive",
                onPress: async () => {
                    dispatch(logout());
                    router.replace("/Login");
                },
            },
        ]);
    };

    const tabBarStyle = {
        backgroundColor: theme.bg,
        borderTopWidth: 1,
        borderTopColor: isDark ? '#2a2a2a' : '#f0f0f0',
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

    const ThemeToggle = () => (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 10, gap: 8 }}>
            <TouchableOpacity
                onPress={() => dispatch(toggleTheme())}
                style={{
                    width: 34,
                    height: 34,
                    borderRadius: 17,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isDark ? '#2a2a2a' : '#f3f4f6',
                }}
            >
                <Ionicons
                    name={isDark ? 'sunny' : 'moon'}
                    size={17}
                    color={isDark ? '#fbbf24' : '#6366f1'}
                />
            </TouchableOpacity>
            <TouchableOpacity
                onPress={handleLogout}
                style={{
                    width: 34,
                    height: 34,
                    borderRadius: 17,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isDark ? '#2a2a2a' : '#f3f4f6',
                }}
            >
                <Ionicons
                    name="log-out-outline"
                    size={18}
                    color={isDark ? '#f87171' : '#ef4444'}
                />
            </TouchableOpacity>
        </View>
    );

    const commonOptions = {
        headerStyle,
        headerTintColor: theme.text,
        headerTitleStyle: { fontWeight: '600', fontSize: 16 },
        tabBarStyle,
        tabBarShowLabel: false,
        tabBarItemStyle: { paddingVertical: 4 },
        headerRight: () => <ThemeToggle />,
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
                        tabBarIcon: ({ focused }) => (
                            <TabIcon
                                icon={icon}
                                iconOutline={iconOutline}
                                label={label}
                                focused={focused}
                                isDark={isDark}
                            />
                        ),
                    }}
                />
            ))}
        </Tabs>
    );
};

export default _layout;
