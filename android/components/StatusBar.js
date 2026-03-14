import { View, Text } from 'react-native'
import { useState, useEffect } from 'react'
import * as Battery from "expo-battery";
import * as Network from "expo-network";
import * as Location from "expo-location";
import { AnimatedCircularProgress } from "react-native-circular-progress";

export default function StatusBar() {
  const [date, setDate] = useState(new Date());
  const [batteryLevel, setBatteryLevel] = useState(0);
  const [localIp, setLocalIp] = useState(null);
  const [info, setInfo] = useState(null || {});
  const [speed, setSpeed] = useState(null);
  const [location, setLocation] = useState(null || {});

  useEffect(() => {
    setInterval(() => setDate(new Date()), 1000);
  }, []);

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    // Ask permission
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      alert("Permission denied");
      return;
    }

    // Get current position
    const loc = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    setLocation(loc.coords);
  };

  const testSpeed = async () => {
    try {
      const fileUrl = `https://proof.ovh.net/files/5Mb.dat?cacheBust=${Date.now()}`;

      const startTime = Date.now();

      await fetch(fileUrl);

      const endTime = Date.now();

      const duration = (endTime - startTime) / 1000;
      const fileSizeInMB = 5;

      const speedMbps = (fileSizeInMB * 8) / duration;

      setSpeed(speedMbps.toFixed(2));
    } catch (error) {
      console.log("Speed Test Error:", error.message);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      testSpeed();
    }, 2000); // every 2 seconds

    return () => clearInterval(interval); // cleanup
  }, []);

  useEffect(() => {
    setInterval(() => getBatteryLevel(), 2000) // every 10 seconds
  }, []);

  useEffect(() => {
    setInterval(() => fetchIPInfo(), 10000)
  }, []);

  const fetchIPInfo = async () => {
    try {
      const response = await fetch("http://ip-api.com/json/");
      const data = await response.json();
      setInfo(data);
    } catch (error) {
      console.log(error);
    }
  };

  const getBatteryLevel = async () => {
    const batteryLevel = await Battery.getBatteryLevelAsync();
    setBatteryLevel(Math.round(batteryLevel * 100)); // convert to %
  };

  useEffect(() => {
    getLocalIp();
  }, []);

  const getLocalIp = async () => {
    const ipAddress = await Network.getIpAddressAsync();
    setLocalIp(ipAddress);
  };

  const day = date.getDate();
  const month = date.toLocaleString('en-US', { month: 'short' });
  const year = date.getFullYear();
  const dayOfWeek = date.toLocaleString('en-US', { weekday: 'long' });
  const hours = date.getHours();
  const hours12 = hours % 12 || 12;
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  return (
    <View className="flex w-full bg-white dark:bg-[#202020] p-1 flex-row gap-4 h-8 border-b border-gray-200 dark:border-[#888] justify-between items-center">
      <View className="w-40 flex-row gap-1 justify-between items-center">
        <Text className="text-sm font-bold text-black dark:text-white">
          {hours12 < 10 ? `0${hours12}` : hours12}:{minutes < 10 ? `0${minutes}` : minutes}:
          <Text className="text-green-500">{seconds < 10 ? `0${seconds}` : seconds}</Text>
        </Text>
        <Text className="text-sm text-black dark:text-white">
          <Text className="font-bold text-sm">{day}</Text> {month} <Text className="">{dayOfWeek}</Text>
        </Text>
      </View>
      <View className="w-44 flex-row gap-1 justify-between items-center">
        <Text className="text-sm dark:text-white">{info.city || ""}</Text>
        <Text className="text-sm text-black dark:text-white">{parseInt(speed, 10) || ""} Mbps</Text>
        <View className="items-center flex justify-center">
          <AnimatedCircularProgress
            size={16}
            width={3}
            fill={batteryLevel}
            tintColor="#22c55e"
            backgroundColor="#e5e7eb"
            rotation={0}
          />
        </View>
      </View>
    </View>
  )
}