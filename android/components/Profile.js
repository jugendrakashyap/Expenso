import { View, Text, Image } from 'react-native'
import useTheme from '../hooks/useTheme';

const Profile = () => {
    const { theme } = useTheme();
    const textStyle = { color: theme.text };

    return (
        <View className="w-full flex flex-row justify-between border p-3" style={{ borderColor: theme.border }}>
            <View>
                <Text style={textStyle}>Name : <Text className="text-gray-500">Jugendra Kashyap</Text></Text>
                <Text style={textStyle}>DOB : <Text className="text-gray-500">15/07/2006</Text> | Age : <Text className="text-gray-500">19</Text></Text>
                <Text style={textStyle}>Phone : <Text className="text-gray-500">+91 <phone number></Text></Text>
                <Text style={textStyle}>Gmail : <Text className="text-gray-500"><email></Text></Text>
                <Text style={textStyle}>Outlook : <Text className="text-gray-500"><email></Text></Text>
                <Text style={textStyle}>UID : <Text className="text-gray-500">24BTCSE079</Text></Text>
                <Text style={textStyle}>Instagram : <Text className="text-gray-500">@iamjugendra</Text></Text>
                <Text style={textStyle}>Facebook : <Text className="text-gray-500">@iamjugendra</Text></Text>
                <Text style={textStyle}>Linkedin : <Text className="text-gray-500">@jugendrakashyap</Text></Text>
                <Text style={textStyle}>Github : <Text className="text-gray-500">@jugendrakashyap</Text></Text>
            </View>
            <View>
                <Image
                    className="w-24 h-28 border rounded"
                    style={{ borderColor: theme.border }}
                    source={require('../../assets/images/Jugendra.png')}
                />
            </View>
        </View>
    )
}

export default Profile
