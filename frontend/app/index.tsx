import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, ActivityIndicator, StyleSheet,
  SafeAreaView, StatusBar,
} from "react-native";
import { useState } from "react";

const API_URL = "http://127.0.0.1:8000";
const LANGUAGES = ["KAN", "HIN", "TAM", "TEL", "ENG"];

// ─────────────────────────────────────────────
// All UI text translated into 5 languages
// ─────────────────────────────────────────────
const T: Record<string, any> = {
  ENG: {
    appTitle: "BMTC Assistant",
    appSub: "Bengaluru Bus Guide",
    fromLabel: "📍 From (Source)",
    toLabel: "🎯 To (Destination)",
    fromPlaceholder: "e.g. BTM Layout",
    toPlaceholder: "e.g. Majestic",
    findBtn: "Find Bus →",
    busesFound: (n: number) => `${n} bus${n > 1 ? "es" : ""} found`,
    boardAt: "Board at",
    getDownAt: "Get down at",
    stopsLabel: "Stops on your journey:",
    stops: (n: number) => `${n} stops`,
    searchAgain: "Search Again",
    errorBoth: "Please enter both source and destination.",
    errorServer: "Cannot connect to server. Make sure backend is running.",
  },
  KAN: {
    appTitle: "BMTC ಸಹಾಯಕ",
    appSub: "ಬೆಂಗಳೂರು ಬಸ್ ಮಾರ್ಗದರ್ಶಿ",
    fromLabel: "📍 ಎಲ್ಲಿಂದ",
    toLabel: "🎯 ಎಲ್ಲಿಗೆ",
    fromPlaceholder: "ಉದಾ: ಬಿಟಿಎಂ ಲೇಔಟ್",
    toPlaceholder: "ಉದಾ: ಮೆಜೆಸ್ಟಿಕ್",
    findBtn: "ಬಸ್ ಹುಡುಕಿ →",
    busesFound: (n: number) => `${n} ಬಸ್ ಸಿಕ್ಕಿತು`,
    boardAt: "ಹತ್ತುವ ಸ್ಥಳ",
    getDownAt: "ಇಳಿಯುವ ಸ್ಥಳ",
    stopsLabel: "ನಿಮ್ಮ ಪ್ರಯಾಣದ ನಿಲ್ದಾಣಗಳು:",
    stops: (n: number) => `${n} ನಿಲ್ದಾಣ`,
    searchAgain: "ಮತ್ತೆ ಹುಡುಕಿ",
    errorBoth: "ದಯವಿಟ್ಟು ಎರಡೂ ನಿಲ್ದಾಣ ನಮೂದಿಸಿ.",
    errorServer: "ಸರ್ವರ್‌ಗೆ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ.",
  },
  HIN: {
    appTitle: "BMTC सहायक",
    appSub: "बेंगलुरु बस गाइड",
    fromLabel: "📍 कहाँ से",
    toLabel: "🎯 कहाँ जाना है",
    fromPlaceholder: "उदा: BTM लेआउट",
    toPlaceholder: "उदा: मेजेस्टिक",
    findBtn: "बस खोजें →",
    busesFound: (n: number) => `${n} बस मिली`,
    boardAt: "यहाँ चढ़ें",
    getDownAt: "यहाँ उतरें",
    stopsLabel: "आपकी यात्रा के स्टॉप:",
    stops: (n: number) => `${n} स्टॉप`,
    searchAgain: "फिर खोजें",
    errorBoth: "कृपया दोनों स्थान दर्ज करें।",
    errorServer: "सर्वर से कनेक्ट नहीं हो सका।",
  },
  TAM: {
    appTitle: "BMTC உதவியாளர்",
    appSub: "பெங்களூரு பேருந்து வழிகாட்டி",
    fromLabel: "📍 எங்கிருந்து",
    toLabel: "🎯 எங்கே போக வேண்டும்",
    fromPlaceholder: "எ.கா: BTM லேஅவுட்",
    toPlaceholder: "எ.கா: மெஜஸ்டிக்",
    findBtn: "பேருந்து தேடு →",
    busesFound: (n: number) => `${n} பேருந்து கிடைத்தது`,
    boardAt: "ஏறும் இடம்",
    getDownAt: "இறங்கும் இடம்",
    stopsLabel: "உங்கள் பயண நிறுத்தங்கள்:",
    stops: (n: number) => `${n} நிறுத்தங்கள்`,
    searchAgain: "மீண்டும் தேடு",
    errorBoth: "இரண்டு இடங்களையும் உள்ளிடவும்.",
    errorServer: "சேவையகத்துடன் இணைக்க முடியவில்லை.",
  },
  TEL: {
    appTitle: "BMTC సహాయకుడు",
    appSub: "బెంగళూరు బస్ గైడ్",
    fromLabel: "📍 ఎక్కడ నుండి",
    toLabel: "🎯 ఎక్కడికి వెళ్ళాలి",
    fromPlaceholder: "ఉదా: BTM లేఅవుట్",
    toPlaceholder: "ఉదా: మెజెస్టిక్",
    findBtn: "బస్ వెతకండి →",
    busesFound: (n: number) => `${n} బస్ దొరికింది`,
    boardAt: "ఎక్కే చోటు",
    getDownAt: "దిగే చోటు",
    stopsLabel: "మీ ప్రయాణ స్టాప్‌లు:",
    stops: (n: number) => `${n} స్టాప్‌లు`,
    searchAgain: "మళ్ళీ వెతకండి",
    errorBoth: "దయచేసి రెండు స్టాప్‌లు నమోదు చేయండి.",
    errorServer: "సర్వర్‌కు కనెక్ట్ అవడం సాధ్యం కాలేదు.",
  },
};

export default function HomeScreen() {
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState("");
  const [selectedLang, setSelectedLang] = useState("ENG");

  // Current language text — everything flows from this
  const tx = T[selectedLang];

  const findBus = async () => {
    if (!source.trim() || !destination.trim()) {
      setError(tx.errorBoth);
      return;
    }
    setLoading(true);
    setError("");
    setResults(null);
    try {
      const response = await fetch(`${API_URL}/route`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source, destination }),
      });
      const data = await response.json();
      if (data.success) {
        setResults(data.results);
      } else {
        setError(data.error || tx.errorServer);
      }
    } catch (err) {
      setError(tx.errorServer);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setSource("");
    setDestination("");
    setResults(null);
    setError("");
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerEmoji}>🚌</Text>
          <Text style={styles.headerTitle}>{tx.appTitle}</Text>
          <Text style={styles.headerSub}>{tx.appSub}</Text>
        </View>

        {/* Language Selector */}
        <View style={styles.langBar}>
          {LANGUAGES.map((lang) => (
            <TouchableOpacity
              key={lang}
              style={[styles.langBtn, selectedLang === lang && styles.langBtnActive]}
              onPress={() => {
                setSelectedLang(lang);
                setResults(null);
                setError("");
              }}
            >
              <Text style={[styles.langText, selectedLang === lang && styles.langTextActive]}>
                {lang}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Input Card */}
        <View style={styles.card}>
          <Text style={styles.label}>{tx.fromLabel}</Text>
          <TextInput
            style={styles.input}
            placeholder={tx.fromPlaceholder}
            placeholderTextColor="#999"
            value={source}
            onChangeText={setSource}
            autoCorrect={false}
          />
          <Text style={styles.label}>{tx.toLabel}</Text>
          <TextInput
            style={styles.input}
            placeholder={tx.toPlaceholder}
            placeholderTextColor="#999"
            value={destination}
            onChangeText={setDestination}
            autoCorrect={false}
          />
          <TouchableOpacity style={styles.button} onPress={findBus} activeOpacity={0.8}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>{tx.findBtn}</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Error */}
        {error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        ) : null}

        {/* Results */}
        {results && results.length > 0 && (
          <View>
            <Text style={styles.resultsTitle}>{tx.busesFound(results.length)}</Text>
            {results.map((route: any, index: number) => (
              <View key={index} style={styles.routeCard}>
                <View style={styles.busNumberRow}>
                  <View style={styles.busBadge}>
                    <Text style={styles.busNumber}>{route.bus_number}</Text>
                  </View>
                  <View>
                    <Text style={styles.routeName}>{route.route_name}</Text>
                    <Text style={styles.stopCount}>{tx.stops(route.total_stops)}</Text>
                  </View>
                </View>
                <View style={styles.infoRow}>
                  <View style={styles.infoBox}>
                    <Text style={styles.infoLabel}>{tx.boardAt}</Text>
                    <Text style={styles.infoValue}>{route.board_at}</Text>
                  </View>
                  <Text style={styles.arrow}>→</Text>
                  <View style={styles.infoBox}>
                    <Text style={styles.infoLabel}>{tx.getDownAt}</Text>
                    <Text style={styles.infoValue}>{route.alight_at}</Text>
                  </View>
                </View>
                <Text style={styles.stopsLabel}>{tx.stopsLabel}</Text>
                <View style={styles.stopsList}>
                  {route.stops_in_journey.map((stop: string, i: number) => (
                    <View key={i} style={styles.stopRow}>
                      <View style={[
                        styles.stopDot,
                        i === 0 && styles.stopDotFirst,
                        i === route.stops_in_journey.length - 1 && styles.stopDotLast,
                      ]} />
                      <Text style={[
                        styles.stopName,
                        i === 0 && styles.stopNameFirst,
                        i === route.stops_in_journey.length - 1 && styles.stopNameLast,
                      ]}>
                        {stop}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
            <TouchableOpacity style={styles.resetButton} onPress={reset}>
              <Text style={styles.resetText}>{tx.searchAgain}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0f4f8" },
  scroll: { padding: 20, paddingBottom: 60 },
  header: {
    alignItems: "center", backgroundColor: "#1a1a2e",
    borderRadius: 16, padding: 28, marginBottom: 12,
  },
  headerEmoji: { fontSize: 48, marginBottom: 8 },
  headerTitle: { fontSize: 26, fontWeight: "700", color: "#fff" },
  headerSub: { fontSize: 14, color: "#aab4c8", marginTop: 4 },
  langBar: { flexDirection: "row", justifyContent: "center", gap: 8, marginBottom: 16 },
  langBtn: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    borderWidth: 1.5, borderColor: "#e0e0e0", backgroundColor: "#fff",
  },
  langBtnActive: { backgroundColor: "#1a1a2e", borderColor: "#1a1a2e" },
  langText: { fontSize: 13, fontWeight: "600", color: "#555" },
  langTextActive: { color: "#fff" },
  card: {
    backgroundColor: "#fff", borderRadius: 16, padding: 20,
    marginBottom: 16, shadowColor: "#000", shadowOpacity: 0.06,
    shadowRadius: 8, elevation: 3,
  },
  label: { fontSize: 14, fontWeight: "600", color: "#444", marginBottom: 8 },
  input: {
    borderWidth: 1.5, borderColor: "#e0e0e0", borderRadius: 10,
    padding: 14, fontSize: 16, color: "#222",
    marginBottom: 16, backgroundColor: "#fafafa",
  },
  button: {
    backgroundColor: "#1a1a2e", borderRadius: 12,
    padding: 16, alignItems: "center", marginTop: 4,
  },
  buttonText: { color: "#fff", fontSize: 17, fontWeight: "700" },
  errorCard: {
    backgroundColor: "#fff3f3", borderRadius: 12, padding: 16,
    marginBottom: 16, borderLeftWidth: 4, borderLeftColor: "#e74c3c",
  },
  errorText: { color: "#c0392b", fontSize: 14 },
  resultsTitle: { fontSize: 18, fontWeight: "700", color: "#1a1a2e", marginBottom: 12 },
  routeCard: {
    backgroundColor: "#fff", borderRadius: 16, padding: 18,
    marginBottom: 16, shadowColor: "#000", shadowOpacity: 0.06,
    shadowRadius: 8, elevation: 3,
  },
  busNumberRow: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  busBadge: {
    backgroundColor: "#1a1a2e", borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 8, marginRight: 12,
  },
  busNumber: { color: "#fff", fontSize: 20, fontWeight: "800" },
  routeName: { fontSize: 14, fontWeight: "600", color: "#333" },
  stopCount: { fontSize: 12, color: "#888", marginTop: 2 },
  infoRow: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#f8f9ff", borderRadius: 10,
    padding: 12, marginBottom: 14,
  },
  infoBox: { flex: 1 },
  infoLabel: { fontSize: 11, color: "#888", marginBottom: 2 },
  infoValue: { fontSize: 14, fontWeight: "700", color: "#1a1a2e" },
  arrow: { fontSize: 20, color: "#1a1a2e", marginHorizontal: 8 },
  stopsLabel: { fontSize: 12, color: "#888", marginBottom: 8 },
  stopsList: { paddingLeft: 4 },
  stopRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  stopDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#ccc", marginRight: 10 },
  stopDotFirst: { backgroundColor: "#2ecc71" },
  stopDotLast: { backgroundColor: "#e74c3c" },
  stopName: { fontSize: 14, color: "#555" },
  stopNameFirst: { color: "#27ae60", fontWeight: "600" },
  stopNameLast: { color: "#c0392b", fontWeight: "600" },
  resetButton: {
    borderWidth: 1.5, borderColor: "#1a1a2e", borderRadius: 12,
    padding: 14, alignItems: "center", marginTop: 4,
  },
  resetText: { color: "#1a1a2e", fontSize: 16, fontWeight: "600" },
});