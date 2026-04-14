import { View, Text, TouchableOpacity, Modal, Image, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import useTheme from '../hooks/useTheme';

const OCR_API_KEY = 'helloworld'; // free tier key, replace with your own from ocr.space

const CATEGORY_KEYWORDS = {
    Petrol: ['petrol', 'Petrol',],
    Ration: ['ration', 'grocery', 'dmart', 'paanipuri', 'chhole bhature', 'juice', 'khana', 'vegetable', 'sabji'],
    'Home Rent': ['rent', 'home rent', 'home'],
    'Home Essentials': [],
};

const inferCategory = (note) => {
    if (!note) return 'Other';
    const lower = note.toLowerCase();
    for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
        if (keywords.some(k => lower.includes(k))) return cat;
    }
    return 'Other';
};

// Google Pay amount is always prefixed with ₹ and is a short number (not a 12+ digit UPI txn ID)
const extractAmount = (text) => {
    // OCR misreads ₹ as {, (, R, or Rs — handle all variants
    const m = text.match(/(?:₹|Rs\.?|\{|\(|\bR)\s*(\d{1,7}(?:,\d{3})*(?:\.\d{1,2})?)/);
    if (m) return m[1].replace(/,/g, '');
    const kw = text.match(/(?:paid|amount|total|debited?)[^\d]*(\d{1,7}(?:,\d{3})*(?:\.\d{1,2})?)/);
    if (kw) return kw[1].replace(/,/g, '');
    return '';
};

const extractDate = (text) => {
    const months = { jan:'01', feb:'02', mar:'03', apr:'04', may:'05', jun:'06', jul:'07', aug:'08', sep:'09', oct:'10', nov:'11', dec:'12' };
    const named = text.match(/\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[\s,]+(\d{4})\b/i);
    if (named) {
        const [, d, mon, y] = named;
        return `${y}-${months[mon.toLowerCase()]}-${d.padStart(2, '0')}`;
    }
    const ddmmyyyy = text.match(/\b(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})\b/);
    if (ddmmyyyy) {
        const [, d, m, y] = ddmmyyyy;
        return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    }
    return '';
};

// Line immediately after the amount line is the type
const extractType = (text) => {
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const amountIdx = lines.findIndex(l => /(?:₹|Rs\.?|\{|\(|\bR)\s*\d/.test(l));
    if (amountIdx !== -1 && amountIdx + 1 < lines.length) {
        const next = lines[amountIdx + 1];
        // Must be short (1-4 words) and not a noise line
        const noise = ['pay again', 'paid to', 'completed', 'failed', 'pending', 'payment', 'success', 'upi', 'google pay', 'phonepe', 'paytm', 'view details', 'share'];
        if (next.split(' ').length <= 4 && !noise.some(n => next.toLowerCase().includes(n))) {
            return next;
        }
    }
    return '';
};

// Extract the note/description the user typed during payment
const extractNote = (text) => {
    const labeled = text.match(/(?:note|remarks?|description|message|purpose)[:\s]+([^\n\r]{2,50})/i);
    return labeled ? labeled[1].trim() : '';
};

const runOCR = async (uri) => {
    const ext = uri.split('.').pop()?.toLowerCase() || 'jpg';
    const mimeType = ext === 'png' ? 'image/png' : 'image/jpeg';

    const formData = new FormData();
    formData.append('file', { uri, name: `screenshot.${ext}`, type: mimeType });
    formData.append('language', 'eng');
    formData.append('isOverlayRequired', 'false');
    formData.append('OCREngine', '2');

    const res = await fetch('https://api.ocr.space/parse/image', {
        method: 'POST',
        headers: { apikey: OCR_API_KEY, 'Content-Type': 'multipart/form-data' },
        body: formData,
    });
    const json = await res.json();
    if (json.IsErroredOnProcessing) throw new Error(json.ErrorMessage?.[0] || 'OCR failed');
    return json.ParsedResults?.[0]?.ParsedText || '';
};

export default function PaymentScreenshotReader({ visible, onClose, onDataExtracted }) {
    const { theme, isDark } = useTheme();
    const borderColor = isDark ? '#333' : '#e5e7eb';
    const labelColor = isDark ? '#9ca3af' : '#6b7280';

    const [imageUri, setImageUri] = useState(null);
    const [scanning, setScanning] = useState(false);
    const [extracted, setExtracted] = useState(null);

    const pickAndScan = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') return Alert.alert('Permission needed', 'Allow photo library access.');

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 0.8,
        });
        if (result.canceled) return;

        const uri = result.assets[0].uri;
        setImageUri(uri);
        setExtracted(null);
        setScanning(true);

        try {
            const text = await runOCR(uri);
            const type = extractType(text) || extractNote(text);
            const category = inferCategory(type);
            console.log('=== OCR RAW TEXT ===');
            console.log(text);
            console.log('=== EXTRACTED ===');
            console.log({ amount: extractAmount(text), date: extractDate(text), type, category });
            setExtracted({
                amount: extractAmount(text),
                date: extractDate(text),
                type: type || category,
                category,
            });
        } catch (e) {
            Alert.alert('OCR Error', e.message || 'Could not read text from image.');
        } finally {
            setScanning(false);
        }
    };

    const handleUse = () => {
        onDataExtracted({
            amount: extracted.amount,
            date: extracted.date,
            type: extracted.type,
            category: extracted.category,
        });
        onClose();
        setImageUri(null);
        setExtracted(null);
    };

    const Row = ({ label, value }) => (
        <View className="flex-row items-center py-2" style={{ borderBottomWidth: 1, borderColor }}>
            <Text style={{ color: labelColor }} className="text-xs w-20">{label}</Text>
            <Text style={{ color: theme.text }} className="flex-1 text-sm font-medium">{value || '—'}</Text>
        </View>
    );

    return (
        <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
            <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' }}>
                <View style={{ backgroundColor: theme.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%' }}>
                    <View className="items-center pt-3">
                        <View className="w-10 h-1 rounded-full bg-gray-500" />
                    </View>

                    <View className="flex-row justify-between items-center px-5 py-3" style={{ borderBottomWidth: 1, borderColor }}>
                        <Text className="text-base font-bold" style={{ color: theme.text }}>Scan Payment Screenshot</Text>
                        <TouchableOpacity onPress={onClose} className="w-8 h-8 items-center justify-center rounded-full bg-gray-200/20">
                            <Ionicons name="close" size={18} color={theme.text} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView className="px-5 py-4" showsVerticalScrollIndicator={false}>
                        <TouchableOpacity
                            onPress={pickAndScan}
                            className="flex-row items-center justify-center gap-2 py-3 rounded-xl border"
                            style={{ borderColor: '#3b82f6', borderStyle: 'dashed' }}
                            disabled={scanning}
                        >
                            <Ionicons name="image-outline" size={20} color="#3b82f6" />
                            <Text className="text-blue-500 font-medium">
                                {imageUri ? 'Pick Different Screenshot' : 'Pick Screenshot from Gallery'}
                            </Text>
                        </TouchableOpacity>

                        {imageUri && (
                            <Image
                                source={{ uri: imageUri }}
                                style={{ width: '100%', height: 200, borderRadius: 12, marginTop: 12 }}
                                resizeMode="contain"
                            />
                        )}

                        {scanning && (
                            <View className="flex-row items-center justify-center gap-2 mt-4">
                                <ActivityIndicator color="#3b82f6" />
                                <Text style={{ color: labelColor }} className="text-sm">Reading text from image...</Text>
                            </View>
                        )}

                        {extracted && (
                            <View className="mt-4">
                                <Text style={{ color: labelColor }} className="text-xs font-semibold uppercase tracking-wide mb-2">Extracted Data</Text>
                                <View className="rounded-xl overflow-hidden border" style={{ borderColor }}>
                                    <Row label="Amount" value={extracted.amount ? `₹${extracted.amount}` : ''} />
                                    <Row label="Date" value={extracted.date} />
                                    <Row label="Type" value={extracted.type} />
                                    <Row label="Category" value={extracted.category} />
                                </View>
                                <TouchableOpacity onPress={handleUse} className="mt-4 py-3 rounded-xl items-center bg-green-600 mb-8">
                                    <Text className="text-white font-semibold">Use This Data</Text>
                                </TouchableOpacity>
                            </View>
                        )}

                        {!imageUri && !scanning && (
                            <Text style={{ color: labelColor }} className="text-xs text-center mt-4 mb-8">
                                Pick a Google Pay / PhonePe / Paytm screenshot and Expenso will auto-fill the expense details.
                            </Text>
                        )}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}
