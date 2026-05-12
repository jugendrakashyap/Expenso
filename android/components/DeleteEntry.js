import { View, Text, TouchableOpacity, Modal } from 'react-native';
import axios from 'axios';
import useTheme from '../hooks/useTheme';
import { useSelector } from 'react-redux';

export default function DeleteEntry({ setPopup, id, setId, setToastMsg, visible, setVisible, onSuccess }) {
    const { theme } = useTheme();
    const { token } = useSelector((state) => state.auth);

    const deleteEntry = async () => {
        await axios.post("https://expenso-zvdm.onrender.com/delete", { id }, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => {
                setToastMsg(res.data.message);
                setPopup("Toast");
                onSuccess?.();
            })
            .catch(err => {
                setToastMsg(err.message);
                setPopup("Toast");
            });
        setId("");
        setVisible(false);
    };

    return (
        <Modal
            transparent
            animationType='fade'
            visible={visible}
            onRequestClose={() => { setPopup(""); setVisible(false); }}
        >
            <View className='flex-1 justify-center items-center bg-gray-300/50'>
                <View className='p-10 m-5 border-2 border-gray-400/50 rounded-lg flex flex-col gap-10' style={{ backgroundColor: theme.bg }}>
                    <Text className='text-lg text-red-500 font-semibold'>Are you sure you want to delete this entry?</Text>
                    <View className='flex flex-row justify-between'>
                        <TouchableOpacity
                            className="rounded-lg px-4 py-2 bg-blue-600"
                            onPress={() => { setPopup("View"); setVisible(true); }}
                        >
                            <Text className="text-white">No</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            className="rounded-lg px-4 py-2 bg-red-600"
                            onPress={deleteEntry}
                        >
                            <Text className="text-white">Yes</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}
