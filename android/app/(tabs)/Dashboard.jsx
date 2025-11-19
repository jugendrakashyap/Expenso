import { View, Text, StatusBar, ScrollView, Image, useColorScheme, TouchableOpacity } from 'react-native'
import { useState, useEffect } from 'react'
import { lightTheme, darkTheme } from '../theme';
import { router } from 'expo-router';
import BudgetSummaryCard from '../../components/BudgetSummaryCard';
import TimeCard from '../../components/TimeCard';

const Dashboard = () => {
  const [colorScheme, setColorScheme] = useColorScheme();

  return (
    <ScrollView className="px-3 pt-10" style={colorScheme === "d" ? { backgroundColor: darkTheme.bg } : { backgroundColor: lightTheme.bg }}>
      <StatusBar barStyle={colorScheme === "d" ? "light-content" : "dark-content"} />
      <View className="flex gap-4">
        <TimeCard />
        <BudgetSummaryCard />

        <View className="w-full h-56 flex flex-row justify-between gap-3">
          <View className="h-56 w-52 border border-gray-200 rounded-xl p-3">
            <TouchableOpacity
              onPress={() => router.replace("/")}
            >
              <Text style={{ color: colorScheme === "d" ? darkTheme.text : lightTheme.text }}>Index</Text>
            </TouchableOpacity>
          </View>
          <View className="h-56 w-52 flex justify-between">
            <View className="h-28 w-48 p-3 border border-gray-200 rounded-xl"></View>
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