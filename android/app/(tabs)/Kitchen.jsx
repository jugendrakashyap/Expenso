import { View, Text, FlatList, TouchableOpacity, useColorScheme, StatusBar, ScrollView, TextInput } from 'react-native'
import Checkbox from "expo-checkbox";
import { useState, useEffect } from 'react'
import { lightTheme, darkTheme } from '../theme';

import allItems from '../../components/Items';
import AddFood from '../../components/AddFood';
import ViewIngredients from '../../components/ViewIngredients';

const Kitchen = () => {
    const [colorScheme, setColorScheme] = useColorScheme();
    const [loading, setLoading] = useState(true);
    const [popup, setPopup] = useState("");
    const [toastMsg, setToastMsg] = useState("Toast message!");
    const [visible, setVisible] = useState(false);

    const [breakfasts, setBreakfasts] = useState([]);
    const [category, setCategory] = useState("");
    const [foodIndex, setFoodIndex] = useState(null);
    const [ingredientsOf, setIngredientsOf] = useState("");

    const [foods, setFoods] = useState([]);
    const [items, setItems] = useState([]);
    const [availability, setAvailability] = useState({
        all: true,
        available: false,
        unavailable: false
    });
    const [AllItems, setAllItems] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            await fetch("https://expenso-zvdm.onrender.com/foods")
                .then(async (res) => {
                    const data = await res.json();
                    const breakfasts = data.filter(item => item.category === "Breakfast");
                    const foods = data.filter(item => item.category === "Food");
                    setBreakfasts(breakfasts)
                    setFoods(foods);
                    setAllItems(allItems);
                    setItems(allItems)
                })
                .catch(err => console.log(err))
                .finally(() => setLoading(false))
        }
        fetchData();
    }, [visible])

    // if (loading) {
    //     return (
    //         <View className="p-6 flex items-center justify-center min-h-screen">
    //             <View className="text-center">
    //                 <View className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></View>
    //                 <Text className="text-gray-600">Loading...</Text>
    //             </View>
    //         </View>
    //     );
    // }

    let component;
    switch (popup) {
        case "ViewIngredients":
            component = <ViewIngredients setPopup={setPopup} visible={visible} setVisible={setVisible} breakfasts={breakfasts} foods={foods} category={category} foodIndex={foodIndex} ingredientsOf={ingredientsOf} />
            break;
        case "Recipe":
            component = <Recipe setPopup={setPopup} recipe={breakfasts[foodIndex].recipe} />
            break
        case "EditFood":
            component = <EditFood setPopup={setPopup} setToastMsg={setToastMsg} category={category} breakfasts={breakfasts} foods={foods} foodIndex={foodIndex} />
            break;
        case "addFood":
            component = <AddFood setPopup={setPopup} setToastMsg={setToastMsg} visible={visible} setVisible={setVisible} category={category} />
            break;
        case "Toast":
            component = <Toast setPopup={setPopup} toastMsg={toastMsg} />
            break;
        default:
            component = null;
    }

    return (
        <FlatList
            data={[]}
            style={colorScheme === "d" ? { backgroundColor: darkTheme.bg } : { backgroundColor: lightTheme.bg }}
            ListHeaderComponent={
                <View className="flex gap-4 p-3">
                      <StatusBar barStyle={colorScheme === "d" ? "light-content" : "dark-content"}/>
                    {/* Breakfast section */}
                    <View
                        className='w-full h-fit border p-4 rounded-lg shadow-xl'
                        style={colorScheme === "d" ? { borderColor: darkTheme.border } : { borderColor: lightTheme.border }}
                    >
                        <View
                            className="flex flex-row border-b justify-between items-center pb-3"
                            style={colorScheme === "d" ? { backgroundColor: darkTheme.bg, borderColor: darkTheme.border } : { backgroundColor: lightTheme.bg, borderColor: lightTheme.border }}
                        >
                            <Text className="text-lg font-semibold" style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Breakfast 🍳</Text>
                            <TouchableOpacity
                                className="bg-green-600 px-3 py-2 rounded"
                                onPress={() => {
                                    setPopup("addFood");
                                    setVisible(true)
                                    setCategory("Breakfast");
                                }}
                            >
                                <Text className="text-white font-medium">Add Breakfast</Text>
                            </TouchableOpacity>
                            {component}
                        </View>
                        {breakfasts.length === 0 ? (
                            <Text className="" style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>No data Found</Text>
                        ) : null}
                        <FlatList
                            className="pb-2"
                            data={breakfasts}
                            nestedScrollEnabled
                            renderItem={({ item, index }) => (
                                <View
                                    key={index}
                                    className="flex flex-row items-center justify-between px-3 py-3 mt-3 shadow-lg border rounded-lg"
                                    style={colorScheme === "d" ? { backgroundColor: darkTheme.bg, borderColor: darkTheme.border } : { backgroundColor: lightTheme.bg, borderColor: lightTheme.border }}
                                >
                                    <Text className="font-medium" style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>{index + 1}. {item.foodName}</Text>
                                    <View className='flex flex-row gap-5'>
                                        <TouchableOpacity
                                            className=""
                                            onPress={() => {
                                                setPopup("ViewIngredients");
                                                setVisible(true)
                                                setFoodIndex(index);
                                                setIngredientsOf("breakfast");
                                                setCategory("Breakfast");
                                            }}
                                        >
                                            <Text className="underline text-purple-600">Ingredients</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            className=""
                                        // onPress={() => {
                                        //     setPopup("Recipe")
                                        //     setFoodIndex(index);
                                        // }}
                                        >
                                            <Text className="underline text-orange-600">Recipe</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            )}
                        />
                    </View>

                    {/* Food section */}
                    <View
                        className='w-full h-fit border p-4 rounded-lg shadow-xl'
                        style={colorScheme === "d" ? { backgroundColor: darkTheme.bg, borderColor: darkTheme.border } : { backgroundColor: lightTheme.bg, borderColor: lightTheme.border }}
                    >
                        <View className="flex flex-row border-b border-gray-500/60 justify-between items-center pb-3">
                            <Text className="text-lg font-semibold" style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Food 🥞</Text>
                            <TouchableOpacity
                                className="bg-green-600 px-3 py-2 rounded"
                            // onPress={() => {
                            //     setPopup("addFood");
                            //     setCategory("Food");
                            // }}
                            >
                                <Text className="text-white font-medium">Add Food</Text>
                            </TouchableOpacity>
                            {/* {component} */}
                        </View>

                        {foods.length === 0 ? (
                            <Text className="" style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>No data Found</Text>
                        ) : null}
                        <FlatList
                            className="pb-2"
                            data={foods}
                            nestedScrollEnabled
                            renderItem={({ item, index }) => (
                                <View
                                    key={index}
                                    className="flex flex-row items-center justify-between px-3 py-3 mt-3 shadow-lg border rounded-lg"
                                    style={colorScheme === "d" ? { backgroundColor: darkTheme.bg, borderColor: darkTheme.border } : { backgroundColor: lightTheme.bg, borderColor: lightTheme.border }}
                                >
                                    <Text className="font-medium" style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>{index + 1}. {item.foodName}</Text>
                                    <View className='flex flex-row gap-5'>
                                        <TouchableOpacity
                                            className="px-3 py-1.5 cursor-pointer rounded-lg text-purple-600"
                                        // onPress={() => {
                                        //     setPopup("ViewIngredients");
                                        //     setFoodIndex(index);
                                        //     setIngredientsOf("food");
                                        //     setCategory("Food");
                                        // }}
                                        >
                                            <Text className="underline text-purple-600">Ingredients</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            className="py-1.5 cursor-pointer hover:underline rounded-lg text-orange-600"
                                        // onPress={() => {
                                        //     setPopup("Recipe")
                                        //     setFoodIndex(index)
                                        // }}
                                        >
                                            <Text className="underline text-orange-600">Recipe</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            )}
                        />
                    </View>

                    {/* Kitchen items section */}
                    <View
                        style={colorScheme === "d" ? { backgroundColor: darkTheme.bg, borderColor: darkTheme.border } : { backgroundColor: lightTheme.bg, borderColor: lightTheme.border }}>
                        <View className='h-fit border bg-white p-4 rounded-lg shadow-xl'
                            style={colorScheme === "d" ? { backgroundColor: darkTheme.bg, borderColor: darkTheme.border } : { backgroundColor: lightTheme.bg, borderColor: lightTheme.border }}>
                            <View className="flex flex-row border-b border-gray-500/60 justify-between items-center pb-3">
                                <Text className="text-lg font-semibold" style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Items</Text>
                                <TouchableOpacity
                                    className="bg-green-600 px-3 py-2 rounded"
                                // onPress={() => {
                                //     setPopup("addFood");
                                //     setCategory("Breakfast");
                                // }}
                                >
                                    <Text className="text-white font-medium">Add Item</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Filters */}
                            <View className="flex gap-3 mt-2 border border-gray-200 rounded-lg p-3">
                                <Text className="" style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Filters</Text>
                                <TextInput
                                    type="text"
                                    placeholder="Search by name"
                                    className="border border-gray-400 rounded-lg px-3 py-2"
                                    placeholderTextColor={colorScheme === "d" ? "#ccc" : "#555"}
                                />
                                <View className="flex flex-row gap-2 items-center">
                                    <View className='flex flex-row items-center gap-2'>
                                        <Checkbox
                                            className="w-5 h-5 border border-gray-400"
                                            value={true}
                                        // checked={availability.all}
                                        // onChange={handleChange}
                                        />
                                        <Text>All</Text>
                                    </View>
                                    <View className='flex flex-row gap-2'>
                                        <Checkbox
                                            className="w-5 h-5 border border-gray-400"
                                            value={false}
                                        // checked={availability.available}
                                        // onChange={handleChange}
                                        />
                                        <Text>Available</Text>
                                    </View>
                                    <View className='flex flex-row gap-2'>
                                        <Checkbox
                                            className="w-5 h-5 border border-gray-400"
                                            value={false}
                                        // checked={availability.unavailable}
                                        // onChange={handleChange}
                                        />
                                        <Text>Unavailable</Text>
                                    </View>
                                </View>
                            </View>


                            {items.length === 0 ? (
                                <Text className="" style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>No data Found</Text>
                            ) : null}
                            <FlatList
                                className="pb-2"
                                data={items}
                                nestedScrollEnabled
                                renderItem={({ item, index }) => (
                                    <View
                                        className="flex px-3 py-3 mt-3 shadow border rounded-lg"
                                        style={colorScheme === "d" ? { backgroundColor: darkTheme.bg, borderColor: darkTheme.border } : { backgroundColor: lightTheme.bg, borderColor: lightTheme.border }}
                                        key={index}
                                    >
                                        <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>{item.name}</Text>
                                    </View>)
                                }
                            />
                        </View >
                    </View>
                </View>
            }
        >
        </FlatList >
    )
}

export default Kitchen