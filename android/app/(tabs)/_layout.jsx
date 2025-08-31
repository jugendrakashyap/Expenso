import { Tabs } from "expo-router"
import { Ionicons } from '@expo/vector-icons';

const _layout = () => {
    return (
        <Tabs>
            <Tabs.Screen
                name="Dashboard"
                options={{
                    headerShown: true,
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'desktop' : 'desktop-outline'} size={size} color={color} />
                    )
                }}
            />
            <Tabs.Screen
                name="Budget"
                options={{
                    headerShown: true,
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'wallet' : 'wallet-outline'} size={size} color={color} />
                    )
                }}
            />
            <Tabs.Screen
                name="Kitchen"
                options={{
                    headerShown: true,
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'restaurant' : 'restaurant-outline'} size={size} color={color} />
                    )
                }}
            />
            <Tabs.Screen
                name="Study"
                options={{
                    headerShown: true,
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons name={focused ? 'school' : 'school-outline'} size={size} color={color} />
                    )
                }}
            />
        </Tabs>
    )
}

export default _layout