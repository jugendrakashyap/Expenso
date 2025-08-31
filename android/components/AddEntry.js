import { View, Text, TextInput, TouchableOpacity, Modal } from "react-native";
import { useState } from "react";
import axios from "axios";

export default function AddEntry({ setPopup, setToastMsg, visible }) {
    const [amount, setAmount] = useState(0);
    const [date, setDate] = useState(0);
    const [incomeSource, setIncomeSource] = useState("");
    const [remark, setRemark] = useState("N/A");
    const [expenses, setExpenses] = useState([]);
    const [expensesType, setExpensesType] = useState([]);

    const handlePostRequest = (e) => {
        e.preventDefault();
        if (!amount, !date, !incomeSource) {
            return alert("Fill all required fields!");
        }
        axios.post("https://expenso-zvdm.onrender.com/entry", { amount, date, incomeSource, remark })
            .then(res => {
                setPopup("Toast");
                setToastMsg(res.data.message);
            })
            .catch(err => {
                setPopup("Toast");
                setToastMsg(err.message);
            })
        setInterval(() => window.location.reload(), 2000)
    }
    return (
        <Modal
            className='w-full h-screen bg-red-200 z-40 absolute top-24 flex justify-center items-center'
            transparent
            animationType='fade'
            visible={visible}
            onRequestClose={() => setVisible(false)}
        >
            <View className='h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-gray-400/50'>
                <View className='m-5  bg-white rounded-lg'>
                    <View className='flex flex-row border-b-2 border-gray-400/50 p-2 justify-between items-center'>
                        <Text className='text-lg m-3 text-blue-800 font-semibold'>Add new entry</Text>
                        <TouchableOpacity
                            className='w-10 h-10 flex items-center justify-center border border-gray-400 rounded-lg pb-1'
                            onPress={() => {
                                setPopup("")
                            }}
                        >
                            <Text className="text-4xl">×</Text>
                        </TouchableOpacity>
                    </View>
                    <View className='flex flex-col rounded-lg px-20 py-10 gap-5'>
                        <TextInput
                            className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                            type="number"
                            name="amount"
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder='Enter Ammount'
                        />
                        <TextInput
                            className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                            type="date"
                            name="date"
                            placeholder="Enter date"
                            onChange={(e) => setDate(e.target.value)}
                        />
                        {/* <select
                        className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                        name=""
                        onChange={(e) => setIncomeSource(e.target.value)}
                    >
                        <option value="">Select Income Source</option>
                        <option value="Bhai">Bhai</option>
                        <option value="Papa">Papa</option>
                        <option value="Renu">Renu</option>
                        <option value="Sister">Sister</option>
                    </select> */}
                        <TextInput
                            className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                            type="text"
                            placeholder='Remark'
                            onChange={(e) => setRemark(e.target.value)}
                        />
                        <View className='flex flex-row justify-between gap-2'>
                            <TouchableOpacity
                                className="rounded-lg px-4 py-2 bg-blue-600 text-white cursor-pointer"
                            >
                                <Text className="text-white">Reset</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                className="rounded-lg px-4 py-2 bg-green-600 text-white cursor-pointer"
                                onPress={handlePostRequest}
                            >
                                <Text className="text-white">Add</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        </Modal>
    )
}