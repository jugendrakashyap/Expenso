import { View, FlatList, Text, BackHandler, useColorScheme, ScrollView, StatusBar } from 'react-native'
import { useState, useEffect } from 'react'
import { router } from 'expo-router';
import calenderData from '../../assets/appsData/Calender'
import { darkTheme, lightTheme } from '../theme';

function getMonthName() {
    const date = new Date();
    switch (date.getMonth()) {
        case 0:
            return "January";
            break;
        case 1:
            return "February";
            break;
        case 2:
            return "March";
            break;
        case 3:
            return "April";
            break;
        case 4:
            return "May";
            break;
        case 5:
            return "June";
            break;
        case 6:
            return "July";
            break;
        case 7:
            return "August";
            break;
        case 8:
            return "September";
            break;
        case 9:
            return "October";
            break;
        case 10:
            return calenderData.November;
            break;
        case 11:
            return "December";
            break;
    }
}

const Calender = () => {
    const [colorScheme, setColorScheme] = useColorScheme();
    let month = getMonthName();

    useEffect(() => {
        const backAction = () => {
            router.replace("/Dashboard");
            return true;
        };

        const backHandler = BackHandler.addEventListener(
            "hardwareBackPress",
            backAction
        );

        return () => backHandler.remove();
    }, [router]);
    return (
        <ScrollView className="flex-1 p-3 mt-8" style={colorScheme == "d" ? { backgroundColor: darkTheme.bg } : { backgroundColor: lightTheme.bg }}>
            <StatusBar barStyle="dark-content" hidden={false} />
            <Text className="text-2xl mb-4"
            style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}
            >{new Date().toLocaleString("en-IN", { month: "long", year: "numeric" })}</Text>
            <View className="w-full flex-row justify-between">
                <View className="w-14 items-center border border-white pb-1">
                    <Text className="text-red-500 text-xl">Sun</Text>
                </View>
                <View className="w-14 items-center border border-white pb-1">
                    <Text className="text-gray-400 text-xl">Mon</Text>
                </View>
                <View className="w-14 items-center border border-white pb-1">
                    <Text className="text-gray-400 text-xl">Tue</Text>
                </View>
                <View className="w-14 items-center border border-white pb-1">
                    <Text className="text-gray-400 text-xl">Wed</Text>
                </View>
                <View className="w-14 items-center border border-white pb-1">
                    <Text className="text-gray-400 text-xl">Thu</Text>
                </View>
                <View className="w-14 items-center border border-white pb-1">
                    <Text className="text-gray-400 text-xl">Fri</Text>
                </View>
                <View className="w-14 items-center border border-white pb-1">
                    <Text className="text-red-500 text-xl">Sat</Text>
                </View>
            </View>
            <View className="flex-row flex-wrap justify-between mt-3">
                {/* <FlatList
                className="flex-row flex-wrap mt-3 border border-white"
                data={calenderData.November}
                renderItem={({ item, index }) => (
                    <View className="w-14 h-14 mt-1 border border-white px-2" key={index}>
                        <Text className="text-gray-600 text-xl">{item}</Text>
                    </View>
                )}
            /> */}
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[0]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[1]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[2]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[3]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[4]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[5]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[6]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[7]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[8]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[9]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-white text-xl">{month[10]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[11]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[12]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[13]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[14]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[15]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[16]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[17]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[18]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[19]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[20]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[21]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[22]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[23]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-white text-xl">{month[24]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[25]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-white text-xl">{month[26]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[27]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[28]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-white text-xl">{month[29]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[30]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[31]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-white text-xl">{month[32]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-white text-xl">{month[33]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[34]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[35]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[36]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[37]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[38]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[39]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[40]}</Text>
                </View>
                <View className="w-14 h-14 mt-1 border border-white px-2">
                    <Text className="text-gray-600 text-xl">{month[41]}</Text>
                </View>
            </View>
            <View className="w-full border border-white mt-6 p-4">
                <Text className="text-white">5 November - <Text className="text-gray-400">Guru Nanak Jayanti</Text></Text>
                <Text className="text-white">19 November - <Text className="text-gray-400">Tamanna's Birthday</Text></Text>
                <Text className="text-white">21 November - <Text className="text-gray-400">Chaaru's Birthday</Text></Text>
                <Text className="text-white">24 November - <Text className="text-gray-400">Guru Tegh Bahadur's Martyrdom Day</Text></Text>
                <Text className="text-white">27 November - <Text className="text-gray-400">Adil Ahmed's Birthday</Text></Text>
                <Text className="text-white">27 November - <Text className="text-gray-400">Khushi Lodhiya's Birthday</Text></Text>
                <Text className="text-white">28 November - <Text className="text-gray-400">Abhishek's Birthday</Text></Text>
            </View>
        </ScrollView>
    )
}

export default Calender