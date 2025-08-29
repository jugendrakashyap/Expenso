import { View, Text, TouchableOpacity, TextInput, Modal } from 'react-native';
import axios from 'axios';
import { useState, useEffect } from 'react'

export default function AddFood({ setPopup, setToastMsg, visible, setVisible, category }) {
    const [foodName, setFoodName] = useState("");
    const [ingredients, setIngredients] = useState([]);
    const [ingredient, setIngredient] = useState("");
    const [imgUrl, setImgUrl] = useState(`/images/${foodName}.jpg`);
    const [recipe, setRecipe] = useState([])

    const handlePostRequest = async (e) => {
        e.preventDefault();
        if (!foodName) return alert("Please enter food name!")
        await axios.post("https://expenso-zvdm.onrender.com/add-food", { category, foodName, ingredients, imgUrl, recipe })
            .then(res => {
                setVisible(false);
                alert(res.data.message);
            })
            .catch(err => console.log(err))
    }

    const addIngredient = (e) => {
        e.preventDefault();
        if (!ingredient) {
            return alert("Field should not be empty!");
        }
        setIngredients([...ingredients, ingredient]);
        setIngredient("");
    }

    const removeIngredient = (ingredientIndex) => {
        setIngredients(() => ingredients.filter((_, i) => i !== ingredientIndex));
    };
    return (
        <Modal
            className='w-full h-screen bg-red-200 z-40 absolute top-24 flex justify-center items-center'
            transparent
            animationType='fade'
            visible={visible}
            onRequestClose={() => setVisible(false)}
        >
            <View className="flex-1 px-3 bg-black/50 justify-center items-center" >
                <View className='h-fit w-full bg-white rounded-lg p-4'>
                    <View className='flex flex-row border-b-2 border-gray-400/50 p-2 justify-between items-center'>
                        <Text className='text-lg text-blue-800 font-semibold'>Add New {category}</Text>
                        <TouchableOpacity
                            className='w-10 h-10 flex items-center justify-center border border-gray-400 rounded-lg pb-1'
                            onPress={() => {
                                setPopup("")
                            }}
                        >
                            <Text className="text-4xl">×</Text>
                        </TouchableOpacity>
                    </View>
                    <View className='flex flex-col px-3 py-4 gap-5'>
                        <View className='flex flex-col gap-1'>
                            <Text className="font-medium">{category} Name</Text>
                            <TextInput
                                className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                placeholder={`Enter ${category} name`}
                                value={foodName}
                                onChangeText={(value) => setFoodName(value)}
                            />
                        </View>
                        <Text className='border-t-2 border-gray-400/50 pt-4 font-medium'>Ingredients</Text>
                        <View className='flex flex-col max-h-96 gap-2'>
                            {ingredients.map((item, index) =>
                                <View className='flex flex-row gap-1 items-center' key={index}>
                                    <Text className='bg-gray-200/60 px-3 py-2 min-w-64 rounded-lg'>{index + 1}. {item}</Text>
                                    <Text
                                        className='text-xl text-red-600 px-3 py-1.5 rounded-lg hover:bg-gray-200 cursor-pointer'
                                        onPress={() => removeIngredient(index)}
                                    >
                                        ×
                                    </Text>
                                </View>
                            )}
                            <View className='flex flex-row flex-wrap mt-2 gap-2'>
                                <TextInput
                                    className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                    placeholder='Ingredient name'
                                    value={ingredient}
                                    onChangeText={(value) => setIngredient(value)}
                                    onSubmitEditing={addIngredient}
                                />
                                <TouchableOpacity
                                    className="rounded-lg px-3 py-2 bg-blue-500 text-white cursor-pointer"
                                    onPress={addIngredient}
                                >
                                    <Text className="text-white">Add</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                        <TouchableOpacity
                            className="rounded-lg w-fit px-4 mt-5 py-3 bg-green-600 text-white cursor-pointer"
                            onPress={handlePostRequest}
                        >
                            <Text className="text-white font-semibold text-center">Save</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    )
}
