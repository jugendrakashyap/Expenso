import { View, Text, Animated, TouchableOpacity } from 'react-native'
import { useEffect, useState, useRef } from 'react'
import * as Network from "expo-network"
import * as Location from "expo-location"
import * as Battery from "expo-battery"
import * as FileSystem from "expo-file-system"
import { AnimatedCircularProgress } from "react-native-circular-progress"
import { Ionicons } from '@expo/vector-icons'
import useTheme from '../hooks/useTheme'

const getWeatherDetails = (code) => {
    if (code === 0) return 'Clear Sky';
    if ([1, 2, 3].includes(code)) return 'Partly Cloudy';
    if ([45, 48].includes(code)) return 'Foggy';
    if ([51, 53, 55].includes(code)) return 'Drizzle';
    if ([61, 63, 65, 80, 81, 82].includes(code)) return 'Rain';
    if ([71, 73, 75, 85, 86].includes(code)) return 'Snow';
    if ([95, 96, 99].includes(code)) return 'Thunderstorm';
    return 'Cloudy';
};

const getAqiText = (aqi) => {
    if (aqi == null) return null;
    if (aqi <= 50) return `${aqi} (Good)`;
    if (aqi <= 100) return `${aqi} (Moderate)`;
    if (aqi <= 150) return `${aqi} (Sensitive)`;
    if (aqi <= 200) return `${aqi} (Unhealthy)`;
    if (aqi <= 300) return `${aqi} (Very Poor)`;
    return `${aqi} (Hazardous)`;
};

const getUvText = (uv) => {
    if (uv == null) return null;
    const rounded = Math.round(uv);
    if (rounded <= 2) return `${rounded} (Low)`;
    if (rounded <= 5) return `${rounded} (Moderate)`;
    if (rounded <= 7) return `${rounded} (High)`;
    if (rounded <= 10) return `${rounded} (Very High)`;
    return `${rounded} (Extreme)`;
};

const formatTimeStr = (isoStr) => {
    if (!isoStr) return null;
    try {
        const d = new Date(isoStr);
        return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    } catch {
        return null;
    }
};

const getDistanceMeters = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

const TimeCard = () => {
    const { theme, isDark } = useTheme();
    const [date, setDate] = useState(new Date());
    const [batteryLevel, setBatteryLevel] = useState(0);
    const [isCharging, setIsCharging] = useState(false);
    const [localIp, setLocalIp] = useState('');
    const [info, setInfo] = useState({});
    const [speed, setSpeed] = useState(null);
    const [ping, setPing] = useState(null);
    const [location, setLocation] = useState(null);
    const [gpsSpeed, setGpsSpeed] = useState(0);
    const prevLocRef = useRef(null);
    const [storage, setStorage] = useState(null);
    const [connectionType, setConnectionType] = useState(null);

    // Weather state
    const [weatherData, setWeatherData] = useState({
        temp: null,
        feelsLike: null,
        condition: null,
        humidity: null,
        wind: null,
        uv: null,
        sunrise: null,
        sunset: null,
        aqi: null,
    });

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

    const [isLoaded, setIsLoaded] = useState(false);
    useEffect(() => {
        const timer = setTimeout(() => setIsLoaded(true), 1200);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (info.city || localIp) setIsLoaded(true);
    }, [info.city, localIp]);

    // Clock
    useEffect(() => {
        const id = setInterval(() => setDate(new Date()), 1000);
        return () => clearInterval(id);
    }, []);

    // Battery
    useEffect(() => {
        const fetchBattery = async () => {
            try {
                const level = await Battery.getBatteryLevelAsync();
                setBatteryLevel(Math.round(level * 100));
                const state = await Battery.getBatteryStateAsync();
                setIsCharging(state === Battery.BatteryState.CHARGING || state === Battery.BatteryState.FULL);
            } catch { }
        };
        fetchBattery();
        const id = setInterval(fetchBattery, 30000);
        const sub = Battery.addBatteryStateListener(({ batteryState }) => {
            setIsCharging(batteryState === Battery.BatteryState.CHARGING || batteryState === Battery.BatteryState.FULL);
        });
        return () => { clearInterval(id); sub.remove(); };
    }, []);

    // Storage capacity & free space
    useEffect(() => {
        const fetchStorage = async () => {
            try {
                const freeBytes = await FileSystem.getFreeDiskStorageAsync();
                const totalBytes = await FileSystem.getTotalDiskCapacityAsync();
                const freeGB = (freeBytes / (1024 ** 3)).toFixed(1);
                const totalGB = Math.round(totalBytes / (1024 ** 3));
                setStorage(`${freeGB}G / ${totalGB}G`);
            } catch { }
        };
        fetchStorage();
    }, []);

    // Network connection type
    useEffect(() => {
        const fetchNetworkState = async () => {
            try {
                const net = await Network.getNetworkStateAsync();
                if (net.type === Network.NetworkStateType.WIFI) {
                    setConnectionType('Wi-Fi');
                } else if (net.type === Network.NetworkStateType.CELLULAR) {
                    setConnectionType('Cellular');
                } else if (!net.isConnected) {
                    setConnectionType('Offline');
                } else {
                    setConnectionType('Connected');
                }
            } catch { }
        };
        fetchNetworkState();
        const id = setInterval(fetchNetworkState, 15000);
        return () => clearInterval(id);
    }, []);

    // Ping / Latency test
    useEffect(() => {
        const testPing = async () => {
            try {
                const start = Date.now();
                await fetch('https://1.1.1.1/cdn-cgi/trace', { method: 'HEAD', cache: 'no-store' });
                setPing(`${Date.now() - start} ms`);
            } catch {
                setPing(null);
            }
        };
        testPing();
        const id = setInterval(testPing, 6000);
        return () => clearInterval(id);
    }, []);

    // Network speed (runs every 30s to conserve mobile data)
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
        const id = setInterval(testSpeed, 30000);
        return () => clearInterval(id);
    }, []);

    // IP info with secure HTTPS and multi-provider fallback - auto-updates every 30 seconds
    useEffect(() => {
        const fetchIP = async () => {
            // Also refresh local IP alongside ISP
            Network.getIpAddressAsync().then(setLocalIp).catch(() => { });

            // 1. Primary: ipwho.is (fast HTTPS, zero CORS issues, full ISP + geo details)
            try {
                const res = await fetch(`https://ipwho.is/?_t=${Date.now()}`, { cache: 'no-store' }).then(r => r.json());
                if (res && res.success !== false && res.ip) {
                    setInfo({
                        isp: res.connection?.isp || res.isp || 'Internet',
                        city: res.city || '',
                        zip: res.postal || '',
                        lat: res.latitude,
                        lon: res.longitude,
                        query: res.ip,
                    });
                    return;
                }
            } catch { }

            // 2. Secondary HTTPS fallback: freeipapi.com
            try {
                const res = await fetch(`https://freeipapi.com/api/json?_t=${Date.now()}`, { cache: 'no-store' }).then(r => r.json());
                if (res && res.ipAddress) {
                    setInfo({
                        isp: res.asnOrganization || 'Internet',
                        city: res.cityName || '',
                        zip: res.zipCode || '',
                        lat: res.latitude,
                        lon: res.longitude,
                        query: res.ipAddress,
                    });
                    return;
                }
            } catch { }

            // 3. Tertiary fallback: ip-api.com
            try {
                const res = await fetch(`http://ip-api.com/json/?_t=${Date.now()}`).then(r => r.json());
                if (res && res.query) {
                    setInfo(res);
                }
            } catch { }
        };
        fetchIP();
        const id = setInterval(fetchIP, 30000);
        return () => clearInterval(id);
    }, []);

    // Local IP + Location
    useEffect(() => {
        Network.getIpAddressAsync().then(setLocalIp).catch(() => { });
        let sub = null;
        (async () => {
            try {
                let { status } = await Location.getForegroundPermissionsAsync();
                if (status !== 'granted') {
                    const req = await Location.requestForegroundPermissionsAsync();
                    status = req.status;
                }
                if (status !== 'granted') return;

                const last = await Location.getLastKnownPositionAsync().catch(() => null);
                if (last?.coords) {
                    setLocation(last.coords);
                    if (last.coords.speed != null && last.coords.speed > 0) {
                        setGpsSpeed(last.coords.speed * 3.6);
                    }
                    prevLocRef.current = {
                        latitude: last.coords.latitude,
                        longitude: last.coords.longitude,
                        time: last.timestamp || Date.now(),
                    };
                }

                const loc = await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.High,
                    mayShowUserSettingsDialog: true,
                }).catch(() => null);
                if (loc?.coords) {
                    setLocation(loc.coords);
                    if (loc.coords.speed != null && loc.coords.speed > 0) {
                        setGpsSpeed(loc.coords.speed * 3.6);
                    }
                    prevLocRef.current = {
                        latitude: loc.coords.latitude,
                        longitude: loc.coords.longitude,
                        time: loc.timestamp || Date.now(),
                    };
                }

                sub = await Location.watchPositionAsync(
                    {
                        accuracy: Location.Accuracy.High,
                        timeInterval: 1000,
                        distanceInterval: 0,
                    },
                    (newLoc) => {
                        const newCoords = newLoc.coords;
                        setLocation(newCoords);
                        const now = newLoc.timestamp || Date.now();
                        let calculatedSpeedKmh = 0;

                        if (newCoords.speed != null && newCoords.speed > 0) {
                            calculatedSpeedKmh = newCoords.speed * 3.6;
                        } else if (prevLocRef.current) {
                            const prev = prevLocRef.current;
                            const timeDeltaSec = (now - prev.time) / 1000;
                            if (timeDeltaSec >= 0.5 && timeDeltaSec <= 10) {
                                const distMeters = getDistanceMeters(
                                    prev.latitude,
                                    prev.longitude,
                                    newCoords.latitude,
                                    newCoords.longitude
                                );
                                if (distMeters >= 1.0) {
                                    calculatedSpeedKmh = (distMeters / timeDeltaSec) * 3.6;
                                }
                            }
                        }

                        prevLocRef.current = {
                            latitude: newCoords.latitude,
                            longitude: newCoords.longitude,
                            time: now,
                        };

                        setGpsSpeed(calculatedSpeedKmh);
                    }
                ).catch(() => null);
            } catch { }
        })();
        return () => { sub?.remove(); };
    }, []);

    // Weather & Air Quality from Open-Meteo
    useEffect(() => {
        const lat = location?.latitude || info?.lat;
        const lon = location?.longitude || info?.lon;
        if (!lat || !lon) return;

        const fetchFullWeather = async () => {
            try {
                const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=sunrise,sunset,uv_index_max&timezone=auto`;
                const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi&timezone=auto`;

                const [wRes, aRes] = await Promise.all([
                    fetch(weatherUrl).then(r => r.json()).catch(() => null),
                    fetch(aqiUrl).then(r => r.json()).catch(() => null),
                ]);

                if (wRes?.current) {
                    const c = wRes.current;
                    const d = wRes.daily || {};
                    const cond = getWeatherDetails(c.weather_code);

                    setWeatherData({
                        temp: `${Math.round(c.temperature_2m)}°C`,
                        feelsLike: c.apparent_temperature != null ? `${Math.round(c.apparent_temperature)}°C` : null,
                        condition: cond,
                        humidity: c.relative_humidity_2m != null ? `${c.relative_humidity_2m}%` : null,
                        wind: c.wind_speed_10m != null ? `${Math.round(c.wind_speed_10m)} km/h` : null,
                        uv: getUvText(d.uv_index_max?.[0]),
                        sunrise: formatTimeStr(d.sunrise?.[0]),
                        sunset: formatTimeStr(d.sunset?.[0]),
                        aqi: getAqiText(aRes?.current?.us_aqi),
                    });
                }
            } catch { }
        };

        fetchFullWeather();
        const id = setInterval(fetchFullWeather, 300000); // refresh every 5 min
        return () => clearInterval(id);
    }, [location?.latitude, location?.longitude, info?.lat, info?.lon]);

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

    // Categorized Sections
    const sections = [
        {
            title: 'Weather & Climate',
            items: [
                { label: 'Temp', value: weatherData.temp },
                { label: 'Feels Like', value: weatherData.feelsLike },
                { label: 'Condition', value: weatherData.condition },
                { label: 'Air Quality', value: weatherData.aqi },
                { label: 'Humidity', value: weatherData.humidity },
                { label: 'Wind Speed', value: weatherData.wind },
                { label: 'UV Index', value: weatherData.uv },
                { label: 'Sunrise', value: weatherData.sunrise },
                { label: 'Sunset', value: weatherData.sunset },
            ]
        },
        {
            title: 'Network & ISP',
            items: [
                { label: 'ISP', value: info.isp },
                { label: 'ISP City', value: info.city },
                { label: 'ZIP Code', value: info.zip },
                { label: 'Coordinates', value: info.lat ? `${info.lat?.toFixed(2)}°, ${info.lon?.toFixed(2)}°` : null },
                { label: 'Public IP', value: info.query },
                { label: 'Local IP', value: localIp },
            ]
        },
        {
            title: 'Device',
            items: [
                {
                    label: 'Coordinates',
                    value: location
                        ? `${location.latitude?.toFixed(2)}°, ${location.longitude?.toFixed(2)}°`
                        : (info.lat ? `${info.lat?.toFixed(2)}°, ${info.lon?.toFixed(2)}°` : null)
                },
                {
                    label: 'Accuracy',
                    value: location?.accuracy != null
                        ? `±${Math.round(location.accuracy)} m`
                        : (location ? 'Detecting...' : 'Locating...')
                },
                {
                    label: 'Speed',
                    value: location
                        ? `${gpsSpeed >= 10 ? Math.round(gpsSpeed) : gpsSpeed.toFixed(1)} km/h`
                        : '0.0 km/h'
                },
            ]
        }
    ];

    return (
        <View className="border rounded-xl overflow-hidden" style={{ borderColor }}>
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

            {/* Categorized Sections */}
            {sections.map((section, sIdx) => (
                <View key={section.title}>
                    <View className="h-[1px] opacity-60" style={{ backgroundColor: borderColor }} />
                    <View className="px-4 pt-2.5 pb-3">
                        <Text className="text-[10px] font-bold uppercase tracking-widest mb-2 opacity-60" style={{ color: labelColor }}>
                            {section.title}
                        </Text>
                        <View className="flex-row flex-wrap gap-y-2.5">
                            {isLoaded ? section.items.map(({ label, value }, itemIdx) => {
                                const colIdx = itemIdx % 3;
                                return (
                                    <View
                                        key={label}
                                        style={{
                                            width: '33.33%',
                                            paddingRight: colIdx === 2 ? 0 : 8,
                                            paddingLeft: colIdx === 0 ? 0 : (colIdx === 1 ? 4 : 8),
                                        }}
                                    >
                                        <Text
                                            className="text-[11px] mb-0.5"
                                            style={{ color: labelColor }}
                                            numberOfLines={1}
                                        >
                                            {label}
                                        </Text>
                                        {value ? (
                                            <Text
                                                className="text-xs font-semibold"
                                                style={{ color: theme.text }}
                                                numberOfLines={1}
                                            >
                                                {value}
                                            </Text>
                                        ) : (
                                            <View style={{ marginTop: 2 }}>
                                                <Skeleton w={45} h={10} />
                                            </View>
                                        )}
                                    </View>
                                );
                            }) : section.items.map((_, i) => {
                                const colIdx = i % 3;
                                return (
                                    <View
                                        key={i}
                                        style={{
                                            width: '33.33%',
                                            paddingRight: colIdx === 2 ? 0 : 8,
                                            paddingLeft: colIdx === 0 ? 0 : (colIdx === 1 ? 4 : 8),
                                            gap: 4,
                                        }}
                                    >
                                        <Skeleton w={35} h={8} />
                                        <Skeleton w={60} h={10} />
                                    </View>
                                );
                            })}
                        </View>
                    </View>
                </View>
            ))}

            {/* Bottom bar: speed + ping + battery */}
            <View className="flex-row justify-between items-center px-4 py-2 border-t" style={{ borderColor }}>
                <View className="flex-row items-center gap-3">
                    <View className="flex-row items-center gap-1.5">
                        <View className="w-2 h-2 rounded-full bg-blue-500" />
                        <Text style={{ color: labelColor }} className="text-xs">
                            {connectionType ? `${connectionType} • ` : ''}{speed ? `${speed} Mbps` : 'Testing...'}
                        </Text>
                    </View>
                    {ping && (
                        <View className="flex-row items-center gap-1.5">
                            <View className="w-2 h-2 rounded-full bg-emerald-500" />
                            <Text style={{ color: labelColor }} className="text-xs">
                                {ping}
                            </Text>
                        </View>
                    )}
                </View>

                <View className="flex-row items-center gap-2">
                    {isCharging && <Ionicons name="flash" size={12} color={isDark ? '#ffffff' : '#000000'} />}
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
