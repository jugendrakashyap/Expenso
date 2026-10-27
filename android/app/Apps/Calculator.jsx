import { View, Text, BackHandler } from 'react-native';
import { useEffect } from 'react';
import { router } from 'expo-router';
import useTheme from '../../hooks/useTheme';

const Calculator = () => {
  const { theme } = useTheme();

  useEffect(() => {
    const backAction = () => {
      router.replace("/(tabs)/Dashboard");
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);

  return (
    <View className="flex-1 items-center justify-center" style={{ backgroundColor: theme.bg }}>
      <Text className="text-xl font-bold" style={{ color: theme.text }}>Calculator</Text>
    </View>
  );
};

export default Calculator;