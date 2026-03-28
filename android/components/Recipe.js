import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import useTheme from '../hooks/useTheme';

export default function Recipe({ setPopup, visible, setVisible, breakfasts, foods, category, foodIndex }) {
    const { theme, isDark } = useTheme();
    const object = category === 'Breakfast' ? breakfasts : foods;
    const recipe = object?.[foodIndex]?.recipe;

    const borderColor = isDark ? '#333' : '#e5e7eb';
    const labelColor = isDark ? '#9ca3af' : '#6b7280';
    const surfaceBg = isDark ? '#2a2a2a' : '#f3f4f6';

    const close = () => { setPopup(''); setVisible(false); };

    // Convert YouTube watch URL to embed URL
    const embedUrl = recipe?.video
        ? recipe.video.replace('watch?v=', 'embed/').replace('youtu.be/', 'www.youtube.com/embed/')
        : null;

    return (
        <Modal transparent animationType="slide" visible={visible} onRequestClose={close}>
            <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
                <View style={{ backgroundColor: theme.bg, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '90%' }}>
                    {/* Handle */}
                    <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 4 }}>
                        <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: '#6b7280' }} />
                    </View>

                    {/* Header */}
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderColor }}>
                        <Text style={{ color: theme.text, fontSize: 16, fontWeight: '700' }}>
                            {object?.[foodIndex]?.foodName || 'Recipe'}
                        </Text>
                        <TouchableOpacity
                            onPress={close}
                            style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: surfaceBg }}
                        >
                            <Ionicons name="close" size={18} color={theme.text} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={{ paddingHorizontal: 20, paddingTop: 16 }} showsVerticalScrollIndicator={false}>
                        {/* Video */}
                        {embedUrl ? (
                            <View style={{ borderRadius: 12, overflow: 'hidden', marginBottom: 16, height: 200 }}>
                                <WebView
                                    source={{ uri: embedUrl }}
                                    style={{ flex: 1 }}
                                    allowsFullscreenVideo
                                    javaScriptEnabled
                                />
                            </View>
                        ) : (
                            <View style={{ height: 120, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: surfaceBg, marginBottom: 16, borderWidth: 1, borderColor }}>
                                <Ionicons name="videocam-off-outline" size={32} color={labelColor} />
                                <Text style={{ color: labelColor, fontSize: 12, marginTop: 8 }}>No video available</Text>
                            </View>
                        )}

                        {/* Steps */}
                        <Text style={{ color: labelColor, fontSize: 11, fontWeight: '600', textTransform: 'uppercase', marginBottom: 10 }}>
                            Steps
                        </Text>
                        {recipe?.steps?.length > 0 ? (
                            recipe.steps.map((step, i) => (
                                <View key={i} style={{ flexDirection: 'row', gap: 12, marginBottom: 10, padding: 12, borderRadius: 10, backgroundColor: surfaceBg }}>
                                    <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#16a34a', alignItems: 'center', justifyContent: 'center' }}>
                                        <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>{i + 1}</Text>
                                    </View>
                                    <Text style={{ color: theme.text, fontSize: 13, flex: 1, lineHeight: 20 }}>{step}</Text>
                                </View>
                            ))
                        ) : (
                            <View style={{ alignItems: 'center', paddingVertical: 24 }}>
                                <Ionicons name="document-text-outline" size={32} color={labelColor} />
                                <Text style={{ color: labelColor, fontSize: 13, marginTop: 8 }}>No steps available</Text>
                            </View>
                        )}
                        <View style={{ height: 32 }} />
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}
