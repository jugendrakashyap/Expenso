import { Stack, Redirect } from "expo-router";

export default function RootLayout() {
  return <Stack>
    <Stack.Screen
      name="(tabs)"
      options={{
        headerShown: false
      }}
    />
    <Stack.Screen
      name="Apps"
      options={{
        headerShown: false
      }}
    />
    <Redirect href={"/(tabs)/Dashboard"} />
  </Stack>;
}
