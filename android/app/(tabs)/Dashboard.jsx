import { View, Text, SafeAreaView } from 'react-native'
import { StatusBar } from 'react-native'
import React from 'react'

const Dashboard = () => {
  return (
    <View className="flex justify-center items-center h-full">
      <Text className="">Stay tuned, content is on the way!</Text>
      <StatusBar barStyle="dark-content" />
    </View>
  )
}

export default Dashboard