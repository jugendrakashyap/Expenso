import { Tabs } from "expo-router"
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from "react-native";
import { darkTheme, lightTheme } from "../theme";

const _layout = () => {
    const [colorScheme, setColorScheme] = useColorScheme();
    return (
        <Tabs>
            <Tabs.Screen
                name="Dashboard"
                options={{
                    headerShown: false,
                    tabBarActiveTintColor: "gray",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'desktop' : 'desktop-outline'} size={size} color={color} />
                    ),
                    headerStyle: { backgroundColor: colorScheme === "d" ? "#202020" : "white" },
                    tabBarStyle: { backgroundColor: colorScheme === "d" ? "#202020" : "white" }
                }}
            />
            <Tabs.Screen
                name="Budget"
                options={{
                    headerShown: true,
                    tabBarActiveTintColor: "gray",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'wallet' : 'wallet-outline'} size={size} color={color} />
                    ),
                    headerTintColor: colorScheme === "d" ? "white" : "black",
                    headerStyle: { backgroundColor: colorScheme === "d" ? darkTheme.bg : lightTheme.bg },
                    tabBarStyle: { backgroundColor: colorScheme === "d" ? darkTheme.bg : lightTheme.bg }
                }}
            />
            <Tabs.Screen
                name="Kitchen"
                options={{
                    headerShown: true,
                    tabBarActiveTintColor: "gray",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'restaurant' : 'restaurant-outline'} size={size} color={color} />
                    ),
                    headerTintColor: colorScheme === "d" ? "white" : "black",
                    headerStyle: { backgroundColor: colorScheme === "d" ? darkTheme.bg : lightTheme.bg },
                    tabBarStyle: { backgroundColor: colorScheme === "d" ? darkTheme.bg : lightTheme.bg }
                }}
            />
            <Tabs.Screen
                name="Study"
                options={{
                    headerShown: true,
                    tabBarActiveTintColor: "gray",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'school' : 'school-outline'} size={size} color={color} />
                    ),
                    headerTintColor: colorScheme === "d" ? "white" : "black",
                    headerStyle: { backgroundColor: colorScheme === "d" ? darkTheme.bg : lightTheme.bg },
                    tabBarStyle: { backgroundColor: colorScheme === "d" ? darkTheme.bg : lightTheme.bg }
                }}
            />
        </Tabs>
    )
}

export default _layout