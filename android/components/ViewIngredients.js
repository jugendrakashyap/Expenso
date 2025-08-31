import { View, Text, TouchableOpacity, Image, Modal, ScrollView, FlatList } from "react-native";

export default function ViewIngredients({ setPopup, visible, setVisible, breakfasts, foods, category, item, foodIndex, ingredientsOf }) {
    let assets = './assets';
    let object;
    if (category === "Breakfast") {
        object = breakfasts;
    } else if (category === "Food") {
        object = foods;
    }

    return (
        <Modal
            className='w-full h-screen bg-red-200 z-40 absolute top-24 flex justify-center items-center'
            transparent
            animationType='fade'
            visible={visible}
            onRequestClose={() => setVisible(false)}
        >
            <View className="flex-1 px-3 bg-black/50 justify-center items-center" >
                <View className='bg-white w-96 rounded-lg px-6 py-2'>
                    <View className='flex flex-row border-b-2 border-gray-400/50 p-2 justify-between items-center'>
                        <Text className='text-lg text-blue-800 font-semibold'>Ingredients</Text>
                        <TouchableOpacity
                            className='w-10 h-10 flex items-center justify-center border border-gray-400 rounded-lg pb-1'
                            onPress={() => {
                                setPopup("")
                            }}
                        >
                            <Text className="text-4xl">×</Text>
                        </TouchableOpacity>
                    </View>
                    <View className='flex flex-col rounded-lg py-3 gap-3'>
                        <View className="flex flex-row justify-between items-start">
                            <View className="flex flex-col items-center gap-2">
                                <Image className="rounded-xl w-32 h-32" source={require('../assets/images/Poha.jpg')} />
                                <Text className="text-orange-600 font-medium text-xl">{object[foodIndex].foodName}</Text>
                            </View>
                            <TouchableOpacity
                                className="bg-green-600 h-fit cursor-pointer text-white px-3 py-1 rounded"
                                onPress={() => setPopup("EditFood")}
                            >
                                <Text className="text-white font-semibold text-center">Edit</Text>
                            </TouchableOpacity>
                        </View>
                        <FlatList
                            className="border-t-2 border-gray-400/50 pt-2 max-h-96"
                            data={object[foodIndex].ingredients}
                            renderItem={({ item, index }) => (
                                <View
                                    key={index}
                                    className="px-3 py-3 mt-3 shadow border border-gray-200 rounded-lg bg-gray-100"
                                >
                                    <Text className='' key={index}>{index + 1}. {item}</Text>
                                </View>
                            )}
                        />
                    </View>
                </View>
            </View>
        </Modal>
    )
}