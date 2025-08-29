import { Tabs } from "expo-router"

const _layout = () => {
    return (
        <Tabs>
            <Tabs.Screen
                name="Dashboard"
                options={{
                    headerShown: true,
                }}
            />
            <Tabs.Screen
                name="Budget"
                options={{
                    headerShown: true,
                }}
            />
            <Tabs.Screen
                name="Kitchen"
                options={{
                    headerShown: true,
                }}
            />
            <Tabs.Screen
                name="Study"
                options={{
                    headerShown: true,
                }}
            />
        </Tabs>
    )
}

export default _layout