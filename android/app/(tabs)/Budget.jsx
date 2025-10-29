import { View, Text, FlatList, TouchableOpacity } from 'react-native'
import { useEffect, useState } from 'react'
import { Ionicons } from '@expo/vector-icons';
import axios from "axios"
import '../global.css'

import AddEntry from '../../components/AddEntry';
import ViewEntry from '../../components/ViewEntry';
import EditEntry from '../../components/EditEntry';
import DeleteEntry from '../../components/DeleteEntry';

const Budget = () => {
    const [loading, setLoading] = useState(true);
    const [popup, setPopup] = useState("");
    const [toastMsg, setToastMsg] = useState("Toast message!");
    const [visible, setVisible] = useState(false);

    const [allEntries, setAllEntries] = useState([]);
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
                    setAllEntries(res.data);
                    setEntries(res.data);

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
                .finally(setLoading(false))
        }
        fetchData()
    }, [visible])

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

    return (
        <View className="px-3">
            <View className="flex flex-row items-center">
                <View className="flex flex-row items-center gap-2 py-3 px-4 mt-2 rounded-tl-lg rounded-bl-lg shadow bg-gray-50 border border-gray-300">
                    <Text className="w-8 font-medium">No.</Text>
                    <Text className="w-28 font-medium">Date</Text>
                    <Text className="w-16 font-medium">Amount</Text>
                    <Text className="w-16 font-medium">Source</Text>
                </View>
                <TouchableOpacity
                    className="w-20 flex items-center mt-2 px-2 py-3 border-t border-r border-b border-gray-300 rounded-tr-lg rounded-br-lg bg-green-600"
                    onPress={() => {
                        setPopup("AddEntry");
                        setVisible(true);
                    }}
                >
                    <Text className="font-medium text-white">Add</Text>
                </TouchableOpacity>
                {component}
            </View>
            <FlatList
                className=""
                data={entries} // array
                renderItem={({ item, index }) => (
                    <View className="flex flex-row w-full" key={index}>
                        <TouchableOpacity className="">
                            <View className="flex flex-row items-center gap-2 py-3 px-4 bg-white mt-2 rounded-tl-lg rounded-bl-lg shadow border border-gray-300">
                                <Text className="w-8">{index + 1}</Text>
                                <Text className="w-28">{new Date(item.date).toLocaleDateString("en-IN", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric"
                                })}
                                </Text>
                                <Text className="w-16 text-green-600">₹{item.amount}</Text>
                                <Text className="w-16">{item.incomeSource}</Text>
                            </View>
                        </TouchableOpacity>
                        <View className="flex flex-row mt-2 pl-0.5 w-22 bg-white rounded-tr-lg rounded-br-lg shadow border-t border-r border-b border-gray-300">
                            <TouchableOpacity
                                className="flex justify-center rounded px-1"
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