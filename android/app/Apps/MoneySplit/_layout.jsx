import { Stack } from "expo-router";
import useTheme from "../../../hooks/useTheme";

export default function MoneySplitLayout() {
    const { theme } = useTheme();
    const headerStyle = { backgroundColor: theme.bg };
    const headerTintColor = theme.text;

    return (
        <Stack screenOptions={{ headerShown: true, headerStyle, headerTintColor, headerShadowVisible: false }} />
    );
}
