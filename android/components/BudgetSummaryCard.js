import { View, Text } from 'react-native';
import { useState, useEffect } from 'react';
import axios from 'axios';
import useTheme from '../hooks/useTheme';

const BudgetSummaryCard = () => {
    const { theme, isDark } = useTheme();
    const [allEntries, setAllEntries] = useState([]);
    const [entries, setEntries] = useState([]);
    const [totalIncome, setTotalIncome] = useState(0);
    const [petrol, setPetrol] = useState(0);
    const [ration, setRation] = useState(0);
    const [rent, setRent] = useState(0);
    const [essentials, setEssentials] = useState(0);
    const [other, setOther] = useState(0);
    const [loading, setLoading] = useState(true);

    const [percentPetrolAmt, setPercentPetrolAmt] = useState("");
    const [percentRationAmt, setPercentRationAmt] = useState("");
    const [percentRentAmt, setPercentRentAmt] = useState("");
    const [percentEssentialsAmt, setPercentEssentialsAmt] = useState("");
    const [percentOtherAmt, setPercentOtherAmt] = useState("");

    useEffect(() => {
        const fetchDrivers = async () => {
            await axios.get('https://expenso-zvdm.onrender.com/entries')
                // await axios.get('http://localhost:4000/entries')
                .then(res => {
                    setAllEntries(res.data);
                    setEntries(res.data);

                    let totalAmt = 0;
                    (res.data).map((item) => {
                        totalAmt = totalAmt + item.amount;
                    })
                    setTotalIncome(totalAmt);

                    let petrolAmt = 0;
                    (res.data).map((item) => {
                        (item.expenseCategories).map((exp, index) => {
                            if (exp == "Petrol") {
                                petrolAmt = petrolAmt + parseInt(item.expenses[index], 10);
                            }
                        })
                    })
                    setPercentPetrolAmt(`${parseInt(petrolAmt * 100 / totalAmt)}%`);
                    setPetrol(petrolAmt);

                    let rationAmt = 0;
                    (res.data).map((item) => {
                        (item.expenseCategories).map((exp, index) => {
                            if (exp == "Ration") {
                                rationAmt = rationAmt + parseInt(item.expenses[index], 10);
                            }
                        })
                    })
                    setPercentRationAmt(`${parseInt(rationAmt * 100 / totalAmt)}%`);
                    setRation(rationAmt);

                    let rentAmt = 0;
                    (res.data).map((item) => {
                        (item.expenseCategories).map((exp, index) => {
                            if (exp == "Home Rent") {
                                rentAmt = rentAmt + parseInt(item.expenses[index], 10);
                            }
                        })
                    })
                    setPercentRentAmt(`${parseInt(rentAmt * 100 / totalAmt)}%`);
                    setRent(rentAmt);

                    let essentialsAmt = 0;
                    (res.data).map((item) => {
                        (item.expenseCategories).map((category, index) => {
                            if (category == "Home Essentials") {
                                essentialsAmt = essentialsAmt + parseInt(item.expenses[index], 10);
                            }
                        })
                    })
                    setPercentEssentialsAmt(`${parseInt(essentialsAmt * 100 / totalAmt)}%`);
                    setEssentials(essentialsAmt);

                    let otherAmt = 0;
                    (res.data).map(item => {
                        (item.expenseCategories).map((category, index) => {
                            if (category == "Other") {
                                otherAmt = otherAmt + parseInt(item.expenses[index], 10) || 0;
                            }
                        })
                    })
                    setPercentOtherAmt(`${parseInt(otherAmt * 100 / totalAmt)}%`);
                    setOther(otherAmt);
                })
                .catch(error => console.error('Error fetching entries:', error))
                .finally(() => setTimeout(() => setLoading(false), 200))

        };
        fetchDrivers();
    }, []);



    // if (loading) {
    //     return (
    //         <View className="p-6 flex items-center justify-center min-h-screen">
    //             <View className="text-center">
    //                 <View className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></View>
    //                 <Text className="text-gray-600"> Loading...</Text>
    //             </View>
    //         </View>
    //     );
    // }
    return (
        <View className="flex flex-col p-6 rounded-xl border border-gray-200 dark:border-[#888] flex-wrap">
            <Text className="text-xl font-bold border-b-2 border-gray-200 pb-2 text-black dark:text-white">Budget Summary</Text>
            <View className="flex flex-row items-center justify-between mt-2">
                <Text className="text-sm font-medium text-black dark:text-white">Total Income</Text>
                <View className="w-48 rounded">
                    <Text className="p-2 text-black dark:text-white">₹{totalIncome || " Loading..."}</Text>
                    <View className='bg-gray-200 rounded-full'>
                        <View className="bg-green-600 h-1 rounded-full w-full"></View>
                    </View>
                </View>
            </View>
            <View className="flex flex-row items-center justify-between">
                <Text className="text-sm font-medium text-black dark:text-white">Petrol - {percentPetrolAmt}</Text>
                <View className="w-48 rounded">
                    <Text className="p-2 text-black dark:text-white">₹{petrol || " Loading..."}</Text>
                    <View className='bg-gray-200 rounded-full'>
                        <View className="bg-yellow-600 h-1 rounded-full" style={{ width: percentPetrolAmt }}></View>
                    </View>
                </View>
            </View>
            <View className="flex flex-row items-center justify-between">
                <Text className="text-sm font-medium text-black dark:text-white">Ration - {percentRationAmt}</Text>
                <View className="w-48 rounded">
                    <Text className="p-2 text-black dark:text-white">₹{ration || " Loading..."}</Text>
                    <View className='bg-gray-200 rounded-full'>
                        <View className="bg-orange-600 h-1 rounded-full" style={{ width: percentRationAmt }}></View>
                    </View>
                </View>
            </View>
            <View className="flex flex-row items-center justify-between w-full">
                <Text className="text-sm font-medium text-black dark:text-white">Home Rent - {percentRentAmt}</Text>
                <View className="w-48 rounded">
                    <Text className="p-2 text-black dark:text-white">₹{rent || " Loading..."}</Text>
                    <View className='bg-gray-200 rounded-full'>
                        <View className="bg-purple-600 h-1 rounded-full" style={{ width: percentRentAmt }}></View>
                    </View>
                </View>
            </View>
            <View className="flex flex-row items-center justify-between">
                <Text className="text-sm font-medium text-black dark:text-white">Essentials - {percentEssentialsAmt}</Text>
                <View className="w-48 rounded">
                    <Text className="p-2 text-black dark:text-white">₹{essentials || " Loading..."}</Text>
                    <View className='bg-gray-200 rounded-full'>
                        <View className="bg-pink-600 h-1 rounded-full" style={{ width: percentEssentialsAmt }}></View>
                    </View>
                </View>
            </View>
            <View className="flex flex-row items-center justify-between">
                <Text className="text-sm font-medium text-black dark:text-white">Other - {percentOtherAmt}</Text>
                <View className="w-48 rounded">
                    <Text className="p-2 text-black dark:text-white">₹{other || " Loading..."}</Text>
                    <View className='bg-gray-200 rounded-full'>
                        <View className="bg-pink-600 h-1 rounded-full" style={{ width: percentOtherAmt }}></View>
                    </View>
                </View>
            </View>
        </View>
    )
}

export default BudgetSummaryCard