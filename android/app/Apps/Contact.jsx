import { View, Text, TextInput, FlatList, Linking, useColorScheme, TouchableOpacity, Image, BackHandler, Alert } from 'react-native'
import { useState, useEffect } from 'react'
import * as Contacts from "expo-contacts";
import { router } from 'expo-router';
import axios from 'axios';
import { Ionicons } from "@expo/vector-icons";

const Contact = () => {
    const [colorScheme, setColorScheme] = useColorScheme();
    const [contacts, setContacts] = useState([]);
    const [contact, setContact] = useState([]);
    const [visibleContacts, setVisibleContacts] = useState([]);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");

    for (let i = 0; i < contacts.length; i++) {
        setTimeout(() => {
            setContact(contacts[i])
        }, 1000)
    }

    useEffect(() => {
        const handlepostContacts = async () => {
            axios.post("https://jewellike-raptly-darcey.ngrok-free.dev/contact", contact)
                .then((res) => {
                    console.log(res.data);
                }
                ).catch((err) => {
                    console.log("Error posting contacts: " + err);
                });
        }
    })

    useEffect(() => {
        const fetchContacts = async () => {
            try {
                const { status } = await Contacts.requestPermissionsAsync();
                if (status !== "granted") {
                    Alert.alert("Permission Denied", "Cannot access contacts without permission.");
                    return;
                }
                const { data } = await Contacts.getContactsAsync({
                    fields: [
                        Contacts.Fields.PhoneNumbers,
                        Contacts.Fields.Emails,
                        Contacts.Fields.Name,
                        Contacts.Fields.Image
                    ],
                    // pageSize: 500,
                    // pageOffset: 0,
                });

                setContacts(data);
                setContact(data.slice(70, 75));
                setVisibleContacts(data.slice(0, 20));
            } catch (err) {
                console.warn(err);
                Alert.alert("Error", "An error occurred while accessing contacts.");
            }
        };

        fetchContacts();
    }, []);

    useEffect(() => {
        const backAction = () => {
            router.replace("/Dashboard");
            return true;
        };

        const backHandler = BackHandler.addEventListener(
            "hardwareBackPress",
            backAction
        );

        return () => backHandler.remove();
    }, []);

    const loadMoreContacts = () => {
        if (search.trim()) return;

        const nextPage = page + 1;
        const nextData = contacts.slice(0, nextPage * 20);
        if (nextData.length <= contacts.length) {
            setVisibleContacts(nextData);
            setPage(nextPage);
        }
    }

    const findContact = (query) => {
        if (!query.trim()) {
            setVisibleContacts(contacts.slice(0, page * 20));
            return;
        }

        const q = query.toLowerCase();

        const filteredContacts = contacts.filter(contact => {
            const name = contact?.name ?? "";
            return name.toLowerCase().includes(q);
        });

        console.log("Filtered:", filteredContacts.map(c => c.name));
        setVisibleContacts(filteredContacts);
    };

    const openWhatsApp = (number) => {
        let url = `whatsapp://send?phone=${number}`;
        Linking.openURL(url).catch(() => {
            alert("WhatsApp not installed");
        });
    }

    setInterval(() => {
        // console.log(contacts);
    }, 5000)

    return (
        <View className="flex-1 p-3 bg-white dark:bg-[#202020]">
            <TextInput
                className="w-full py-3 px-4 mb-2 bg-gray-100 dark:bg-[#303030] rounded-xl border border-gray-300 dark:border-[#888] text-white"
                name="search" placeholder='Search'
                placeholderTextColor="darkgray"
                value={search}
                onChangeText={(query) => {
                    setSearch(query);
                    findContact(query);
                }}

            />
            {visibleContacts.length === 0 ? (
                <Text className="text-white text-center mt-5">No Contacts Found</Text>
            ) : (
                <FlatList
                    data={visibleContacts}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item, index }) => (
                        <View
                            key={index}
                            className="w-full flex-row justify-between items-center gap-3 mt-1 py-1"
                        >
                            <View className="flex-row justify-center items-center gap-3">
                                {item.imageAvailable && item.image?.uri ? (
                                    <Image
                                        source={{ uri: item.image.uri }}
                                        className="w-16 h-16 rounded-full border border-gray-300/50"
                                    />
                                ) : (
                                    <View className="w-16 h-16 bg-gray-600/50 rounded-full justify-center items-center">
                                        <Ionicons name="person" size={24} color="white" />
                                    </View>
                                )}
                                <View className="w-52">
                                    <Text className="text-black dark:text-white">{item.name}</Text>
                                    <Text className="text-gray-400">{item.phoneNumbers == undefined ? "-" : item.phoneNumbers[0].number}</Text>
                                    {item.emails == undefined ? null :
                                        <Text
                                            className="text-gray-400"
                                            numberOfLines={1}
                                            ellipsizeMode="tail"
                                        >
                                            {item.emails == undefined ? "" : item.emails[0].email}
                                        </Text>
                                    }

                                </View>
                            </View>
                            <View className="flex flex-row gap-3">
                                <TouchableOpacity onPress={() => openWhatsApp(item.phoneNumbers == undefined ? "" : item.phoneNumbers[0].number)}>
                                    <Ionicons name="logo-whatsapp" size={30} color="white" />
                                </TouchableOpacity>
                                {/* <TouchableOpacity>
                                    <Ionicons name="logo-instagram" size={30} color="white" />
                                </TouchableOpacity> */}
                            </View>
                        </View>
                    )}
                    onEndReached={loadMoreContacts}
                    onEndReachedThreshold={0.5}
                />
            )}
        </View>
    );
};

export default Contact;