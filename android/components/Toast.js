import { useEffect } from 'react';
import { View, Text, Modal } from 'react-native';
import useTheme from '../hooks/useTheme';

export default function Toast({ setPopup, toastMsg, visible }) {
    const { theme } = useTheme();

    useEffect(() => {
        const timer = setTimeout(() => setPopup(""), 3000);
        return () => clearTimeout(timer);
    }, []);

    return (
        <Modal transparent animationType='fade' visible={visible}>
            <View className='flex-1 justify-center items-center bg-gray-300/50'>
                <View className='p-6 m-5 border-2 border-gray-400/50 rounded-lg' style={{ backgroundColor: theme.bg }}>
                    <Text className='text-lg font-semibold' style={{ color: theme.text }}>{toastMsg}</Text>
                </View>
            </View>
        </Modal>
    );
}
