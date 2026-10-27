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
    Image,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { useDispatch } from "react-redux";
import { persistAuth } from "../redux/authSlice";
import { GoogleSignin, statusCodes } from "@react-native-google-signin/google-signin";

// ─── Server base URL ──────────────────────────────────────────────────────────
// For Android emulator use 10.0.2.2; for a physical device use your LAN IP
const API = "https://expenso-zvdm.onrender.com";

// ─── Google Web Client ID ─────────────────────────────────────────────────────
// This is the Web OAuth Client ID from Google Cloud Console.
// The SAME ID used in your nextApp/.env.local as GOOGLE_CLIENT_ID.
const WEB_CLIENT_ID = "891622997666-7bukeptafs1k1kgvu907las2fp3c248k.apps.googleusercontent.com";

GoogleSignin.configure({
    webClientId: WEB_CLIENT_ID,
});

// ─── Sub-components ───────────────────────────────────────────────────────────
const GoogleLogo = () => (
    <View className="w-5 h-5 rounded-full bg-white items-center justify-center border border-slate-200 mr-2.5">
        <Text className="text-blue-500 font-extrabold text-xs">G</Text>
    </View>
);

function InputField({ icon, placeholder, value, onChangeText, secureTextEntry, keyboardType, autoCapitalize, rightIcon, onRightIconPress }) {
    return (
        <View className="flex-row items-center bg-slate-800 rounded-2xl border border-slate-700 mb-3.5 px-3.5 py-3">
            <Ionicons name={icon} size={18} color="#64748b" className="mr-2.5" />
            <TextInput
                className="flex-1 text-white text-base py-0"
                placeholder={placeholder}
                placeholderTextColor="#64748b"
                value={value}
                onChangeText={onChangeText}
                secureTextEntry={secureTextEntry}
                keyboardType={keyboardType || "default"}
                autoCapitalize={autoCapitalize || "sentences"}
            />
            {rightIcon && (
                <TouchableOpacity onPress={onRightIconPress}>
                    <Ionicons name={rightIcon} size={18} color="#64748b" />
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
            const response = await GoogleSignin.signIn();
            
            // In v16 of @react-native-google-signin/google-signin, response structure is response.data?.user or response.user
            const user = response.data?.user || response.user;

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
            if (err?.code === statusCodes?.SIGN_IN_CANCELLED) {
                // user cancelled
            } else if (err?.code === statusCodes?.IN_PROGRESS) {
                Alert.alert("Sign-In", "Sign-in is already in progress.");
            } else if (err?.code === statusCodes?.PLAY_SERVICES_NOT_AVAILABLE) {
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
            className="flex-1 bg-slate-900"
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
                <View className="items-center mb-8">
                    <Image
                        source={require("../assets/icon/logo.png")}
                        className="w-16 h-16 rounded-2xl mb-4"
                        resizeMode="contain"
                    />
                    <Text className="text-white text-3xl font-extrabold tracking-wide">
                        Expenso
                    </Text>
                    <Text className="text-slate-400 text-sm mt-1.5">
                        Your personal finance manager
                    </Text>
                </View>

                {/* ── Tab Switcher ── */}
                <View className="flex-row bg-slate-800 rounded-2xl p-1 mb-7">
                    {["login", "signup"].map((t) => (
                        <TouchableOpacity
                            key={t}
                            onPress={() => setTab(t)}
                            className={`flex-1 py-2.5 rounded-xl items-center ${tab === t ? 'bg-slate-900' : 'bg-transparent'}`}
                        >
                            <Text className={`text-sm ${tab === t ? 'text-white font-bold' : 'text-slate-400 font-normal'}`}>
                                {t === "login" ? "Sign In" : "Sign Up"}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* ── Google Button ── */}
                <TouchableOpacity
                    onPress={handleGoogleSignIn}
                    disabled={googleLoading || loading}
                    className="flex-row items-center justify-center bg-slate-800 border border-slate-700 rounded-2xl py-3.5 mb-5"
                    activeOpacity={0.75}
                >
                    {googleLoading ? (
                        <ActivityIndicator size="small" color="#4ade80" />
                    ) : (
                        <>
                            <GoogleLogo />
                            <Text className="text-white font-semibold text-base">
                                Continue with Google
                            </Text>
                        </>
                    )}
                </TouchableOpacity>

                {/* ── Divider ── */}
                <View className="flex-row items-center mb-5">
                    <View className="flex-1 h-px bg-slate-800" />
                    <Text className="text-slate-500 mx-3 text-xs">or</Text>
                    <View className="flex-1 h-px bg-slate-800" />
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
                        onPress={() => router.push('/ForgotPassword')}
                        className="self-end -mt-1 mb-6"
                    >
                        <Text className="text-emerald-400 text-xs">Forgot password?</Text>
                    </TouchableOpacity>
                )}

                {/* ── Submit ── */}
                <TouchableOpacity
                    onPress={tab === "login" ? handleLogin : handleSignup}
                    disabled={loading || googleLoading}
                    className={`rounded-2xl py-3.5 items-center ${loading ? 'bg-emerald-900' : 'bg-emerald-600'} ${tab === 'signup' ? 'mt-2' : ''}`}
                    activeOpacity={0.8}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text className="text-white font-bold text-base">
                            {tab === "login" ? "Sign In" : "Create Account"}
                        </Text>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
