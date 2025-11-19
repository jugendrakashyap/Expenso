import { View, Text } from 'react-native'
import { useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme } from '../app/theme';

const TimeCard = () => {
    const [colorScheme, setColorScheme] = useColorScheme();
    const [date, setDate] = useState(new Date());

    useEffect(() => {
        setInterval(() => setDate(new Date()), 1000);
    }, []);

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
        <View className="p-6 border border-gray-200 rounded-xl">
            <Text
                className="text-3xl font-bold"
                style={{ color: colorScheme === "d" ? darkTheme.text : lightTheme.text }}>
                {hours12 < 10 ? `0${hours12}` : hours12}:{minutes < 10 ? `0${minutes}` : minutes}:
                <Text className="text-green-500">{seconds < 10 ? `0${seconds}` : seconds}</Text> <Text className="text-sm text-gray-400">{ampm}</Text>
            </Text>
            <Text className="text-lg" style={{ color: colorScheme === "d" ? darkTheme.text : lightTheme.text }}>
                <Text className="font-bold text-xl">{day}</Text> {month} {year} <Text className="">{dayOfWeek}</Text>
            </Text>
        </View>
    )
}

export default TimeCard