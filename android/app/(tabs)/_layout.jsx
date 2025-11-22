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
                    tabBarActiveTintColor: "orange",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'desktop' : 'desktop-outline'} size={size} color={"orange"} />
                    ),
                    headerStyle: { backgroundColor: colorScheme === "d" ? "black" : "white" },
                    tabBarStyle: { backgroundColor: colorScheme === "d" ? "black" : "white" }
                }}
            />
            <Tabs.Screen
                name="Budget"
                options={{
                    headerShown: true,
                    tabBarActiveTintColor: "salmon",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'wallet' : 'wallet-outline'} size={size} color={"salmon"} />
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
                    tabBarActiveTintColor: "limegreen",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'restaurant' : 'restaurant-outline'} size={size} color={"limegreen"} />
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
                    tabBarActiveTintColor: "royalblue",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'school' : 'school-outline'} size={size} color={"royalblue"} />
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