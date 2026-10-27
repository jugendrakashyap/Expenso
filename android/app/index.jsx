import "./global.css";
import {
    View,
    Text,
    TouchableOpacity,
    StatusBar,
    ActivityIndicator,
    Image,
} from "react-native";

import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import * as LocalAuthentication from "expo-local-authentication";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { loadAuth } from "../redux/authSlice";

const STATUS = {
    LOADING: "loading",       // checking persisted session
    NEEDS_LOGIN: "needs_login", // no session → send to Login
    IDLE: "idle",
    AUTHENTICATING: "authenticating",
    SUCCESS: "success",
    FAILED: "failed",
    UNAVAILABLE: "unavailable",
};

export default function Index() {
    const router = useRouter();
    const dispatch = useDispatch();
    const authToken = useSelector((state) => state.auth.token);

    const [status, setStatus] = useState(STATUS.LOADING);
    const [authType, setAuthType] = useState(null);
    const [errorMsg, setErrorMsg] = useState("");

    // ── Step 1: restore persisted auth ────────────────────────────────────────
    useEffect(() => {
        dispatch(loadAuth());
    }, []);

    // ── Step 2: once token resolves, decide flow ───────────────────────────────
    useEffect(() => {
        if (status !== STATUS.LOADING) return;

        // Give loadAuth a tick to settle
        const timer = setTimeout(() => {
            if (authToken) {
                // Already logged in → biometric gate
                checkAndAuthenticate();
            } else {
                // No session → go to Login
                setStatus(STATUS.NEEDS_LOGIN);
                router.replace("/Login");
            }
        }, 400);
        return () => clearTimeout(timer);
    }, [authToken, status]);

    // ── Biometric helpers ─────────────────────────────────────────────────────
    const checkAndAuthenticate = async () => {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const isEnrolled = await LocalAuthentication.isEnrolledAsync();

        if (!hasHardware || !isEnrolled) {
            setStatus(STATUS.UNAVAILABLE);
            setErrorMsg(
                !hasHardware
                    ? "This device does not support biometric authentication."
                    : "No biometrics enrolled. Please set up fingerprint or face unlock in device settings."
            );
            return;
        }

        const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
        if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
            setAuthType("face");
        } else {
            setAuthType("fingerprint");
        }

        authenticate();
    };

    const authenticate = async () => {
        setStatus(STATUS.AUTHENTICATING);
        setErrorMsg("");

        const result = await LocalAuthentication.authenticateAsync({
            promptMessage: "Verify your identity",
            fallbackLabel: "Use Passcode",
            cancelLabel: "Cancel",
            disableDeviceFallback: false,
        });

        if (result.success) {
            setStatus(STATUS.SUCCESS);
            router.replace("/(tabs)/Dashboard");
        } else {
            setStatus(STATUS.FAILED);
            if (result.error === "user_cancel") {
                setErrorMsg("Authentication cancelled.");
            } else if (result.error === "lockout") {
                setErrorMsg("Too many attempts. Try again later.");
            } else {
                setErrorMsg("Authentication failed. Please try again.");
            }
        }
    };

    // ── Render ────────────────────────────────────────────────────────────────
    if (status === STATUS.LOADING || status === STATUS.NEEDS_LOGIN) {
        return (
            <View className="flex-1 bg-slate-900 items-center justify-center">
                <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
                <Image
                    source={require("../assets/icon/logo.png")}
                    className="w-24 h-24 mb-6 rounded-2xl"
                    resizeMode="contain"
                />
                <ActivityIndicator size="large" color="#4ade80" />
            </View>
        );
    }

    const icon = authType === "face" ? "scan-outline" : "finger-print-outline";
    const isAuthenticating = status === STATUS.AUTHENTICATING;

    return (
        <View className="flex-1 bg-[#0f172a] items-center justify-center px-8">
            <StatusBar barStyle="light-content" backgroundColor="#0f172a" />

            <Image
                source={require("../assets/icon/logo.png")}
                className="w-20 h-20 mb-4 rounded-2xl"
                resizeMode="contain"
            />
            <Text className="text-white text-3xl font-bold mb-1 tracking-wide">Expenso</Text>
            <Text className="text-slate-400 text-sm mb-12">Your personal finance manager</Text>

            <TouchableOpacity
                onPress={status !== STATUS.UNAVAILABLE ? authenticate : undefined}
                activeOpacity={0.7}
                disabled={isAuthenticating}
                className="items-center justify-center mb-10"
            >
                <View
                    className="w-32 h-32 rounded-full items-center justify-center"
                    style={{
                        backgroundColor:
                            status === STATUS.SUCCESS ? "#14532d" :
                            status === STATUS.FAILED ? "#3b1a1a" :
                            isAuthenticating ? "#1e3a5f" : "#1e293b",
                        borderWidth: 2,
                        borderColor:
                            status === STATUS.SUCCESS ? "#22c55e" :
                            status === STATUS.FAILED ? "#ef4444" :
                            isAuthenticating ? "#3b82f6" : "#334155",
                    }}
                >
                    {isAuthenticating ? (
                        <ActivityIndicator size="large" color="#3b82f6" />
                    ) : status === STATUS.SUCCESS ? (
                        <Ionicons name="checkmark-circle-outline" size={56} color="#22c55e" />
                    ) : status === STATUS.FAILED ? (
                        <Ionicons name="close-circle-outline" size={56} color="#ef4444" />
                    ) : status === STATUS.UNAVAILABLE ? (
                        <Ionicons name="lock-closed-outline" size={56} color="#64748b" />
                    ) : (
                        <Ionicons name={icon} size={56} color="#94a3b8" />
                    )}
                </View>

                {isAuthenticating && (
                    <View
                        className="absolute w-36 h-36 rounded-full"
                        style={{ borderWidth: 1, borderColor: "#3b82f680" }}
                    />
                )}
            </TouchableOpacity>

            <Text className="text-white text-lg font-semibold mb-2">
                {status === STATUS.IDLE || status === STATUS.AUTHENTICATING
                    ? authType === "face" ? "Face Recognition" : "Fingerprint"
                    : status === STATUS.SUCCESS ? "Verified ✓"
                    : status === STATUS.UNAVAILABLE ? "Biometrics Unavailable"
                    : "Try Again"}
            </Text>

            <Text
                className="text-slate-400 text-sm text-center mb-10"
                style={{ minHeight: 20 }}
            >
                {status === STATUS.IDLE || status === STATUS.AUTHENTICATING
                    ? isAuthenticating ? "Verifying..." : "Tap to authenticate"
                    : errorMsg}
            </Text>

            {status === STATUS.FAILED && (
                <TouchableOpacity
                    onPress={authenticate}
                    className="bg-blue-600 px-8 py-3 rounded-2xl mb-4"
                >
                    <Text className="text-white font-semibold text-sm">Try Again</Text>
                </TouchableOpacity>
            )}

            {status === STATUS.UNAVAILABLE && (
                <TouchableOpacity
                    onPress={() => router.replace("/(tabs)/Dashboard")}
                    className="bg-slate-700 px-8 py-3 rounded-2xl"
                >
                    <Text className="text-white font-semibold text-sm">Continue Anyway</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}
