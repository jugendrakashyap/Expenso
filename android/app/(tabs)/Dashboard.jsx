import { View, Text, StatusBar, ScrollView, Image, TouchableOpacity, useColorScheme } from 'react-native'
import { lightTheme, darkTheme } from '../theme';
import { router } from 'expo-router';
import BudgetSummaryCard from '../../components/BudgetSummaryCard';
import TimeCard from '../../components/TimeCard';
import { useEffect, useState } from 'react';
import axios from 'axios';

const Dashboard = () => {
  const [mode, setMode] = useColorScheme();
  const [holidays, setHolidays] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      await axios.get("https://jayantur13.github.io/calendar-bharat/calendar/2025.json")
        .then(res => {
          setHolidays(res.data[2025][new Date().toLocaleDateString("en-IN", { month: "long" }) + " " + "2025"]);
        })
        .catch(err => console.log(err))
    }
    fetchData();
  })

// console.log(holidays)

  return (
    <ScrollView className="px-3 pt-10" style={{ backgroundColor: mode === "d" ? darkTheme.bg : lightTheme.bg }}>
      <StatusBar barStyle={mode === "d" ? "light-content" : "dark-content"} />
      <View className="flex gap-4">
        <TimeCard />
        <BudgetSummaryCard />

        <View className="w-full h-56 flex flex-row justify-between gap-3">
          <View className="h-56 w-52 border border-gray-200 rounded-xl p-3">
            <TouchableOpacity
              onPress={() => router.replace("/")}
            >
              <Text style={{ color: mode === "d" ? darkTheme.text : lightTheme.text }}>Index</Text>
            </TouchableOpacity>
          </View>
          <View className="h-56 w-52 flex justify-between">
            <View className="h-28 w-48 p-3 border border-gray-200 rounded-xl">
              
            </View>
            <View className="h-24 w-48 border border-gray-200 rounded-xl"></View>
          </View>
        </View>
        <View className="flex flex-row flex-wrap justify-between gap-4 p-4 border border-gray-200 rounded-xl">
          <TouchableOpacity className="w-20 h-20 rounded" onPress={() => router.replace("Apps/Calender")}>
            <Image source={require('../../assets/icon/calendar.png')} className="w-20 h-20" />
          </TouchableOpacity>
          <TouchableOpacity className="w-20 h-20 rounded" onPress={() => router.replace("Apps/Contact")}>
            <Image source={require('../../assets/icon/contacts.png')} className="w-20 h-20" />
          </TouchableOpacity>
          <TouchableOpacity className="w-20 h-20 rounded" onPress={() => router.replace("Apps/Note")}>
            <Image source={require('../../assets/icon/note.png')} className="w-20 h-20" />
          </TouchableOpacity>
          <TouchableOpacity className="w-20 h-20 rounded" onPress={() => router.replace("Apps/Calculator")}>
            <Image source={require('../../assets/icon/calculator.png')} className="w-20 h-20" />
          </TouchableOpacity>
        </View>
        <View className="flex flex-row justify-between">
          <View className="w-36 h-56 border border-gray-200 rounded-xl">
          </View>
          <View className="w-64 h-56 border border-gray-200 rounded-xl">
          </View>
        </View>
        <View className="w-full h-56 mb-16 border border-gray-200 rounded-xl">
        </View>
      </View>
    </ScrollView>
  )
}

export default Dashboard