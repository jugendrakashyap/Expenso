import { View, Text, BackHandler } from 'react-native'
import { useEffect } from 'react'
import { router } from 'expo-router';

const Calculator = () => {
  useEffect(() => {
    const backAction = () => {
      router.replace("/Dashboard");
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [router]);
  return (
    <View>
      <Text>Calculator</Text>
    </View>
  )
}

export default Calculator