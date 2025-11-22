import { Stack, Redirect } from "expo-router";
import { Provider } from "react-redux";
import { store } from "./redux/store";
// import { TailwindProvider } from "nativewind"

export default function RootLayout() {
  return (
    // <TailwindProvider>
      <Provider store={store}>
        <Stack>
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
        </Stack>
      </Provider>
    // </TailwindProvider>
  )
}
