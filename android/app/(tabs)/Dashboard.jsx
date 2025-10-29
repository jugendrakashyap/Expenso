import { View, Text, StatusBar, Button, FlatList, PermissionsAndroid, Platform, Alert } from 'react-native'
import { useState, useEffect } from 'react'
import CallLogs from 'react-native-call-log';

const Dashboard = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    if (Platform.OS === 'android') {

    } else {
      Alert.alert('Permission Denied', 'Call log access is only available on Android devices.');
    }
  }, [])

  async function requestAndLoad() {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_CALL_LOG,
        {
          title: "Call Log Permission",
          message: "This app needs access to your call logs.",
          buttonNegative: "Deny",
          buttonPositive: "Allow"
        }
      );
      console.log("Requesting permission...");
      console.log(granted);
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        const c = await CallLogs.load(50)
        console.log(c);
        setLogs(c);
      } else {
        Alert.alert('Permission Denied', 'Cannot access call logs without permission.');
      }
    } catch (err) {
      console.warn(err);
      Alert.alert("Error", "An error occurred while requesting permission.");
    }

  }
  return (
    <View className="flex justify-center items-center h-full">
      <StatusBar barStyle="dark-content" />
      {/* <Text className="">Stay tuned, content is on the way!</Text> */}
      <Button title="Load Call Logs" onPress={requestAndLoad} />
      <FlatList
        data={logs}
        keyExtractor={(item, index) => item.id ?? String(index)}
        renderItem={({ item }) => (
          <View>
            <Text>Number: {item.phoneNumber ?? item.number}</Text>
            <Text>Name: {item.name ?? "-"}</Text>
            <Text>Duration: {item.duration}</Text>
            <Text>Date: {item.date}</Text>
            <Text>Type: {item.type}</Text>
          </View>
        )}
      />
    </View>
  )
}

export default Dashboard