import { View, Text, FlatList, TouchableOpacity, useColorScheme, StatusBar } from 'react-native'
import { useEffect, useState } from 'react'
import { Ionicons } from '@expo/vector-icons';
import axios from "axios"
import { darkTheme, lightTheme } from '../theme';
import '../global.css'

import AddEntry from '../../components/AddEntry';
import ViewEntry from '../../components/ViewEntry';
import EditEntry from '../../components/EditEntry';
import DeleteEntry from '../../components/DeleteEntry';

const Budget = () => {
    const [colorScheme, setColorScheme] = useColorScheme();
    const [visibleEntries, setVisibleEntries] = useState([]);
    const [page, setPage] = useState(1);

    const [loading, setLoading] = useState(true);
    const [popup, setPopup] = useState("");
    const [toastMsg, setToastMsg] = useState("Toast message!");
    const [visible, setVisible] = useState(false);

    const [entries, setEntries] = useState([]);
    const [entry, setEntry] = useState();
    const [totalIncome, setTotalIncome] = useState(0);
    const [totalExpenses, setTotalExpenses] = useState(0);
    const [petrol, setPetrol] = useState(0);
    const [ration, setRation] = useState(0);
    const [rent, setRent] = useState(0);
    const [essentials, setEssentials] = useState(0);
    const [id, setId] = useState("");
    const [filter, setFilter] = useState("All");
    const [monthFilter, setMonthFilter] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            await axios.get('https://expenso-zvdm.onrender.com/entries')
                .then(res => {
                    setEntries(res.data);
                    setVisibleEntries(res.data.slice(0, 20));

                    let totalAmt = 0;
                    (res.data).map((item) => {
                        totalAmt = totalAmt + item.amount;
                    })
                    setTotalIncome(totalAmt);

                    let totalExp = 0;
                    (res.data).map((item) => {
                        (item.expenses).map((exp) => {
                            totalExp = totalExp + parseInt(exp, 10);
                        })
                    })
                    setTotalExpenses(totalExp);

                    let petrolAmt = 0;
                    (res.data).map((item) => {
                        (item.expensesType).map((exp, index) => {
                            if (exp == "Petrol") {
                                petrolAmt = petrolAmt + parseInt(item.expenses[index], 10);
                            }
                        })
                    })
                    setPetrol(petrolAmt);

                    let rationAmt = 0;
                    (res.data).map((item) => {
                        (item.expensesType).map((exp, index) => {
                            if (exp == "Ration" || exp == "Vegetables") {
                                rationAmt = rationAmt + parseInt(item.expenses[index], 10);
                            }
                        })
                    })
                    setRation(rationAmt);

                    let rentAmt = 0;
                    (res.data).map((item) => {
                        (item.expensesType).map((exp, index) => {
                            if (exp == "Home Rent") {
                                rentAmt = rentAmt + parseInt(item.expenses[index], 10);
                            }
                        })
                    })
                    setRent(rentAmt);

                    let essentialsAmt = 0;
                    (res.data).map((item) => {
                        (item.expensesType).map((exp, index) => {
                            if (exp == "Home Essentials" || exp == "Gas Cylinder" || exp == "RO filter") {
                                essentialsAmt = essentialsAmt + parseInt(item.expenses[index], 10);
                            }
                        })
                    })
                    setEssentials(essentialsAmt);

                })
                .catch(err => console.log("Error: ", err))
                .finally(() => setLoading(false))
        }
        fetchData();
    }, [visible]);

    let component;
    switch (popup) {
        case "AddEntry":
            component = <AddEntry setPopup={setPopup} setToastMsg={setToastMsg} />
            break;
        case "ViewEntry":
            component = <ViewEntry setPopup={setPopup} entry={entry} />
            break
        case "EditEntry":
            component = <EditEntry setPopup={setPopup} id={id} setId={setId} setToastMsg={setToastMsg} entry={entry} />
            break;
        case "DeleteEntry":
            component = <DeleteEntry setPopup={setPopup} id={id} setId={setId} setToastMsg={setToastMsg} />
            break;
        case "Toast":
            component = <Toast setPopup={setPopup} toastMsg={toastMsg} />
            break;
        default:
            component = null;
    }

    // if (loading) {
    //     return (
    //         <View className="p-6 flex items-center justify-center h-full">
    //             <View className="text-center">
    //                 <View className="animate-spin rounded-full h-12 w-12 border-l-2 border-blue-600 mx-auto mb-4"></View>
    //                 <Text className="text-gray-600">Loading...</Text>
    //             </View>
    //         </View>
    //     );
    // }

    const loadMoreEntries = () => {
        const nextPage = page + 1;
        const nextData = entries.slice(0, nextPage * 20);
        if (nextData.length <= entries.length) {
            setVisibleEntries(nextData);
            setPage(nextPage);
        }
    }

    return (
        <View className="px-3 pb-4 bg-red-200" style={colorScheme === "d" ? { backgroundColor: darkTheme.bg } : { backgroundColor: lightTheme.bg }}>
            <StatusBar barStyle={colorScheme === "d" ? "light-content" : "dark-content"} />
            <View className="flex flex-row items-center">
                <View
                    className="flex flex-row items-center gap-2 py-3 px-4 mt-2 rounded-tl-lg rounded-bl-lg shadow border"
                    style={colorScheme === "d" ? { borderColor: darkTheme.border } : { borderColor: lightTheme.border }}
                >
                    <Text className="w-8 font-medium" style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>No.</Text>
                    <Text className="w-28 font-medium" style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Date</Text>
                    <Text className="w-16 font-medium" style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Amount</Text>
                    <Text className="w-16 font-medium" style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Source</Text>
                </View>
                <TouchableOpacity
                    className="w-20 flex items-center mt-2 px-2 py-3 border-t border-r border-b rounded-tr-lg rounded-br-lg bg-green-600"
                    style={colorScheme === "d" ? { borderColor: darkTheme.border } : { borderColor: lightTheme.border }}
                    onPress={() => {
                        setPopup("AddEntry");
                        setVisible(true);
                    }}
                >
                    <Text className="font-medium" style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Add</Text>
                </TouchableOpacity>
                {component}
            </View>
            {entries.length === 0 ? (
                <View className="h-full" style={colorScheme === "d" ? { backgroundColor: darkTheme.bg } : { backgroundColor: lightTheme.bg }}>
                    <Text className="mt-16 text-center" style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>No entries to show.</Text>
                </View>
            ) : null}
            <FlatList
                style={{ marginBottom: 40 }}
                className=""
                data={visibleEntries}
                onEndReached={loadMoreEntries}
                onEndReachedThreshold={0.5}
                renderItem={({ item, index }) => (
                    <View className="flex flex-row w-full" key={index}>
                        <TouchableOpacity
                            className="flex flex-row bg-transparent items-center gap-2 py-3 px-4 bg-black mt-2 rounded-tl-lg rounded-bl-lg shadow border"
                            style={colorScheme === "d" ? { borderColor: darkTheme.border } : { borderColor: lightTheme.border }}
                        >
                            <Text className="w-8" style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>{index + 1}</Text>
                            <Text className="w-28" style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>{new Date(item.date).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric"
                            })}
                            </Text>
                            <Text className="w-16 text-green-600">₹{item.amount}</Text>
                            <Text className="w-16" style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>{item.incomeSource}</Text>
                        </TouchableOpacity>
                        <View
                            className="flex flex-row mt-2 pl-0.5 w-22 rounded-tr-lg rounded-br-lg shadow border-t border-r border-b"
                            style={colorScheme === "d" ? { borderColor: darkTheme.border } : { borderColor: lightTheme.border }}
                        >
                            <TouchableOpacity
                                className="flex justify-center bg-transparent rounded px-1"
                                onPress={() => {
                                    setPopup("EditEntry");
                                    setVisible(true);
                                    setEntry(item)
                                    setId(item._id);
                                }}
                            >
                                <Ionicons name="create-outline" size={26} color="green" />
                            </TouchableOpacity>
                            <TouchableOpacity className="flex justify-center rounded px-2 py-1">
                                <Ionicons name="trash-outline" size={24} color="red" />
                            </TouchableOpacity>
                        </View>
                    </View>
                )}
            />
        </View>
    )
}

export default Budget