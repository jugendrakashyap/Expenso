import { View, Text, TouchableOpacity, BackHandler, ScrollView } from 'react-native'
import { useEffect } from 'react'
import { router } from 'expo-router';

const Note = () => {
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
        <ScrollView className="flex-1 bg-black p-3">
            <TouchableOpacity className="w-10 h-10 rounded-full pb-2 bg-white flex justify-center z-10 items-center border border-white absolute top-0 left-0">
                <Text className="text-black font-bold text-4xl">+</Text>
            </TouchableOpacity>
            <View className="flex flex-row flex-wrap justify-between gap-6">
                <View className="w-48 h-60 border border-white"></View>
                <View className="w-48 h-60 border border-white"></View>
                <View className="w-48 h-60 border border-white"></View>
                <View className="w-48 h-60 border border-white"></View>
                <View className="w-48 h-60 border border-white"></View>
                <View className="w-48 h-60 border border-white"></View>
                <View className="w-48 h-60 border border-white"></View>
                <View className="w-48 h-60 border border-white"></View>
            </View>
        </ScrollView>
    )
}

export default Note