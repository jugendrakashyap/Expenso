import { View, Text } from 'react-native'
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme } from '../app/theme';
import { Image } from 'react-native';

const Profile = () => {
    const [colorScheme, setColorScheme] = useColorScheme();
    
    return (
        <View className="w-full flex flex-row justify-between border p-3" style={colorScheme === "d" ? { borderColor: darkTheme.border } : { borderColor: lightTheme.border }}>
            <View>
                <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Name : <Text className="text-gray-500">Jugendra Kashyap</Text></Text>
                <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>DOB : <Text className="text-gray-500">15/07/2006</Text> | Age : <Text className="text-gray-500">19</Text></Text>
                <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Phone : <Text className="text-gray-500">+91 7217205976</Text></Text>
                <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Gmail : <Text className="text-gray-500">kjugendra63@gmail.com</Text></Text>
                <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Outlook : <Text className="text-gray-500">kjugendra63@outlook.com</Text></Text>
                {/* <Text style={ colorScheme === "d" ? { color: darkTheme.text } : { color : lightTheme.text} }>College Email : <Text className="text-gray-500">24BTCSE079@raiuniversity.edu</Text></Text> */}
                <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>UID : <Text className="text-gray-500">24BTCSE079</Text></Text>
                <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Instagram : <Text className="text-gray-500">@iamjugendra</Text></Text>
                <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Facebook : <Text className="text-gray-500">@iamjugendra</Text></Text>
                <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Linkedin : <Text className="text-gray-500">@jugendrakashyap</Text></Text>
                <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Github : <Text className="text-gray-500">@jugendrakashyap</Text></Text>
                <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Aadhar Number : <Text className="text-gray-500">6437 8104 0407</Text></Text>
                <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>Pan Number : <Text className="text-gray-500">BZKPJ4132Q</Text></Text>
                <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>UBI A/c : <Text className="text-gray-500">705202010005649</Text></Text>
                <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>SBI A/c : <Text className="text-gray-500">705202010005649</Text></Text>
                <Text style={colorScheme === "d" ? { color: darkTheme.text } : { color: lightTheme.text }}>CBI A/c : <Text className="text-gray-500">705202010005649</Text></Text>
            </View>

            <View>
                <Image className="w-24 h-28 border rounded"
                    style={colorScheme === "d" ? { borderColor: darkTheme.border } : { borderColor: lightTheme.border }}
                    source={require('../../assets/images/Jugendra.png')} />
            </View>
        </View>
    )
}

export default Profile