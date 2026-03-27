import { View, Text } from 'react-native'
import { useEffect, useState } from 'react'
import * as Network from "expo-network"
import * as Location from "expo-location"

import StatusBar from './StatusBar'

const TimeCard = () => {

    const [localIp, setLocalIp] = useState(null)
    const [info, setInfo] = useState({})
    const [location, setLocation] = useState({})

    // Get Location
    useEffect(() => {
        getLocation()
    }, [])

    const getLocation = async () => {
        const { status } = await Location.requestForegroundPermissionsAsync()

        if (status !== "granted") {
            alert("Permission denied")
            return
        }

        const loc = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.High,
        })

        setLocation(loc.coords)
    }

    // Get Public IP info
    useEffect(() => {
        fetchIPInfo()
    }, [])

    const fetchIPInfo = async () => {
        try {
            const response = await fetch("http://ip-api.com/json/")
            const data = await response.json()
            setInfo(data)
        } catch (error) {
            console.log(error)
        }
    }

    // Get Local IP
    useEffect(() => {
        getLocalIp()
    }, [])

    const getLocalIp = async () => {
        const ipAddress = await Network.getIpAddressAsync()
        setLocalIp(ipAddress)
    }

    return (
        <>
            <StatusBar />
            <View className="p-6 border border-gray-200 dark:border-[#888] rounded-xl">
                <Text className="text-sm text-black dark:text-white">Local IP: {localIp || ""}</Text>
                <Text className="text-sm text-black dark:text-white">Public IP: {info.query || ""}</Text>
                <Text className="text-sm text-black dark:text-white">ISP: {info.as || ""}</Text>
                <Text className="text-sm text-black dark:text-white">Location: {info.lat + ", " + info.lon|| ""}</Text>
                <Text className="text-sm text-black dark:text-white">City: {info.city || ""}</Text>
                <Text className="text-sm text-black dark:text-white">Zip: {info.zip || ""}</Text>
                <Text className="text-sm text-black dark:text-white">Country: {info.country || ""}</Text>
                <Text className="text-sm text-black dark:text-white">Latitude: {location?.latitude || ""}</Text>
                <Text className="text-sm text-black dark:text-white">Longitude: {location?.longitude || ""}</Text>
                <Text className="text-sm text-black dark:text-white">Accuracy: {location?.accuracy || ""}</Text>
                <Text className="text-sm text-black dark:text-white">Altitude: {location?.altitude || ""}</Text>
            </View>
        </>
    )
}

export default TimeCard