import { View, Text, Animated } from 'react-native'
import { useEffect, useState, useRef } from 'react'
import * as Network from "expo-network"
import * as Location from "expo-location"
import * as Battery from "expo-battery"
import { AnimatedCircularProgress } from "react-native-circular-progress"
import useTheme from '../hooks/useTheme'

const TimeCard = () => {
    const { theme, isDark } = useTheme();
    const [date, setDate] = useState(new Date());
    const [batteryLevel, setBatteryLevel] = useState(0);
    const [isCharging, setIsCharging] = useState(false);
    const [localIp, setLocalIp] = useState('');
    const [info, setInfo] = useState({});
    const [speed, setSpeed] = useState(null);
    const [location, setLocation] = useState(null);

    const borderColor = isDark ? '#333' : '#e5e7eb';
    const labelColor = isDark ? '#9ca3af' : '#6b7280';
    const shimmerColor = isDark ? '#333' : '#e5e7eb';
    const shimmerHighlight = isDark ? '#444' : '#f3f4f6';

    const pulse = useRef(new Animated.Value(0)).current;
    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: false }),
                Animated.timing(pulse, { toValue: 0, duration: 800, useNativeDriver: false }),
            ])
        ).start();
    }, []);
    const shimmerBg = pulse.interpolate({ inputRange: [0, 1], outputRange: [shimmerColor, shimmerHighlight] });

    const isLoaded = !!(info.city && localIp);

    // Clock
    useEffect(() => {
        const id = setInterval(() => setDate(new Date()), 1000);
        return () => clearInterval(id);
    }, []);

    // Battery
    useEffect(() => {
        const fetchBattery = async () => {
            const level = await Battery.getBatteryLevelAsync();
            setBatteryLevel(Math.round(level * 100));
            const state = await Battery.getBatteryStateAsync();
            setIsCharging(state === Battery.BatteryState.CHARGING || state === Battery.BatteryState.FULL);
        };
        fetchBattery();
        const id = setInterval(fetchBattery, 30000);
        const sub = Battery.addBatteryStateListener(({ batteryState }) => {
            setIsCharging(batteryState === Battery.BatteryState.CHARGING || batteryState === Battery.BatteryState.FULL);
        });
        return () => { clearInterval(id); sub.remove(); };
    }, []);

    // Network speed
    useEffect(() => {
        const testSpeed = async () => {
            try {
                const url = `https://proof.ovh.net/files/1Mb.dat?t=${Date.now()}`;
                const start = Date.now();
                await fetch(url);
                const secs = (Date.now() - start) / 1000;
                setSpeed(((1 * 8) / secs).toFixed(1));
            } catch { }
        };
        testSpeed();
        const id = setInterval(testSpeed, 2000);
        return () => clearInterval(id);
    }, []);

    // IP info
    useEffect(() => {
        const fetchIP = async () => {
            try {
                const res = await fetch("http://ip-api.com/json/");
                setInfo(await res.json());
            } catch { }
        };
        fetchIP();
        const id = setInterval(fetchIP, 60000);
        return () => clearInterval(id);
    }, []);

    // Local IP + Location (one-time)
    useEffect(() => {
        Network.getIpAddressAsync().then(setLocalIp).catch(() => {});
        (async () => {
            try {
                const { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== 'granted') return;
                const loc = await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.Low,
                    mayShowUserSettingsDialog: false,
                });
                setLocation(loc.coords);
            } catch { }
        })();
    }, []);

    const h = date.getHours();
    const h12 = String(h % 12 || 12).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    const sec = String(date.getSeconds()).padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    const dayStr = date.toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'short' });

    const batteryColor = batteryLevel > 50 ? '#22c55e' : batteryLevel > 20 ? '#f59e0b' : '#ef4444';

    const Skeleton = ({ w, h = 10 }) => (
        <Animated.View style={{ width: w, height: h, borderRadius: 4, backgroundColor: shimmerBg }} />
    );

    return (
        <View style={{ borderColor, borderWidth: 1, borderRadius: 12, overflow: 'hidden' }}>
            {/* Top bar: clock + date */}
            <View className="flex-row justify-between items-center px-4 py-3" style={{ backgroundColor: isDark ? '#272727' : '#f9fafb' }}>
                <View className="flex-row items-end gap-1">
                    <Text style={{ color: theme.text }} className="text-2xl font-bold tracking-tight">
                        {h12}:{min}
                    </Text>
                    <Text style={{ color: labelColor }} className="text-base font-medium mb-0.5">:{sec}</Text>
                    <Text style={{ color: labelColor }} className="text-xs mb-1 ml-1">{ampm}</Text>
                </View>
                <Text style={{ color: labelColor }} className="text-sm">{dayStr}</Text>
            </View>

            {/* Info grid */}
            <View className="flex-row flex-wrap px-4 py-3 gap-y-2">
                {isLoaded ? [
                    { label: 'City',      value: info.city },
                    { label: 'Country',   value: info.country },
                    { label: 'ISP',       value: info.isp },
                    { label: 'Public IP', value: info.query },
                    { label: 'Local IP',  value: localIp },
                    { label: 'Lat/Lon',   value: location ? `${location.latitude?.toFixed(4)}, ${location.longitude?.toFixed(4)}` : null },
                ].map(({ label, value }) => value ? (
                    <View key={label} style={{ width: '50%' }}>
                        <Text style={{ color: labelColor }} className="text-xs">{label}</Text>
                        <Text style={{ color: theme.text }} className="text-xs font-medium" numberOfLines={1}>{value}</Text>
                    </View>
                ) : null) : [0,1,2,3,4,5].map(i => (
                    <View key={i} style={{ width: '50%', gap: 4 }}>
                        <Skeleton w={40} h={8} />
                        <Skeleton w={80} h={10} />
                    </View>
                ))}
            </View>

            {/* Bottom bar: speed + battery */}
            <View className="flex-row justify-between items-center px-4 py-2" style={{ borderTopWidth: 1, borderColor }}>
                <View className="flex-row items-center gap-1.5">
                    <View className="w-2 h-2 rounded-full bg-blue-500" />
                    <Text style={{ color: labelColor }} className="text-xs">
                        {speed ? `${speed} Mbps` : 'Testing...'}
                    </Text>
                </View>
                <View className="flex-row items-center gap-2">
                    {isCharging && <Text style={{ color: '#22c55e' }} className="text-xs">⚡</Text>}
                    <Text style={{ color: labelColor }} className="text-xs">{batteryLevel}%</Text>
                    <AnimatedCircularProgress
                        size={18}
                        width={3}
                        fill={batteryLevel}
                        tintColor={batteryColor}
                        backgroundColor={isDark ? '#444' : '#e5e7eb'}
                        rotation={0}
                    />
                </View>
            </View>
        </View>
    );
};

export default TimeCard;
