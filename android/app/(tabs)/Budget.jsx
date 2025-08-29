import { View, Text, FlatList, TouchableOpacity, Image } from 'react-native'
import { useEffect, useState } from 'react'
import axios from "axios"
import '../global.css'
import Feather from '@expo/vector-icons/Feather';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

const Budget = () => {
    const [loading, setLoading] = useState(true);
    const [entries, setEntries] = useState([]);
    useEffect(() => {
        const fetchData = async () => {
            await axios.get('https://expenso-zvdm.onrender.com/entries')
                .then(res => {
                    setEntries(res.data);
                })
                .catch(err => console.log(err))
                .finally(setLoading(false))
        }
        fetchData()
    }, [])

    if (loading) {
        return (
            <View className="p-6 flex items-center justify-center h-full">
                <View className="text-center">
                    <View className="animate-spin rounded-full h-12 w-12 border-l-2 border-blue-600 mx-auto mb-4"></View>
                    <Text className="text-gray-600">Loading...</Text>
                </View>
            </View>
        );
    }
    return (
        <View>
            <View className="flex flex-row gap-2 px-5 py-3 bg-gray-50 my-2 mx-2 rounded-lg border border-gray-300">
                <Text className="w-8 font-medium">No.</Text>
                <Text className="w-28 font-medium">Date</Text>
                <Text className="w-16 font-medium">Amount</Text>
                <Text className="w-16 font-medium">Source</Text>
                <Text className="w-16 font-medium">Action</Text>
            </View>
            <FlatList
                className="bg-gray-200"
                data={entries} // your array
                renderItem={({ item, index }) => (
                    <TouchableOpacity>
                        <View className="flex flex-row items-center gap-2 px-5 py-3 bg-white mt-2 mx-2 rounded-lg shadow border border-gray-300" key={index}>
                            <Text className="w-8">{index + 1}</Text>
                            <Text className="w-28">{new Date(item.date).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric"
                            })}</Text>
                            <Text className="w-16">{item.amount}</Text>
                            <Text className="w-16">{item.incomeSource}</Text>
                            <View className="flex flex-row gap-4">
                                <TouchableOpacity className="rounded bg-green-300">
                                    <Feather className="px-2 py-1" name="edit" size={18} color="black" />
                                </TouchableOpacity>
                                <TouchableOpacity className="rounded bg-red-600">
                                    <MaterialCommunityIcons name="delete-forever-outline" size={22} color="white" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </TouchableOpacity>
                )}
            />
        </View>
    )
}

export default Budget