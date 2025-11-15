import { Stack } from "expo-router"
import { useColorScheme } from "react-native";
import { darkTheme, lightTheme } from "../theme";

const _layout = () => {
    const [colorScheme, setColorScheme] = useColorScheme();
    return (
        <Stack>
            <Stack.Screen
                name="Calculator"
                title="Calculator"
                options={{
                    headerShown: true,
                    tabBarStyle: { backgroundColor: colorScheme === "d" ? darkTheme.bg : lightTheme.bg },
                    headerStyle: { backgroundColor: colorScheme === "d" ? darkTheme.bg : lightTheme.bg },
                    headerTintColor: colorScheme === "d" ? darkTheme.text : lightTheme.text,
                }}
            />
            <Stack.Screen
                name="Calender"
                title="Calender"
                options={{
                    headerShown: false,
                    tabBarStyle: { backgroundColor: colorScheme === "d" ? darkTheme.bg : lightTheme.bg },
                    headerStyle: { backgroundColor: colorScheme === "d" ? darkTheme.bg : lightTheme.bg },
                    headerTintColor: colorScheme === "d" ? darkTheme.text : lightTheme.text,
                }}
            />
            <Stack.Screen
                name="Contact"
                title="Contacts"
                options={{
                    headerShown: true,
                    tabBarStyle: { backgroundColor: colorScheme === "d" ? darkTheme.bg : lightTheme.bg },
                    headerStyle: { backgroundColor: colorScheme === "d" ? darkTheme.bg : lightTheme.bg },
                    headerTintColor: colorScheme === "d" ? darkTheme.text : lightTheme.text,
                }}
            />
            <Stack.Screen
                name="Note"
                title="Note"
                options={{
                    headerShown: true,
                    tabBarStyle: { backgroundColor: colorScheme === "d" ? darkTheme.bg : lightTheme.bg },
                    headerStyle: { backgroundColor: colorScheme === "d" ? darkTheme.bg : lightTheme.bg },
                    headerTintColor: colorScheme === "d" ? darkTheme.text : lightTheme.text,
                }}
            />
        </Stack>
    )
}

export default _layout