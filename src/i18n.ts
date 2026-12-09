import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      "app_title": "Emergency Biometric Health ID",
      "home": "Home",
      "register": "Register",
      "identify": "Identify",
      "dashboard": "Dashboard",
      "sos": "SOS Emergency",
      "ambulance": "Request Ambulance",
      "blood_matching": "Blood Matching",
      "reminders": "Reminders",
      "medical_history": "Medical History",
      "reports": "Reports",
      "qr_code": "Your Emergency QR",
      "blood_group": "Blood Group",
      "allergies": "Allergies",
      "emergency_contact": "Emergency Contact",
      "scan_face": "Scan Face to Identify",
      "register_patient": "Register New Patient",
      "doctor_panel": "Doctor Panel",
      "admin_panel": "Admin Panel",
      "language": "Language",
      "find_donors": "Find Blood Donors",
      "offline_mode": "Offline Emergency Access",
      "scanning": "Scanning Face...",
      "matching": "Matching Records...",
      "no_match": "No matching patient found. Please register first.",
      "match_found": "Match Found",
      "active_patient": "Active Patient",
      "total_patients": "Total Patients",
      "emergency_alerts": "Emergency Alerts Triggered",
      "recent_registrations": "Recent Registered Patients",
      "blood_distribution": "Blood Group Distribution",
      "search_patient": "Search patient by name",
      "doctor_view": "Doctor Access View (Demo)",
      "offline_limited": "Offline Mode: Limited Data Available",
      "back": "Back",
      "back_to_home": "Back to Home",
      "emergency_medical_qr": "Emergency Medical QR",
      "alert_sent_success": "Emergency Alert Sent Successfully",
      "location": "Location",
      "ai_emergency": "AI Emergency",
      "hospital_recommendation": "Hospital Recommendation"
    }
  },
  hi: {
    translation: {
      "app_title": "आपातकालीन बायोमेट्रिक स्वास्थ्य आईडी",
      "home": "होम",
      "register": "पंजीकरण",
      "identify": "पहचानें",
      "dashboard": "डैशबोर्ड",
      "sos": "एसओएस आपातकालीन",
      "ambulance": "एम्बुलेंस का अनुरोध करें",
      "blood_matching": "रक्त मिलान",
      "reminders": "अनुस्मारक",
      "medical_history": "चिकित्सा इतिहास",
      "reports": "रिपोर्ट",
      "qr_code": "आपका आपातकालीन क्यूआर",
      "blood_group": "रक्त समूह",
      "allergies": "एलर्जी",
      "emergency_contact": "आपातकालीन संपर्क",
      "scan_face": "पहचानने के लिए चेहरा स्कैन करें",
      "register_patient": "नया मरीज पंजीकृत करें",
      "doctor_panel": "डॉक्टर पैनल",
      "admin_panel": "एडमिन पैनल",
      "language": "भाषा",
      "find_donors": "रक्तदाता खोजें",
      "offline_mode": "ऑफलाइन आपातकालीन पहुंच",
      "scanning": "चेहरा स्कैन किया जा रहा है...",
      "matching": "रिकॉर्ड मिलान किया जा रहा है...",
      "no_match": "कोई मेल खाने वाला मरीज नहीं मिला। कृपया पहले पंजीकरण करें।",
      "match_found": "मिलान मिल गया",
      "active_patient": "सक्रिय मरीज",
      "total_patients": "कुल मरीज",
      "emergency_alerts": "आपातकालीन अलर्ट ट्रिगर हुए",
      "recent_registrations": "हाल ही में पंजीकृत मरीज",
      "blood_distribution": "रक्त समूह वितरण",
      "search_patient": "नाम से मरीज खोजें",
      "doctor_view": "डॉक्टर एक्सेस व्यू (डेमो)",
      "offline_limited": "ऑफलाइन मोड: सीमित डेटा उपलब्ध",
      "back": "पीछे",
      "back_to_home": "होम पर वापस जाएं",
      "emergency_medical_qr": "आपातकालीन चिकित्सा क्यूआर",
      "alert_sent_success": "आपातकालीन अलर्ट सफलतापूर्वक भेजा गया",
      "location": "स्थान",
      "ai_emergency": "एआई आपातकालीन",
      "hospital_recommendation": "अस्पताल सिफारिश"
    }
  },
  gu: {
    translation: {
      "app_title": "ઇમરજન્સી બાયોમેટ્રિક હેલ્થ આઈડી",
      "home": "હોમ",
      "register": "નોંધણી",
      "identify": "ઓળખો",
      "dashboard": "ડેશબોર્ડ",
      "sos": "SOS ઇમરજન્સી",
      "ambulance": "એમ્બ્યુલન્સ વિનંતી",
      "blood_matching": "બ્લડ મેચિંગ",
      "reminders": "રિમાઇન્ડર્સ",
      "medical_history": "તબીબી ઇતિહાસ",
      "reports": "રિપોર્ટ્સ",
      "qr_code": "તમારો ઇમરજન્સી QR",
      "blood_group": "બ્લડ ગ્રુપ",
      "allergies": "એલર્જી",
      "emergency_contact": "ઇમરજન્સી સંપર્ક",
      "scan_face": "ઓળખવા માટે ચહેરો સ્કેન કરો",
      "register_patient": "નવા દર્દીની નોંધણી કરો",
      "doctor_panel": "ડોક્ટર પેનલ",
      "admin_panel": "એડમિન પેનલ",
      "language": "ભાષા",
      "find_donors": "રક્તદાતા શોધો",
      "offline_mode": "ઓફલાઇન ઇમરજન્સી એક્સેસ",
      "scanning": "ચહેરો સ્કેન કરી રહ્યો છે...",
      "matching": "રેકોર્ડ્સ મેચ કરી રહ્યો છે...",
      "no_match": "કોઈ મેચિંગ દર્દી મળ્યો નથી. કૃપા કરીને પહેલા નોંધણી કરો.",
      "match_found": "મેચ મળી",
      "active_patient": "સક્રિય દર્દી",
      "total_patients": "કુલ દર્દીઓ",
      "emergency_alerts": "ઇમરજન્સી એલર્ટ્સ ટ્રિગર થયા",
      "recent_registrations": "તાજેતરમાં નોંધાયેલા દર્દીઓ",
      "blood_distribution": "બ્લડ ગ્રુપ વિતરણ",
      "search_patient": "નામ દ્વારા દર્દી શોધો",
      "doctor_view": "ડોક્ટર એક્સેસ વ્યૂ (ડેમો)",
      "offline_limited": "ઓફલાઇન મોડ: મર્યાદિત ડેટા ઉપલબ્ધ",
      "back": "પાછા",
      "back_to_home": "હોમ પર પાછા જાઓ",
      "emergency_medical_qr": "ઇમરજન્સી મેડિકલ QR",
      "alert_sent_success": "ઇમરજન્સી એલર્ટ સફળતાપૂર્વક મોકલવામાં આવ્યું",
      "location": "સ્થળ",
      "ai_emergency": "એઆઈ ઇમરજન્સી",
      "hospital_recommendation": "હોસ્પિટલ ભલામણ"
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
