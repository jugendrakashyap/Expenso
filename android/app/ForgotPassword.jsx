import "./global.css";
import { View, Text, TouchableOpacity, StatusBar } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function ForgotPassword() {
    const router = useRouter();

    return (
        <View style={{ flex: 1, backgroundColor: "#0f172a", alignItems: "center", justifyContent: "center", paddingHorizontal: 28 }}>
            <StatusBar barStyle="light-content" backgroundColor="#0f172a" />

            <View style={{
                width: 64, height: 64, borderRadius: 20,
                backgroundColor: "#1e293b",
                alignItems: "center", justifyContent: "center",
                marginBottom: 20,
            }}>
                <Ionicons name="lock-open-outline" size={32} color="#4ade80" />
            </View>

            <Text style={{ color: "#fff", fontSize: 22, fontWeight: "800", marginBottom: 8 }}>Forgot Password?</Text>
            <Text style={{ color: "#64748b", fontSize: 14, textAlign: "center", marginBottom: 32 }}>
                Password reset is only available on the web version of Expenso.
            </Text>

            <TouchableOpacity
                onPress={() => router.back()}
                style={{
                    backgroundColor: "#16a34a",
                    borderRadius: 14,
                    paddingVertical: 14,
                    paddingHorizontal: 32,
                }}
            >
                <Text style={{ color: "#fff", fontWeight: "700", fontSize: 15 }}>Go Back</Text>
            </TouchableOpacity>
        </View>
    );
}
