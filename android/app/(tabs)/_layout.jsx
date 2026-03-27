import { Tabs } from "expo-router"
import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity } from "react-native";
import { useDispatch } from "react-redux";
import { toggleTheme } from "../redux/themeSlice";
import useTheme from "../../hooks/useTheme";

const _layout = () => {
    const dispatch = useDispatch();
    const { theme, isDark } = useTheme();

    const tabBarStyle = { backgroundColor: theme.bg, borderTopColor: theme.border };
    const headerStyle = { backgroundColor: theme.bg };
    const headerTintColor = theme.text;

    const ThemeToggle = () => (
        <TouchableOpacity onPress={() => dispatch(toggleTheme())} style={{ marginRight: 16 }}>
            <Ionicons
                name={isDark ? 'sunny-outline' : 'moon-outline'}
                size={22}
                color={headerTintColor}
            />
        </TouchableOpacity>
    );

    return (
        <Tabs>
            <Tabs.Screen
                name="Dashboard"
                options={{
                    headerShown: true,
                    title: "Dashboard",
                    tabBarActiveTintColor: isDark ? "#4ade80" : "#16a34a",
                    tabBarInactiveTintColor: isDark ? "#888" : "#6b7280",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'desktop' : 'desktop-outline'} size={size} color={color} />
                    ),
                    headerStyle,
                    headerTintColor,
                    tabBarStyle,
                    headerRight: () => <ThemeToggle />,
                }}
            />
            <Tabs.Screen
                name="Budget"
                options={{
                    headerShown: true,
                    tabBarActiveTintColor: isDark ? "#4ade80" : "#16a34a",
                    tabBarInactiveTintColor: isDark ? "#888" : "#6b7280",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'wallet' : 'wallet-outline'} size={size} color={color} />
                    ),
                    headerStyle,
                    headerTintColor,
                    tabBarStyle,
                    headerRight: () => <ThemeToggle />,
                }}
            />
            <Tabs.Screen
                name="Kitchen"
                options={{
                    headerShown: true,
                    tabBarActiveTintColor: isDark ? "#4ade80" : "#16a34a",
                    tabBarInactiveTintColor: isDark ? "#888" : "#6b7280",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'restaurant' : 'restaurant-outline'} size={size} color={color} />
                    ),
                    headerStyle,
                    headerTintColor,
                    tabBarStyle,
                    headerRight: () => <ThemeToggle />,
                }}
            />
            <Tabs.Screen
                name="Study"
                options={{
                    headerShown: true,
                    tabBarActiveTintColor: isDark ? "#4ade80" : "#16a34a",
                    tabBarInactiveTintColor: isDark ? "#888" : "#6b7280",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'school' : 'school-outline'} size={size} color={color} />
                    ),
                    headerStyle,
                    headerTintColor,
                    tabBarStyle,
                    headerRight: () => <ThemeToggle />,
                }}
            />
        </Tabs>
    )
}

export default _layout
