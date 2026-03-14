import "./global.css";
import { View, Text, StatusBar, FlatList, Button, PermissionsAndroid, Platform, Alert } from "react-native";
import { useEffect, useState } from "react";
import { router } from "expo-router";
import { lightTheme, darkTheme } from "./theme";
import { useRouter } from "expo-router";
import * as LocalAuthentication from "expo-local-authentication";


export default function Index() {
  const router = useRouter();

  const authenticate = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      alert("Fingerprint not available");
      return;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Authenticate with Fingerprint",
      fallbackLabel: "Use Passcode",
    });

    if (result.success) {
      router.replace("/Dashboard");
    } else {
      alert("Authentication Failed ❌");
    }

  }

  useEffect(() => {
    authenticate();
  }, []);

  return (
    <View className="flex-1 h-full p-3">
      <StatusBar barStyle="dark-content" hidden={true} />
    </View>
  );
}
