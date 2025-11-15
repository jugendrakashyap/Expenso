import "./global.css";
import { View, Text, StatusBar, FlatList, Button, PermissionsAndroid, Platform, Alert } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import { lightTheme, darkTheme } from "./theme";
// import CallLogs from 'react-native-call-log';


export default function Index() {
  // const [logs, setLogs] = useState([]);

  // async function requestAndLoad() {
  //   if (Platform.OS !== "android") {
  //     Alert.alert("Permission Denied", "Call log access is only available on Android devices.");
  //     return;
  //   }

  //   try {
  //     const granted = await PermissionsAndroid.request(
  //       PermissionsAndroid.PERMISSIONS.READ_CALL_LOG,
  //       {
  //         title: "Call Log Permission",
  //         message: "This app needs access to your call logs.",
  //         buttonNegative: "Deny",
  //         buttonPositive: "Allow",
  //       }
  //     );

  //     if (granted === PermissionsAndroid.RESULTS.GRANTED) {
  //       const logs = await CallLogs.load(50);
  //       console.log("Logs:", logs);
  //       setLogs(logs);
  //     } else {
  //       Alert.alert("Permission Denied", "Cannot access call logs without permission.");
  //     }
  //   } catch (err) {
  //     console.warn(err);
  //     Alert.alert("Error", "An error occurred while requesting permission.");
  //   }
  // }

  return (
    <View className="flex-1 h-full p-3">
      <StatusBar barStyle="dark-content" />
      {/* <Button title="Load Call Logs" onPress={requestAndLoad} /> */}
      <Button title="Go to Dashboard" onPress={() => router.replace("/Dashboard")} />

      {/* <FlatList
        data={logs}
        keyExtractor={(item, index) => item.timestamp?.toString() ?? String(index)}
        renderItem={({ item }) => (
          <View style={{ marginVertical: 8, borderBottomWidth: 1, borderColor: "#ccc" }}>
            <Text>📞 Number: {item.phoneNumber ?? item.number}</Text>
            <Text>👤 Name: {item.name ?? "-"}</Text>
            <Text>⏱ Duration: {item.duration}s</Text>
            <Text>📅 Date: {new Date(parseInt(item.timestamp)).toLocaleString()}</Text>
            <Text>📗 Type: {item.type}</Text>
          </View>
        )}
      /> */}
    </View>
  );
}
