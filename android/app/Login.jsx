import "./global.css";
import {
    View,
    Text,
    TouchableOpacity,
    TextInput,
    StatusBar,
    ActivityIndicator,
    Alert,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from "react-native";
import { GoogleSignin, statusCodes } from "@react-native-google-signin/google-signin";
import { useState } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { useDispatch } from "react-redux";
import { persistAuth } from "../redux/authSlice";

GoogleSignin.configure({
    webClientId: "891622997666-7bukeptafs1k1kgvu907las2fp3c248k.apps.googleusercontent.com",
});

// ─── Server base URL ──────────────────────────────────────────────────────────
// For Android emulator use 10.0.2.2; for a physical device use your LAN IP
const API = "https://expenso-zvdm.onrender.com";

// ─── Google Web Client ID ─────────────────────────────────────────────────────
// This is the Web OAuth Client ID from Google Cloud Console.
// The SAME ID used in your nextApp/.env.local as GOOGLE_CLIENT_ID.
const WEB_CLIENT_ID = "891622997666-7bukeptafs1k1kgvu907las2fp3c248k.apps.googleusercontent.com";

// ─── Sub-components ───────────────────────────────────────────────────────────
const GoogleLogo = () => (
    <View style={{
        width: 22, height: 22, borderRadius: 11,
        backgroundColor: "#fff",
        alignItems: "center", justifyContent: "center",
        borderWidth: 1.5, borderColor: "#e5e7eb",
        marginRight: 10,
    }}>
        <Text style={{ color: "#4285F4", fontWeight: "800", fontSize: 13, lineHeight: 16 }}>G</Text>
    </View>
);

function InputField({ icon, placeholder, value, onChangeText, secureTextEntry, keyboardType, autoCapitalize, rightIcon, onRightIconPress }) {
    return (
        <View style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#1e293b",
            borderRadius: 14,
            borderWidth: 1,
            borderColor: "#334155",
            marginBottom: 14,
            paddingHorizontal: 14,
            paddingVertical: 13,
        }}>
            <Ionicons name={icon} size={18} color="#475569" style={{ marginRight: 10 }} />
            <TextInput
                style={{ flex: 1, color: "#fff", fontSize: 15 }}
                placeholder={placeholder}
                placeholderTextColor="#475569"
                value={value}
                onChangeText={onChangeText}
                secureTextEntry={secureTextEntry}
                keyboardType={keyboardType || "default"}
                autoCapitalize={autoCapitalize || "sentences"}
            />
            {rightIcon && (
                <TouchableOpacity onPress={onRightIconPress}>
                    <Ionicons name={rightIcon} size={18} color="#475569" />
                </TouchableOpacity>
            )}
        </View>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Login() {
    const router = useRouter();
    const dispatch = useDispatch();

    const [tab, setTab] = useState("login");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    // ── Native Google Sign-In ─────────────────────────────────────────────────
    const handleGoogleSignIn = async () => {
        try {
            setGoogleLoading(true);
            await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
            const userInfo = await GoogleSignin.signIn();
            
            // In v16+ of google-signin, the response structure is { type: 'success', data: { user } }
            const user = userInfo.data?.user || userInfo.user;

            if (!user) {
                throw new Error("Could not retrieve user data from Google.");
            }

            // Send to our server
            const { data } = await axios.post(`${API}/auth/google`, {
                name: user.name,
                email: user.email,
                googleId: user.id,
                avatar: user.photo,
            });

            await dispatch(persistAuth(data.token, data.user));
            router.replace("/(tabs)/Dashboard");
        } catch (err) {
            if (err.code === statusCodes.SIGN_IN_CANCELLED) {
                // user cancelled
            } else if (err.code === statusCodes.IN_PROGRESS) {
                Alert.alert("Sign-In", "Sign-in is already in progress.");
            } else if (err.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
                Alert.alert("Error", "Google Play Services not available.");
            } else {
                Alert.alert("Google Sign-In Failed", err?.message || "Something went wrong.");
            }
        } finally {
            setGoogleLoading(false);
        }
    };

    // ── Email/Password Login ──────────────────────────────────────────────────
    const handleLogin = async () => {
        if (!email.trim() || !password.trim()) {
            Alert.alert("Missing Fields", "Please enter your email and password.");
            return;
        }
        try {
            setLoading(true);
            const { data } = await axios.post(`${API}/auth/login`, {
                email: email.trim(),
                password,
            });
            await dispatch(persistAuth(data.token, data.user));
            router.replace("/(tabs)/Dashboard");
        } catch (err) {
            Alert.alert("Login Failed", err?.response?.data?.message || "Invalid credentials.");
        } finally {
            setLoading(false);
        }
    };

    // ── Email/Password Sign-Up ────────────────────────────────────────────────
    const handleSignup = async () => {
        if (!name.trim() || !email.trim() || !phone.trim() || !password.trim()) {
            Alert.alert("Missing Fields", "Please fill in all fields.");
            return;
        }
        try {
            setLoading(true);
            await axios.post(`${API}/auth/signup`, {
                name: name.trim(),
                email: email.trim(),
                phone: phone.trim(),
                password,
            });
            Alert.alert("Account Created", "You can now sign in.", [
                { text: "OK", onPress: () => setTab("login") },
            ]);
        } catch (err) {
            Alert.alert("Sign-Up Failed", err?.response?.data?.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    // ─────────────────────────────────────────────────────────────────────────
    return (
        <KeyboardAvoidingView
            style={{ flex: 1, backgroundColor: "#0f172a" }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
            <ScrollView
                contentContainerStyle={{
                    flexGrow: 1,
                    justifyContent: "center",
                    paddingHorizontal: 28,
                    paddingVertical: 48,
                }}
                keyboardShouldPersistTaps="handled"
            >
                {/* ── Header ── */}
                <View style={{ alignItems: "center", marginBottom: 36 }}>
                    <View style={{
                        width: 64, height: 64, borderRadius: 20,
                        backgroundColor: "#14532d",
                        alignItems: "center", justifyContent: "center",
                        marginBottom: 16,
                        shadowColor: "#22c55e",
                        shadowOpacity: 0.4,
                        shadowRadius: 16,
                        shadowOffset: { width: 0, height: 4 },
                        elevation: 8,
                    }}>
                        <Ionicons name="wallet-outline" size={32} color="#4ade80" />
                    </View>
                    <Text style={{ color: "#fff", fontSize: 28, fontWeight: "800", letterSpacing: 0.5 }}>
                        Expenso
                    </Text>
                    <Text style={{ color: "#64748b", fontSize: 14, marginTop: 6 }}>
                        Your personal finance manager
                    </Text>
                </View>

                {/* ── Tab Switcher ── */}
                <View style={{
                    flexDirection: "row",
                    backgroundColor: "#1e293b",
                    borderRadius: 14,
                    padding: 4,
                    marginBottom: 28,
                }}>
                    {["login", "signup"].map((t) => (
                        <TouchableOpacity
                            key={t}
                            onPress={() => setTab(t)}
                            style={{
                                flex: 1,
                                paddingVertical: 10,
                                borderRadius: 11,
                                alignItems: "center",
                                backgroundColor: tab === t ? "#0f172a" : "transparent",
                                elevation: tab === t ? 4 : 0,
                            }}
                        >
                            <Text style={{
                                color: tab === t ? "#fff" : "#64748b",
                                fontWeight: tab === t ? "700" : "400",
                                fontSize: 14,
                            }}>
                                {t === "login" ? "Sign In" : "Sign Up"}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* ── Google Button ── */}
                <TouchableOpacity
                    onPress={handleGoogleSignIn}
                    disabled={googleLoading || loading}
                    style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: "#1e293b",
                        borderWidth: 1,
                        borderColor: "#334155",
                        borderRadius: 14,
                        paddingVertical: 14,
                        marginBottom: 20,
                    }}
                    activeOpacity={0.75}
                >
                    {googleLoading ? (
                        <ActivityIndicator size="small" color="#4ade80" />
                    ) : (
                        <>
                            <GoogleLogo />
                            <Text style={{ color: "#fff", fontWeight: "600", fontSize: 15 }}>
                                Continue with Google
                            </Text>
                        </>
                    )}
                </TouchableOpacity>

                {/* ── Divider ── */}
                <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 20 }}>
                    <View style={{ flex: 1, height: 1, backgroundColor: "#1e293b" }} />
                    <Text style={{ color: "#475569", marginHorizontal: 12, fontSize: 13 }}>or</Text>
                    <View style={{ flex: 1, height: 1, backgroundColor: "#1e293b" }} />
                </View>

                {/* ── Form ── */}
                {tab === "signup" && (
                    <>
                        <InputField
                            icon="person-outline"
                            placeholder="Full Name"
                            value={name}
                            onChangeText={setName}
                        />
                        <InputField
                            icon="call-outline"
                            placeholder="Phone Number"
                            value={phone}
                            onChangeText={setPhone}
                            keyboardType="phone-pad"
                        />
                    </>
                )}

                <InputField
                    icon="mail-outline"
                    placeholder="Email Address"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                <InputField
                    icon="lock-closed-outline"
                    placeholder="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    rightIcon={showPassword ? "eye-off-outline" : "eye-outline"}
                    onRightIconPress={() => setShowPassword(!showPassword)}
                />

                {tab === "login" && (
                    <TouchableOpacity
                        style={{ alignSelf: "flex-end", marginBottom: 24, marginTop: -4 }}
                    >
                        <Text style={{ color: "#4ade80", fontSize: 13 }}>Forgot password?</Text>
                    </TouchableOpacity>
                )}

                {/* ── Submit ── */}
                <TouchableOpacity
                    onPress={tab === "login" ? handleLogin : handleSignup}
                    disabled={loading || googleLoading}
                    style={{
                        backgroundColor: loading ? "#14532d" : "#16a34a",
                        borderRadius: 14,
                        paddingVertical: 15,
                        alignItems: "center",
                        marginTop: tab === "signup" ? 8 : 0,
                        shadowColor: "#22c55e",
                        shadowOpacity: 0.35,
                        shadowRadius: 10,
                        shadowOffset: { width: 0, height: 4 },
                        elevation: 6,
                    }}
                    activeOpacity={0.8}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={{ color: "#fff", fontWeight: "700", fontSize: 16 }}>
                            {tab === "login" ? "Sign In" : "Create Account"}
                        </Text>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
