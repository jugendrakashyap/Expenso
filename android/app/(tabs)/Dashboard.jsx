import { View, Text, StatusBar, ScrollView, Image, useColorScheme, TouchableOpacity } from 'react-native'
import { useState, useEffect } from 'react'
import { lightTheme, darkTheme } from '../theme';
import { router } from 'expo-router';

const Dashboard = () => {
  const [colorScheme, setColorScheme] = useColorScheme();
  return (
    <ScrollView className="p-3 pt-10" style={colorScheme === "d" ? { backgroundColor: darkTheme.bg } : { backgroundColor: lightTheme.bg }}>
      <StatusBar barStyle={colorScheme === "d" ? "light-content" : "dark-content"} />
      <View className="w-full flex flex-row justify-between border p-3" style={colorScheme === "d" ? { borderColor: darkTheme.border } : { borderColor: lightTheme.border }}>
        <View>
          <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Name : <Text className="text-gray-500">Jugendra Kashyap</Text></Text>
          <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>DOB : <Text className="text-gray-500">15/07/2006</Text> | Age : <Text className="text-gray-500">19</Text></Text>
          <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Phone : <Text className="text-gray-500">+91 7217205976</Text></Text>
          <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Gmail : <Text className="text-gray-500">kjugendra63@gmail.com</Text></Text>
          <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Outlook : <Text className="text-gray-500">kjugendra63@outlook.com</Text></Text>
          {/* <Text style={ colorScheme === "d" ? { color: darkTheme.text } : { color : lightTheme.text} }>College Email : <Text className="text-gray-500">24BTCSE079@raiuniversity.edu</Text></Text> */}
          <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>UID : <Text className="text-gray-500">24BTCSE079</Text></Text>
          <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Instagram : <Text className="text-gray-500">@iamjugendra</Text></Text>
          <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Facebook : <Text className="text-gray-500">@iamjugendra</Text></Text>
          <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Linkedin : <Text className="text-gray-500">@jugendrakashyap</Text></Text>
          <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Github : <Text className="text-gray-500">@jugendrakashyap</Text></Text>
          <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Aadhar Number : <Text className="text-gray-500">6437 8104 0407</Text></Text>
          <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Pan Number : <Text className="text-gray-500">BZKPJ4132Q</Text></Text>
          <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>UBI A/c : <Text className="text-gray-500">705202010005649</Text></Text>
          <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>SBI A/c : <Text className="text-gray-500">705202010005649</Text></Text>
          <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>CBI A/c : <Text className="text-gray-500">705202010005649</Text></Text>
        </View>
        <View>
          <Image className="w-24 h-28 border rounded"
            style={colorScheme === "d" ? { borderColor: darkTheme.border } : { borderColor: lightTheme.border }}
            source={require('../../assets/images/Jugendra.png')} />
        </View>
      </View>
      <View className="w-full h-56 flex flex-row justify-between gap-3 mt-3">
        <View className="h-56 w-52 border" style={colorScheme === "d" ? { borderColor: darkTheme.border } : { borderColor: lightTheme.border }}>
          <TouchableOpacity
            className="h-28 w-48 border m-2"
            onPress={() => router.replace("/")}
            style={colorScheme === "d" ? { borderColor: darkTheme.border } : { borderColor: lightTheme.border }}
          >
            <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Index</Text>
          </TouchableOpacity>
        </View>
        <View className="h-56 w-52 flex justify-between">
          <View className="h-28 w-48 border" style={colorScheme === "d" ? { borderColor: darkTheme.border } : { borderColor: lightTheme.border }}></View>
          <View className="h-24 w-48 border" style={colorScheme === "d" ? { borderColor: darkTheme.border } : { borderColor: lightTheme.border }}></View>
        </View>
      </View>
      <View className="h-56 mt-5 border" style={colorScheme === "d" ? { borderColor: darkTheme.border } : { borderColor: lightTheme.border }}></View>
      <View className="flex flex-row flex-wrap justify-between mt-5 gap-">
        <View className="w-1/2 h-56">
          <View className="w-52 h-48 border" style={colorScheme === "d" ? { borderColor: darkTheme.border } : { borderColor: lightTheme.border }}></View>
        </View>
        <View className="w-1/2 h-56 border-t border-l border-r" style={colorScheme === "d" ? { borderColor: darkTheme.border } : { borderColor: lightTheme.border }}>
          <View className="flex-row flex-wrap justify-between gap-3 p-3">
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
        </View>
        <View className="w-1/2 h-56 border-b border-l border-t flex-row flex-wrap gap-3 p-2" style={colorScheme === "d" ? { borderColor: darkTheme.border } : { borderColor: lightTheme.border }}>
          <View className="w-20 h-20 rounded bg-gray-600/50"></View>
          <View className="w-20 h-20 rounded bg-gray-600/50"></View>
          <View className="w-20 h-20 rounded bg-gray-600/50"></View>
          <View className="w-20 h-20 rounded bg-gray-600/50"></View>
        </View>
        <View className="w-1/2 h-56 border-r border-b flex-row flex-wrap gap-3 p-2" style={colorScheme === "d" ? { borderColor: darkTheme.border } : { borderColor: lightTheme.border }}>
          <View className="w-20 h-20 rounded bg-gray-600/50"></View>
          <View className="w-20 h-20 rounded bg-gray-600/50"></View>
          <View className="w-20 h-20 rounded bg-gray-600/50"></View>
          <View className="w-20 h-20 rounded bg-gray-600/50"></View>
        </View>
      </View>
    </ScrollView>
  )
}

export default Dashboard