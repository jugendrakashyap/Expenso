import { View, Text } from 'react-native'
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
    const [localIp, setLocalIp] = useState('');
    const [info, setInfo] = useState({});
    const [speed, setSpeed] = useState(null);
    const [location, setLocation] = useState(null);

    const borderColor = isDark ? '#333' : '#e5e7eb';
    const labelColor = isDark ? '#9ca3af' : '#6b7280';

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
        };
        fetchBattery();
        const id = setInterval(fetchBattery, 30000);
        return () => clearInterval(id);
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
        const id = setInterval(testSpeed, 15000);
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
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') return;
            const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
            setLocation(loc.coords);
        })();
    }, []);

    const h = date.getHours();
    const h12 = String(h % 12 || 12).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    const sec = String(date.getSeconds()).padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    const dayStr = date.toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'short' });

    const batteryColor = batteryLevel > 50 ? '#22c55e' : batteryLevel > 20 ? '#f59e0b' : '#ef4444';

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
                {[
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
                ) : null)}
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
