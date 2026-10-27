import "./global.css";
import { View, Text, TouchableOpacity, StatusBar } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function ForgotPassword() {
    const router = useRouter();

    return (
        <View className="flex-1 bg-slate-900 items-center justify-center px-7">
            <StatusBar barStyle="light-content" backgroundColor="#0f172a" />

            <View className="w-16 h-16 rounded-2xl bg-slate-800 items-center justify-center mb-5">
                <Ionicons name="lock-open-outline" size={32} color="#4ade80" />
            </View>

            <Text className="text-white text-2xl font-extrabold mb-2 text-center">Forgot Password?</Text>
            <Text className="text-slate-400 text-sm text-center mb-8 px-4">
                Password reset is only available on the web version of Expenso.
            </Text>

            <TouchableOpacity
                onPress={() => router.back()}
                className="bg-green-600 rounded-2xl py-3.5 px-8"
            >
                <Text className="text-white font-bold text-base">Go Back</Text>
            </TouchableOpacity>
        </View>
    );
}
