import { View, Text, StatusBar, ScrollView, TouchableOpacity } from 'react-native'
import { router } from 'expo-router';
import BudgetSummaryCard from '../../components/BudgetSummaryCard';
import TimeCard from '../../components/TimeCard';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import useTheme from '../../hooks/useTheme';

const Dashboard = () => {
  const { theme, isDark } = useTheme();
  const [holidays, setHolidays] = useState({});
  const dates = [19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30]

  useEffect(() => {
    const fetchData = async () => {
      await axios.get("https://jayantur13.github.io/calendar-bharat/calendar/2025.json")
        .then(res => {
          setHolidays(res.data[2025][new Date().toLocaleDateString("en-IN", { month: "long" }) + " " + "2025"]);
        })
        .catch(err => console.log(err))
    }
    fetchData();
  }, []);

  const appsData = [
    { name: "Calender", icon: "calendar", path: "/Apps/Calender" },
    { name: "Contact", icon: "person", path: "/Apps/Contact" },
    { name: "Note", icon: "create-outline", path: "/Apps/Note" },
    { name: "Calculator", icon: "calculator", path: "/Apps/Calculator" },
  ]

  const appStyle = "w-20 h-20 flex justify-center items-center rounded-full border border-gray-400";

  return (
    <ScrollView className="px-3 pt-2" style={{ backgroundColor: theme.bg }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <View className="flex gap-4">
        <TimeCard />
        <BudgetSummaryCard />

        {/* apps */}
        <View className="flex flex-row flex-wrap justify-between gap-4 p-4 border border-gray-200 dark:border-[#888] rounded-xl">
          {appsData.map((app, index) => (
            <TouchableOpacity
              key={index}
              className={appStyle}
              onPress={() => router.replace(app.path)}
            >
              <Ionicons name={app.icon} size={40} color="white" />
            </TouchableOpacity>
          ))}
        </View>

        <View className="w-full h-56 flex flex-row justify-between gap-3">
          <View className="h-56 w-52 border border-gray-200 dark:border-[#888] dark:border-[#888] rounded-xl p-3">
            <TouchableOpacity
              onPress={() => router.replace("/")}
            >
            </TouchableOpacity>
            <View className="flex flex-row flex-wrap justify-between gap-5 mt-5">
              {dates.map((date, index) => (
                <Text
                  key={index}
                  className={new Date().getDate() == date ? "bg-green-600 rounded-full w-8 h-8 text-center pt-1 text-black dark:text-white" : "text-black dark:text-white"}
                >{date}</Text>
              ))}
            </View>
          </View>
          <View className="h-56 w-52 flex justify-between">
            <View className="h-28 w-48 p-3 border border-gray-200 dark:border-[#888] rounded-xl">

            </View>
            <View className="h-24 w-48 border border-gray-200 dark:border-[#888] rounded-xl"></View>
          </View>
        </View>

        <View className="flex flex-row justify-between">
          <View className="w-36 h-56 border border-gray-200 dark:border-[#888] rounded-xl">
          </View>
          <View className="w-64 h-56 border border-gray-200 dark:border-[#888] rounded-xl">
          </View>
        </View>
        <View className="w-full h-56 mb-16 border border-gray-200 dark:border-[#888] rounded-xl">
        </View>
      </View>
    </ScrollView>
  )
}

export default Dashboard