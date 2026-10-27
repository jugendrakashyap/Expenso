import { View, Text, StatusBar, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import Budget from '../../components/Budget';
import TimeCard from '../../components/TimeCard';
import { useState, useCallback } from 'react';
import { Ionicons } from '@expo/vector-icons';
import useTheme from '../../hooks/useTheme';

const appsData = [
  { name: "Contacts", icon: "person-outline", path: "/Apps/Contact" },
  { name: "Calendar", icon: "calendar-outline", path: "/Apps/Calender" },
  { name: "Notes", icon: "create-outline", path: "/Apps/Note" },
  { name: "Calculator", icon: "calculator-outline", path: "/Apps/Calculator" },
];

const Dashboard = () => {
  const { theme, isDark } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  const borderColor = isDark ? '#333' : '#e5e7eb';
  const labelColor = isDark ? '#9ca3af' : '#6b7280';

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  }, []);

  return (
    <ScrollView
      className="px-3 pt-2"
      style={{ backgroundColor: theme.bg }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <View className="flex gap-4 pb-20">
        <TimeCard />

        {/* Quick Apps Grid */}
        <View style={{ borderColor, borderWidth: 1, borderRadius: 12, padding: 16 }}>
          <Text style={{ color: labelColor }} className="text-xs font-semibold uppercase mb-3">Quick Apps</Text>
          <View className="flex flex-row flex-wrap justify-between gap-y-4">
            {appsData.map((app) => (
              <TouchableOpacity
                key={app.name}
                className="items-center gap-2"
                style={{ width: '22%' }}
                onPress={() => router.push(app.path)}
              >
                <View
                  className="w-14 h-14 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: isDark ? '#2a2a2a' : '#f3f4f6', borderWidth: 1, borderColor }}
                >
                  <Ionicons name={app.icon} size={26} color={isDark ? '#a3a3a3' : '#374151'} />
                </View>
                <Text style={{ color: labelColor }} className="text-xs">{app.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Budget Overview Card */}
        <Budget />
      </View>
    </ScrollView>
  );
};

export default Dashboard;
