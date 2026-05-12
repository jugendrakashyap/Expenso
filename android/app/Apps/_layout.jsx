import { Stack } from "expo-router"
import useTheme from "../../hooks/useTheme";

const _layout = () => {
    const { theme } = useTheme();

    const headerStyle = { backgroundColor: theme.bg };
    const headerTintColor = theme.text;

    return (
        <Stack>
            <Stack.Screen
                name="MoneySplit"
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="Calculator"
                options={{ headerShown: true, title: "Calculator", headerStyle, headerTintColor }}
            />
            <Stack.Screen
                name="Calender"
                options={{ headerShown: true, title: "Calendar", headerStyle, headerTintColor }}
            />
            <Stack.Screen
                name="Contact"
                options={{ headerShown: true, title: "Contacts", headerStyle, headerTintColor }}
            />
            <Stack.Screen
                name="Note"
                options={{ headerShown: true, title: "Note", headerStyle, headerTintColor }}
            />
        </Stack>
    )
}

export default _layout
