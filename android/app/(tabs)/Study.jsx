import { View, Text, TouchableOpacity, colorScheme, StatusBar, useColorScheme } from 'react-native'
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useEffect, useRef, useState } from 'react'

const Study = () => {
  const [colorScheme, setColorScheme] = useColorScheme();

  const [permission, requestPermission] = useCameraPermissions();
  const [isCameraReady, setIsCameraReady] = useState(false);
  const cameraRef = useRef(null);

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission]);
  if (!permission) {
    // Still loading permissions
    return <View />;
  }

  if (!permission.granted) {
    // If user denied camera
    return (
      <View className="flex-1 justify-center items-center">
        <Text>We need access to your camera</Text>
        <TouchableOpacity onPress={requestPermission}>
          <Text>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Permission granted → render camera
  return (
    <View style={{ flex: 1 }}>
      <StatusBar barStyle={colorScheme === "d" ? "light-content" : "dark-content"} />
      <CameraView
        ref={cameraRef}
        style={{ flex: 1 }}
        facing="back"
        onCameraReady={() => setIsCameraReady(true)}
      />
      <TouchableOpacity
        style={{
          position: 'absolute',
          bottom: 40,
          alignSelf: 'center',
          backgroundColor: 'white',
          padding: 16,
          borderRadius: 50,
        }}
        onPress={async () => {
          if (cameraRef.current && isCameraReady) {
            const photo = await cameraRef.current.takePictureAsync();
            console.log('📸 Photo:', photo);
          }
        }}
      >
        <Text>Take Photo</Text>
      </TouchableOpacity>
    </View>
  );
}

export default Study