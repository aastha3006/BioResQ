import React, { useEffect, useRef, useState } from 'react';
import { 
  Camera, UserPlus, Search, LayoutDashboard, HeartPulse, ShieldAlert, 
  Phone, User, Activity, AlertCircle, Trash2, X, MapPin, QrCode, 
  Bell, Droplets, FileText, History, Settings, Globe, LogOut, Plus,
  Stethoscope, ShieldCheck, Ambulance, Send, Scan, CheckCircle2, Loader2,
  ArrowLeft, Home as HomeIcon, ShieldAlert as ShieldAlertIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { QRCodeSVG } from 'qrcode.react';
import { format } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { loadModels, getFaceDescriptor, getDistance } from './faceUtils';
import { Patient, PatientFormData, MedicalHistory, Report, Reminder } from './types';
import { AIEmergency } from './components/AIEmergency';
import { HospitalRecommendation } from './components/HospitalRecommendation';

// --- Dummy Data ---
const MOCK_PATIENTS: Patient[] = [
  {
    id: 1,
    name: 'Riya Sharma',
    email: 'riya@example.com',
    phone: '+91 98765 43210',
    age: 22,
    blood_group: 'B+',
    allergies: 'Penicillin',
    medical_conditions: 'None',
    emergency_contact: 'Suresh Sharma: +91 98765 43211',
    location: 'Ahmedabad',
    face_descriptor: '[]',
    qr_code_data: '',
    language: 'en',
    created_at: new Date().toISOString()
  },
  {
    id: 2,
    name: 'Kartik Patel',
    email: 'kartik@example.com',
    phone: '+91 98765 43220',
    age: 25,
    blood_group: 'O+',
    allergies: 'None',
    medical_conditions: 'Diabetes',
    emergency_contact: 'Meena Patel: +91 98765 43221',
    location: 'Ahmedabad',
    face_descriptor: '[]',
    qr_code_data: '',
    language: 'en',
    created_at: new Date().toISOString()
  },
  {
    id: 3,
    name: 'Aastha Patel',
    email: 'aastha@example.com',
    phone: '+91 98765 43230',
    age: 23,
    blood_group: 'AB+',
    allergies: 'None',
    medical_conditions: 'Healthy',
    emergency_contact: 'Rajesh Patel: +91 98765 43231',
    location: 'Ahmedabad',
    face_descriptor: '[]',
    qr_code_data: '',
    language: 'en',
    created_at: new Date().toISOString()
  },
  {
    id: 4,
    name: 'Anirvi Shah',
    email: 'anirvi.shah@email.com',
    phone: '+91 98765 43240',
    age: 19,
    blood_group: 'A+',
    allergies: 'None',
    medical_conditions: 'Healthy',
    emergency_contact: 'Sanjay Shah: +91 98765 43241',
    location: 'Ahmedabad',
    face_descriptor: '[]',
    qr_code_data: '',
    language: 'en',
    created_at: new Date().toISOString()
  }
];

const MOCK_REMINDERS: Reminder[] = [
  { id: 1, patient_id: 1, medicine_name: 'Paracetamol', dosage: 'Morning', time: '08:00 AM', days: '["Daily"]', is_active: 1 },
  { id: 2, patient_id: 2, medicine_name: 'Vitamin C', dosage: 'Evening', time: '06:00 PM', days: '["Daily"]', is_active: 1 },
  { id: 3, patient_id: 3, medicine_name: 'Insulin', dosage: 'Night', time: '09:00 PM', days: '["Daily"]', is_active: 1 },
  { id: 4, patient_id: 4, medicine_name: 'Multivitamin', dosage: 'Morning', time: '08:00 AM', days: '["Daily"]', is_active: 1 },
];

// --- Utility ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const PageHeader = ({ title, onBack, onHome }: { title: string, onBack: () => void, onHome: () => void }) => {
  const { t } = useTranslation();
  return (
    <div className="flex items-center justify-between mb-8 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-600 flex items-center gap-2 font-bold text-sm"
        >
          <ArrowLeft className="w-5 h-5" />
          {t('back')}
        </button>
        <div className="h-6 w-px bg-slate-200" />
        <h2 className="text-xl font-black text-slate-900 tracking-tight">{title}</h2>
      </div>
      <button 
        onClick={onHome}
        className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-600 flex items-center gap-2 font-bold text-sm"
      >
        <HomeIcon className="w-5 h-5" />
        {t('home')}
      </button>
    </div>
  );
};

const Navbar = ({ activeTab, setActiveTab, selectedPatient }: { 
  activeTab: string, 
  setActiveTab: (tab: string) => void,
  selectedPatient: Patient | null
}) => {
  const { t, i18n } = useTranslation();
  
  const navItems = [
    { id: 'home', label: t('home'), icon: HeartPulse },
    { id: 'register', label: t('register'), icon: UserPlus },
    { id: 'identify', label: t('identify'), icon: Search },
    { id: 'ai_emergency', label: t('ai_emergency'), icon: Activity },
    { id: 'hospital_recommendation', label: t('hospital_recommendation'), icon: Ambulance },
    { id: 'reports', label: t('reports'), icon: FileText },
    { id: 'reminders', label: t('reminders'), icon: Bell },
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'doctor', label: t('doctor_panel'), icon: Stethoscope },
    { id: 'admin', label: t('admin_panel'), icon: Settings },
  ];

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="flex items-center gap-2">
              <HeartPulse className="w-8 h-8 text-emerald-600" />
              <span className="text-xl font-bold text-slate-900 tracking-tight">BioHealth ID</span>
            </div>
            {selectedPatient && (
              <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold animate-pulse">
                <ShieldCheck className="w-3 h-3" />
                {t('active_patient')}: {selectedPatient.name}
              </div>
            )}
          </div>
          
          <div className="hidden sm:flex sm:items-center sm:space-x-4 overflow-x-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap",
                  activeTab === item.id
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                )}
              >
                <item.icon className="w-4 h-4 mr-2" />
                {item.label}
              </button>
            ))}
            
            <div className="h-6 w-px bg-slate-200 mx-2" />
            
            <select 
              onChange={(e) => i18n.changeLanguage(e.target.value)}
              className="text-sm bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 outline-none"
              value={i18n.language}
            >
              <option value="en">EN</option>
              <option value="hi">HI</option>
              <option value="gu">GU</option>
            </select>
          </div>
        </div>
      </div>
    </nav>
  );
};

const SOSButton = ({ onSOS, selectedPatient }: { onSOS: () => void, selectedPatient: Patient | null }) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSOS = () => {
    if (!selectedPatient) {
      setError("No patient selected");
      setTimeout(() => setError(null), 3000);
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setSent(true);
      setLoading(false);
      onSOS();
      setTimeout(() => setSent(false), 5000);
    }, 1000);
  };

  return (
    <div className="w-full space-y-2">
      <button
        onClick={handleSOS}
        disabled={loading}
        className={cn(
          "w-full py-6 rounded-3xl font-black text-2xl uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-4",
          sent ? "bg-emerald-500 text-white" : "bg-red-600 text-white hover:bg-red-700 active:scale-95"
        )}
      >
        <AlertCircle className={cn("w-10 h-10", loading && "animate-pulse")} />
        {sent ? t('alert_sent_success') : t('sos')}
      </button>
      {error && (
        <p className="text-red-600 font-bold text-center animate-bounce">{error}</p>
      )}
    </div>
  );
};

const AmbulanceRequest = ({ selectedPatient }: { selectedPatient: Patient | null }) => {
  const { t } = useTranslation();
  const [status, setStatus] = useState<'idle' | 'requesting' | 'success' | 'error'>('idle');

  const handleRequest = () => {
    if (!selectedPatient) {
      setStatus('error');
      setTimeout(() => setStatus('idle'), 3000);
      return;
    }
    setStatus('requesting');
    setTimeout(() => {
      setStatus('success');
      setTimeout(() => setStatus('idle'), 5000);
    }, 1500);
  };

  return (
    <div className="w-full space-y-2">
      <button
        onClick={handleRequest}
        disabled={status === 'requesting'}
        className="w-full py-4 bg-white border-2 border-slate-200 rounded-2xl font-bold text-slate-900 hover:bg-slate-50 transition-all flex items-center justify-center gap-3"
      >
        <Ambulance className={cn("w-6 h-6 text-emerald-600", status === 'requesting' && "animate-bounce")} />
        {status === 'success' 
          ? `Ambulance Requested for ${selectedPatient?.name}` 
          : status === 'error' 
          ? "No patient selected" 
          : t('ambulance')}
      </button>
      {status === 'success' && (
        <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-center">
          <p className="text-emerald-700 font-bold text-sm">Location: {selectedPatient?.location || 'Ahmedabad'}</p>
          <p className="text-emerald-600 text-xs font-medium">Estimated arrival: 10 minutes</p>
        </div>
      )}
    </div>
  );
};

// --- Emergency Alert Screen ---
const EmergencyAlert = ({ patient, onClose }: { patient: Patient, onClose: () => void }) => {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 z-[100] bg-red-600 flex items-center justify-center p-4 overflow-y-auto">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden"
      >
        <div className="bg-red-700 p-8 text-white text-center relative">
          <button onClick={onClose} className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
          <AlertCircle className="w-20 h-20 mx-auto mb-4 animate-pulse" />
          <h2 className="text-4xl font-black uppercase tracking-tighter">{t('alert_sent_success')}</h2>
          <p className="text-red-100 font-bold mt-2">First Responders have been notified</p>
        </div>

        <div className="p-8 space-y-8">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-slate-100 rounded-3xl flex items-center justify-center text-slate-400 text-3xl font-black">
              {patient.name[0]}
            </div>
            <div>
              <h3 className="text-3xl font-black text-slate-900">{patient.name}</h3>
              <p className="text-slate-500 font-bold">Age: {patient.age} • Blood: {patient.blood_group}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-red-50 rounded-2xl border border-red-100">
              <p className="text-xs font-black text-red-600 uppercase mb-1">{t('allergies')}</p>
              <p className="font-bold text-slate-900">{patient.allergies || "None"}</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
              <p className="text-xs font-black text-blue-600 uppercase mb-1">Medical Condition</p>
              <p className="font-bold text-slate-900">{patient.medical_conditions || "Healthy"}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200">
              <p className="text-xs font-black text-slate-400 uppercase mb-2">{t('emergency_contact')}</p>
              <p className="text-xl font-bold text-slate-900">{patient.emergency_contact}</p>
            </div>
            <div className="p-6 bg-emerald-50 rounded-3xl border border-emerald-200">
              <p className="text-xs font-black text-emerald-600 uppercase mb-2">{t('location')}</p>
              <p className="text-xl font-bold text-slate-900">{patient.location || "Ahmedabad"}</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-colors"
          >
            Close Emergency View
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// --- Main Views ---

const Home = ({ onStart, onSOS, selectedPatient }: { onStart: (tab: string) => void, onSOS: () => void, selectedPatient: Patient | null }) => {
  const { t } = useTranslation();
  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-12"
      >
        <div className="space-y-4">
          <h1 className="text-6xl font-black text-slate-900 tracking-tighter">
            {t('app_title')}
          </h1>
          <p className="text-xl text-slate-500 max-w-2xl mx-auto font-medium">
            Instant biometric identification for emergency medical response.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <SOSButton onSOS={onSOS} selectedPatient={selectedPatient} />
            <AmbulanceRequest selectedPatient={selectedPatient} />
          </div>
          
          <div className="bg-emerald-600 rounded-3xl p-8 text-white text-left flex flex-col justify-between shadow-2xl shadow-emerald-200">
            <div className="space-y-4">
              <ShieldCheck className="w-12 h-12" />
              <h2 className="text-3xl font-bold leading-tight">Secure Biometric Identification</h2>
              <p className="text-emerald-100 font-medium">
                Identify unknown patients in seconds using advanced facial recognition.
              </p>
            </div>
            <div className="flex gap-4 mt-8">
              <button 
                onClick={() => onStart('identify')}
                className="flex-1 py-3 bg-white text-emerald-700 rounded-xl font-bold hover:bg-emerald-50 transition-colors"
              >
                {t('identify')}
              </button>
              <button 
                onClick={() => onStart('register')}
                className="flex-1 py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-400 transition-colors"
              >
                {t('register')}
              </button>
            </div>
          </div>
        </div>

          <div className="grid grid-cols-2 md:grid-cols-2 gap-4">
            {[
              { id: 'reminders', icon: Bell, label: t('reminders'), color: 'text-blue-500' },
              { id: 'reports', icon: FileText, label: t('reports'), color: 'text-amber-500' },
            ].map((item, i) => (
              <div 
                key={i} 
                onClick={() => onStart(item.id)}
                className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm cursor-pointer hover:bg-slate-50 transition-all"
              >
                <item.icon className={cn("w-6 h-6 mb-2 mx-auto", item.color)} />
                <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">{item.label}</p>
              </div>
            ))}
          </div>
      </motion.div>
    </div>
  );
};

const Register = ({ onRegister, onBack, onHome }: { onRegister: (patient: Patient) => void, onBack: () => void, onHome: () => void }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', age: '', 
    blood_group: '', allergies: '', medical_conditions: '', emergency_contact: '',
    location: ''
  });
  const [isCapturing, setIsCapturing] = useState(false);
  const [faceDescriptor, setFaceDescriptor] = useState<number[] | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    loadModels();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    setIsCapturing(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      setMessage("Could not access camera.");
    }
  };

  const captureFace = async () => {
    if (!videoRef.current) return;
    setStatus('loading');
    const descriptor = await getFaceDescriptor(videoRef.current);
    if (descriptor) {
      setFaceDescriptor(descriptor);
      setStatus('idle');
      setMessage("Face captured!");
      if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
      setIsCapturing(false);
    } else {
      setStatus('error');
      setMessage("No face detected.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!faceDescriptor) return setMessage("Capture face first.");
    setStatus('loading');
    
    // Mock registration
    setTimeout(() => {
      const newPatient: Patient = {
        id: Math.floor(Math.random() * 10000),
        ...formData,
        age: parseInt(formData.age),
        face_descriptor: JSON.stringify(faceDescriptor),
        qr_code_data: '',
        language: 'en',
        created_at: new Date().toISOString()
      };
      setStatus('success');
      setMessage("Patient Registered Successfully");
      onRegister(newPatient);
      setFormData({ name: '', email: '', phone: '', age: '', blood_group: '', allergies: '', medical_conditions: '', emergency_contact: '', location: '' });
      setFaceDescriptor(null);
    }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <PageHeader title={t('register_patient')} onBack={onBack} onHome={onHome} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6">
          <h2 className="text-2xl font-bold text-slate-900">{t('register_patient')}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input required placeholder="Full Name" className="w-full p-3 rounded-xl border border-slate-200" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            <div className="grid grid-cols-2 gap-4">
              <input required placeholder="Age" type="number" className="w-full p-3 rounded-xl border border-slate-200" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} />
              <select required className="w-full p-3 rounded-xl border border-slate-200" value={formData.blood_group} onChange={e => setFormData({...formData, blood_group: e.target.value})}>
                <option value="">Blood Group</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
              </select>
            </div>
            <input placeholder="Email" type="email" className="w-full p-3 rounded-xl border border-slate-200" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            <input required placeholder="Phone" className="w-full p-3 rounded-xl border border-slate-200" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
            <textarea placeholder="Allergies" className="w-full p-3 rounded-xl border border-slate-200" value={formData.allergies} onChange={e => setFormData({...formData, allergies: e.target.value})} />
            <textarea placeholder="Emergency Contact Info" className="w-full p-3 rounded-xl border border-slate-200" value={formData.emergency_contact} onChange={e => setFormData({...formData, emergency_contact: e.target.value})} />
            <input placeholder="Location (City)" className="w-full p-3 rounded-xl border border-slate-200" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
            
            <button type="submit" disabled={status === 'loading'} className="w-full py-4 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors">
              {status === 'loading' ? 'Processing...' : 'Complete Registration'}
            </button>
          </form>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 rounded-3xl overflow-hidden aspect-video relative flex items-center justify-center text-white">
            {isCapturing ? (
              <video ref={videoRef} autoPlay muted className="w-full h-full object-cover" />
            ) : faceDescriptor ? (
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-10 h-10" />
                </div>
                <p className="font-bold">Face Captured Successfully</p>
              </div>
            ) : (
              <div className="text-center p-8 space-y-4">
                <Camera className="w-12 h-12 mx-auto text-slate-500" />
                <p className="text-slate-400">Biometric face capture required</p>
                <button onClick={startCamera} className="px-6 py-2 bg-white text-slate-900 rounded-lg font-bold">Start Camera</button>
              </div>
            )}
            {isCapturing && (
              <button onClick={captureFace} className="absolute bottom-6 left-1/2 -translate-x-1/2 px-8 py-3 bg-emerald-500 text-white rounded-full font-bold shadow-lg">Capture Face</button>
            )}
          </div>
          {message && (
            <div className={cn("p-4 rounded-2xl font-medium text-center", status === 'success' ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700")}>
              {message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Identify = ({ onIdentify, patients, selectedPatient, lastRegisteredPatient, onBack, onHome }: { 
  onIdentify: (p: Patient) => void, 
  patients: Patient[],
  selectedPatient: Patient | null,
  lastRegisteredPatient: Patient | null,
  onBack: () => void,
  onHome: () => void
}) => {
  const { t } = useTranslation();
  const [scanning, setScanning] = useState(false);
  const [matching, setMatching] = useState(false);
  const [matched, setMatched] = useState<Patient | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startScan = () => {
    setScanning(true);
    setMatching(false);
    setMatched(null);
    setError(null);
    
    // Step 1: Scanning
    setTimeout(() => {
      setScanning(false);
      setMatching(true);
      
      // Step 2: Matching
      setTimeout(() => {
        setMatching(false);
        
        // Final Logic:
        // 1. Prioritize last registered patient
        // 2. Then selected patient
        // 3. Otherwise no match (for realism)
        
        if (lastRegisteredPatient) {
          setMatched(lastRegisteredPatient);
          setTimeout(() => onIdentify(lastRegisteredPatient), 2000);
        } else if (selectedPatient) {
          setMatched(selectedPatient);
          setTimeout(() => onIdentify(selectedPatient), 2000);
        } else {
          setError(t('no_match'));
        }
      }, 2000);
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <PageHeader title={t('identify')} onBack={onBack} onHome={onHome} />
      <div className="bg-white rounded-[40px] border border-slate-200 shadow-2xl overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">{t('identify')}</h2>
            <p className="text-slate-500 font-medium">Biometric Facial Recognition System</p>
          </div>
          <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600">
            <Scan className="w-6 h-6" />
          </div>
        </div>

        <div className="p-12 flex flex-col items-center space-y-12">
          <div className="relative">
            <div className="w-64 h-64 bg-slate-900 rounded-[48px] overflow-hidden relative border-4 border-slate-800 shadow-2xl">
              {scanning || matching ? (
                <>
                  <div className="absolute inset-0 bg-emerald-500/20 animate-pulse" />
                  <motion.div 
                    initial={{ top: '0%' }}
                    animate={{ top: '100%' }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    className="absolute left-0 right-0 h-1 bg-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.8)] z-10"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="grid grid-cols-3 gap-2 opacity-30">
                      {[...Array(9)].map((_, i) => (
                        <div key={i} className="w-8 h-8 border border-emerald-400 rounded-lg animate-ping" style={{ animationDelay: `${i * 0.1}s` }} />
                      ))}
                    </div>
                  </div>
                </>
              ) : matched ? (
                <div className="absolute inset-0 flex items-center justify-center bg-emerald-600">
                  <motion.div 
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-white text-center"
                  >
                    <CheckCircle2 className="w-20 h-20 mx-auto mb-2" />
                    <p className="font-black uppercase tracking-widest text-sm">{t('match_found')}</p>
                  </motion.div>
                </div>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-slate-700">
                  <User className="w-24 h-24 opacity-20" />
                </div>
              )}
            </div>
            
            {/* Corner Accents */}
            <div className="absolute -top-2 -left-2 w-8 h-8 border-t-4 border-l-4 border-emerald-500 rounded-tl-2xl" />
            <div className="absolute -top-2 -right-2 w-8 h-8 border-t-4 border-r-4 border-emerald-500 rounded-tr-2xl" />
            <div className="absolute -bottom-2 -left-2 w-8 h-8 border-b-4 border-l-4 border-emerald-500 rounded-bl-2xl" />
            <div className="absolute -bottom-2 -right-2 w-8 h-8 border-b-4 border-r-4 border-emerald-500 rounded-br-2xl" />
          </div>

          {matched ? (
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-center space-y-4"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full font-bold text-sm">
                <ShieldCheck className="w-4 h-4" />
                Identity Verified
              </div>
              <h3 className="text-3xl font-black text-slate-900">{matched.name}</h3>
              <p className="text-slate-500 font-medium">Redirecting to medical dashboard...</p>
            </motion.div>
          ) : error ? (
            <div className="text-center space-y-6">
              <div className="p-4 bg-red-50 text-red-600 rounded-2xl font-bold">
                {error}
              </div>
              <button onClick={startScan} className="text-emerald-600 font-bold hover:underline">Try Again</button>
            </div>
          ) : (
            <div className="text-center space-y-8 max-w-sm">
              <p className="text-slate-500 font-medium leading-relaxed">
                Position the patient's face within the frame for biometric scanning and instant medical record retrieval.
              </p>
              <button 
                onClick={startScan}
                disabled={scanning || matching}
                className="w-full py-5 bg-slate-900 text-white rounded-3xl font-bold text-lg hover:bg-slate-800 transition-all shadow-xl active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
              >
                {scanning ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    {t('scanning')}
                  </>
                ) : matching ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    {t('matching')}
                  </>
                ) : (
                  <>
                    <Scan className="w-6 h-6" />
                    Start Biometric Scan
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Dashboard = ({ patient, onSOS, onBack, onHome }: { patient: Patient | null, onSOS: () => void, onBack: () => void, onHome: () => void }) => {
  const { t } = useTranslation();
  
  if (!patient) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4">
        <PageHeader title={t('dashboard')} onBack={onBack} onHome={onHome} />
        <div className="py-20 text-center space-y-6 bg-white rounded-[40px] border border-slate-200 shadow-xl">
          <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-300">
            <User className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Please select a patient from Reports</h2>
          <p className="text-slate-500">You need to select an active patient to view their medical dashboard.</p>
        </div>
      </div>
    );
  }

  const hasHighRisk = patient.medical_conditions?.toLowerCase().includes('heart') || 
                     patient.medical_conditions?.toLowerCase().includes('diabetes') ||
                     patient.medical_conditions?.toLowerCase().includes('cancer');
  
  const hasSevereAllergy = patient.allergies?.toLowerCase().includes('penicillin') ||
                           patient.allergies?.toLowerCase().includes('nuts');

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <PageHeader title={t('dashboard')} onBack={onBack} onHome={onHome} />
      
      {/* Risk Alerts */}
      {(hasHighRisk || hasSevereAllergy) && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-8 p-6 bg-red-600 text-white rounded-3xl shadow-xl shadow-red-200 flex items-center gap-6"
        >
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center shrink-0">
            <AlertCircle className="w-10 h-10" />
          </div>
          <div>
            <h3 className="text-xl font-black uppercase tracking-tight">High Risk Alert</h3>
            <p className="font-medium opacity-90">
              {hasHighRisk && "Patient has a chronic high-risk condition. "}
              {hasSevereAllergy && "Severe allergy detected. Exercise extreme caution with medication."}
            </p>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8 text-center space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4">
              <div className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-black uppercase">Active</div>
            </div>
            <div className="w-32 h-32 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 text-4xl font-black">
              {patient.name[0]}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{patient.name}</h2>
              <p className="text-slate-500">ID: #P{patient.id.toString().padStart(3, '0')}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-red-50 rounded-2xl">
                <p className="text-xs font-bold text-red-600 uppercase">Blood</p>
                <p className="text-xl font-black text-red-700">{patient.blood_group}</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-2xl">
                <p className="text-xs font-bold text-blue-600 uppercase">Age</p>
                <p className="text-xl font-black text-blue-700">{patient.age}</p>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100">
              <p className="text-sm font-bold text-slate-400 uppercase mb-2">{t('emergency_medical_qr')}</p>
              <div className="bg-white p-4 rounded-2xl border-4 border-slate-900 inline-block shadow-xl">
                <QRCodeSVG value={`EMERGENCY: ${patient.name}, Blood: ${patient.blood_group}, Contact: ${patient.emergency_contact}`} size={180} />
              </div>
              <div className="mt-4 space-y-1">
                <p className="text-sm font-black text-slate-900">{patient.name}</p>
                <p className="text-xs font-bold text-red-600">{t('blood_group')}: {patient.blood_group}</p>
                <p className="text-xs font-medium text-slate-500">{t('emergency_contact')}: {patient.emergency_contact}</p>
              </div>
              <p className="text-[10px] font-bold text-slate-400 mt-4 uppercase tracking-widest">Scan for Emergency Medical Info</p>
            </div>
          </div>
          
          <SOSButton onSOS={onSOS} selectedPatient={patient} />
          <AmbulanceRequest selectedPatient={patient} />
        </div>

        {/* Content Area */}
        <div className="lg:col-span-2 space-y-6">
          <BloodDonorMatching patient={patient} />
          
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8">
            <h3 className="text-xl font-bold text-slate-900 mb-6">Medical Profile</h3>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-400 uppercase">Allergies</p>
                  <p className="p-4 bg-slate-50 rounded-xl font-medium">{patient.allergies || "None reported"}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-400 uppercase">Medical Conditions</p>
                  <p className="p-4 bg-slate-50 rounded-xl font-medium">{patient.medical_conditions || "None reported"}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-400 uppercase">Emergency Contact</p>
                  <p className="p-4 bg-slate-50 rounded-xl font-medium">{patient.emergency_contact}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-400 uppercase">Location</p>
                  <p className="p-4 bg-slate-50 rounded-xl font-medium">{patient.location || "Ahmedabad"}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8">
            <h3 className="text-xl font-bold text-slate-900 mb-6">Recent Reminders</h3>
            <div className="space-y-4">
              {MOCK_REMINDERS.filter(r => r.patient_id === patient.id).map(reminder => (
                <div key={reminder.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                      <Bell className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{reminder.medicine_name}</p>
                      <p className="text-xs text-slate-500">{reminder.dosage} • {reminder.time}</p>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-slate-400 uppercase">{JSON.parse(reminder.days).join(', ')}</div>
                </div>
              ))}
              {MOCK_REMINDERS.filter(r => r.patient_id === patient.id).length === 0 && (
                <p className="text-center text-slate-400 py-4">No active reminders</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Reports = ({ patients, onSelect, selectedPatient, onBack, onHome }: { patients: Patient[], onSelect: (p: Patient) => void, selectedPatient: Patient | null, onBack: () => void, onHome: () => void }) => {
  const { t } = useTranslation();
  return (
    <div className="max-w-6xl mx-auto py-12 px-4 space-y-8">
      <PageHeader title={t('reports')} onBack={onBack} onHome={onHome} />
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black text-slate-900 tracking-tight">{t('reports')}</h2>
        <p className="text-slate-500 font-medium">Complete directory of all registered individuals in the system.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {patients.map(p => (
          <div key={p.id} className={cn(
            "bg-white p-6 rounded-[32px] border transition-all space-y-4 relative overflow-hidden",
            selectedPatient?.id === p.id ? "border-emerald-500 shadow-xl shadow-emerald-100 ring-2 ring-emerald-500/20" : "border-slate-200 hover:border-emerald-200 shadow-sm"
          )}>
            {selectedPatient?.id === p.id && (
              <div className="absolute top-4 right-4">
                <div className="px-2 py-1 bg-emerald-500 text-white rounded-lg text-[8px] font-black uppercase tracking-widest">Active</div>
              </div>
            )}
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 text-2xl font-black">
              {p.name[0]}
            </div>
            <div>
              <h3 className="font-bold text-slate-900 truncate">{p.name}</h3>
              <p className="text-xs text-slate-500 font-medium">Age: {p.age} • Blood: {p.blood_group}</p>
            </div>
            <div className="pt-4 border-t border-slate-50">
              <button 
                onClick={() => onSelect(p)}
                className={cn(
                  "w-full py-2 rounded-xl text-sm font-bold transition-all",
                  selectedPatient?.id === p.id 
                    ? "bg-emerald-50 text-emerald-700" 
                    : "bg-slate-900 text-white hover:bg-slate-800"
                )}
              >
                View Profile
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Reminders = ({ selectedPatient, onBack, onHome }: { selectedPatient: Patient | null, onBack: () => void, onHome: () => void }) => {
  const { t } = useTranslation();
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 space-y-8">
      <PageHeader title={t('reminders')} onBack={onBack} onHome={onHome} />
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black text-slate-900 tracking-tight">{t('reminders')}</h2>
        <p className="text-slate-500 font-medium">Sample medication schedule for registered patients.</p>
      </div>

      {!selectedPatient ? (
        <div className="p-12 bg-white rounded-[40px] border border-slate-200 text-center space-y-4">
          <Bell className="w-12 h-12 mx-auto text-slate-200" />
          <p className="text-slate-500 font-bold">Please select a patient to view their reminders</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {MOCK_REMINDERS.filter(r => r.patient_id === selectedPatient.id).map(reminder => (
            <div key={reminder.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-6">
              <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                <Bell className="w-7 h-7" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-slate-900">{reminder.medicine_name}</h3>
                <p className="text-sm text-slate-500">{reminder.dosage} • {reminder.time}</p>
                <div className="mt-2 flex gap-1">
                  {JSON.parse(reminder.days).map((day: string) => (
                    <span key={day} className="px-2 py-0.5 bg-slate-100 rounded text-[10px] font-bold text-slate-500 uppercase">{day}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
          {MOCK_REMINDERS.filter(r => r.patient_id === selectedPatient.id).length === 0 && (
            <div className="col-span-full p-12 bg-white rounded-[40px] border border-slate-200 text-center">
              <p className="text-slate-400 font-medium">No reminders found for {selectedPatient.name}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const BloodDonorMatching = ({ patient }: { patient: Patient }) => {
  const { t } = useTranslation();
  const donors = [
    { name: 'Rahul Mehta', blood_group: 'B+', phone: '+91 98765 43301' },
    { name: 'Sneha Patel', blood_group: 'O+', phone: '+91 98765 43302' },
    { name: 'Amit Shah', blood_group: 'A+', phone: '+91 98765 43303' },
    { name: 'Priya Desai', blood_group: 'AB+', phone: '+91 98765 43304' },
  ];

  const getCompatibleDonors = (patientBg: string) => {
    // Simple compatibility logic for demo
    if (patientBg === 'B+') return donors.filter(d => d.blood_group === 'B+' || d.blood_group === 'O+');
    if (patientBg === 'A+') return donors.filter(d => d.blood_group === 'A+' || d.blood_group === 'O+');
    if (patientBg === 'O+') return donors.filter(d => d.blood_group === 'O+');
    if (patientBg === 'AB+') return donors;
    return donors.filter(d => d.blood_group === patientBg || d.blood_group === 'O+');
  };

  const compatibleDonors = getCompatibleDonors(patient.blood_group);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8">
      <div className="flex items-center gap-3 mb-6">
        <Droplets className="w-6 h-6 text-red-500" />
        <h3 className="text-xl font-bold text-slate-900">{t('find_donors')}</h3>
      </div>
      <div className="space-y-4">
        {compatibleDonors.map((donor, idx) => (
          <div key={idx} className="flex items-center justify-between p-4 bg-red-50 rounded-2xl border border-red-100">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-red-600 font-bold border border-red-200">
                {donor.blood_group}
              </div>
              <div>
                <p className="font-bold text-slate-900">{donor.name}</p>
                <p className="text-xs text-slate-500">Compatible Donor</p>
              </div>
            </div>
            <button className="px-4 py-2 bg-white text-red-600 rounded-xl text-xs font-bold border border-red-200 hover:bg-red-50 transition-colors">
              Contact
            </button>
          </div>
        ))}
        {compatibleDonors.length === 0 && (
          <p className="text-center text-slate-400 py-4">No compatible donors found nearby.</p>
        )}
      </div>
    </div>
  );
};

const DoctorPanel = ({ patients, onBack, onHome }: { patients: Patient[], onBack: () => void, onHome: () => void }) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Patient | null>(null);

  const filtered = patients.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 space-y-8">
      <PageHeader title={t('doctor_panel')} onBack={onBack} onHome={onHome} />
      <div className="flex justify-between items-end">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold uppercase tracking-widest">
            <Stethoscope className="w-3 h-3" />
            Doctor Access Panel (Demo)
          </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">{t('doctor_panel')}</h2>
        </div>
        <div className="relative w-72">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder={t('search_patient')}
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-slate-500 text-sm uppercase tracking-widest">
            Patient List
          </div>
          <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
            {filtered.map(p => (
              <button 
                key={p.id}
                onClick={() => setSelected(p)}
                className={cn(
                  "w-full p-4 text-left flex items-center gap-4 transition-colors",
                  selected?.id === p.id ? "bg-blue-50" : "hover:bg-slate-50"
                )}
              >
                <div className="w-10 h-10 bg-slate-200 rounded-xl flex items-center justify-center font-bold text-slate-600">
                  {p.name[0]}
                </div>
                <div>
                  <p className="font-bold text-slate-900">{p.name}</p>
                  <p className="text-xs text-slate-500">ID: #P{p.id.toString().padStart(3, '0')}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          {selected ? (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8 space-y-8">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 bg-blue-100 rounded-3xl flex items-center justify-center text-blue-600 text-3xl font-black">
                    {selected.name[0]}
                  </div>
                  <div>
                    <h3 className="text-3xl font-black text-slate-900">{selected.name}</h3>
                    <p className="text-slate-500 font-medium">{selected.email} • {selected.phone}</p>
                  </div>
                </div>
                <div className="bg-white p-2 rounded-xl border border-slate-100 shadow-sm">
                  <QRCodeSVG value={`Patient ID: ${selected.id}`} size={80} />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Age', value: selected.age, color: 'blue' },
                  { label: 'Blood', value: selected.blood_group, color: 'red' },
                  { label: 'Allergies', value: selected.allergies || 'None', color: 'amber' },
                  { label: 'Condition', value: selected.medical_conditions || 'Healthy', color: 'emerald' },
                ].map((item, idx) => (
                  <div key={idx} className={`p-4 bg-${item.color}-50 rounded-2xl border border-${item.color}-100`}>
                    <p className={`text-[10px] font-black uppercase text-${item.color}-600 tracking-widest mb-1`}>{item.label}</p>
                    <p className={`text-lg font-black text-${item.color}-900 truncate`}>{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <h4 className="font-bold text-slate-900 flex items-center gap-2">
                  <History className="w-5 h-5 text-blue-500" />
                  Medical History
                </h4>
                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                  <p className="text-slate-600 leading-relaxed italic">
                    "Patient has a history of {selected.medical_conditions || 'no major conditions'}. 
                    Emergency contact {selected.emergency_contact} is verified and linked to the biometric profile."
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <button className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">
                  Update Records
                </button>
                <button className="flex-1 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-100">
                  View Full Report
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full bg-white rounded-3xl border border-dashed border-slate-300 flex flex-col items-center justify-center p-12 text-center space-y-4">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                <User className="w-10 h-10" />
              </div>
              <p className="text-slate-400 font-bold text-lg">Select a patient to view detailed medical records</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = ({ patients, alertCount, onBack, onHome }: { patients: Patient[], alertCount: number, onBack: () => void, onHome: () => void }) => {
  const { t } = useTranslation();
  
  const bloodGroups = patients.reduce((acc, p) => {
    acc[p.blood_group] = (acc[p.blood_group] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 space-y-8">
      <PageHeader title={t('admin_panel')} onBack={onBack} onHome={onHome} />
      <div className="space-y-2">
        <h2 className="text-4xl font-black text-slate-900 tracking-tight">{t('admin_panel')}</h2>
        <p className="text-slate-500 font-medium">System-wide analytics and management dashboard.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-xl space-y-2">
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">{t('total_patients')}</p>
          <div className="flex items-end gap-3">
            <h3 className="text-5xl font-black text-slate-900">{patients.length}</h3>
            <div className="mb-2 px-2 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-black">+12%</div>
          </div>
        </div>
        <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-xl space-y-2">
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">{t('emergency_alerts')}</p>
          <div className="flex items-end gap-3">
            <h3 className="text-5xl font-black text-red-600">{alertCount}</h3>
            <div className="mb-2 px-2 py-1 bg-red-100 text-red-700 rounded-lg text-[10px] font-black">Critical</div>
          </div>
        </div>
        <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-xl space-y-4">
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">{t('blood_distribution')}</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(bloodGroups).map(([bg, count]) => (
              <div key={bg} className="px-3 py-1 bg-slate-100 rounded-full text-xs font-bold text-slate-600">
                {bg}: {count}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[40px] border border-slate-200 shadow-xl overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-xl font-bold text-slate-900">{t('recent_registrations')}</h3>
          <button className="text-emerald-600 font-bold text-sm hover:underline">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <tr>
                <th className="px-8 py-4">Patient</th>
                <th className="px-8 py-4">Blood Group</th>
                <th className="px-8 py-4">Location</th>
                <th className="px-8 py-4">Status</th>
                <th className="px-8 py-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {patients.slice(-5).reverse().map(p => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-slate-200 rounded-lg flex items-center justify-center font-bold text-slate-600 text-xs">
                        {p.name[0]}
                      </div>
                      <span className="font-bold text-slate-900">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-4">
                    <span className="px-2 py-1 bg-red-50 text-red-600 rounded-lg text-xs font-bold">{p.blood_group}</span>
                  </td>
                  <td className="px-8 py-4 text-sm text-slate-500 font-medium">{p.location || 'Ahmedabad'}</td>
                  <td className="px-8 py-4">
                    <span className="flex items-center gap-1.5 text-emerald-600 text-xs font-bold">
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                      Verified
                    </span>
                  </td>
                  <td className="px-8 py-4 text-sm text-slate-400">{format(new Date(p.created_at), 'MMM dd, yyyy')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const OfflineEmergencyMode = ({ patient, onClose, onHome }: { patient: Patient | null, onClose: () => void, onHome: () => void }) => {
  const { t } = useTranslation();
  
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white w-full max-w-md rounded-[48px] overflow-hidden shadow-2xl relative"
      >
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <button 
            onClick={onHome}
            className="px-4 py-2 bg-white text-slate-600 rounded-xl text-xs font-bold border border-slate-200 hover:bg-slate-50 transition-all flex items-center gap-2"
          >
            <HomeIcon className="w-3 h-3" />
            {t('back_to_home')}
          </button>
          <button onClick={onClose} className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-all border border-slate-200">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-8 space-y-8">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-[10px] font-black uppercase tracking-widest mb-2">
              <ShieldAlert className="w-3 h-3" />
              {t('offline_limited')}
            </div>
            <h2 className="text-2xl font-black text-slate-900">Emergency Offline Access</h2>
          </div>

          {patient ? (
            <div className="space-y-6">
              <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 text-center space-y-4">
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 text-2xl font-black">
                  {patient.name[0]}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{patient.name}</h3>
                  <p className="text-sm text-slate-500">Blood Group: <span className="font-bold text-red-600">{patient.blood_group}</span></p>
                </div>
              </div>

              <div className="flex justify-center">
                <div className="bg-white p-4 rounded-3xl border-4 border-slate-900 shadow-xl">
                  <QRCodeSVG value={`EMERGENCY: ${patient.name}, BG: ${patient.blood_group}, CONTACT: ${patient.emergency_contact}`} size={180} />
                </div>
              </div>

              <div className="space-y-3">
                <div className="p-4 bg-red-50 rounded-2xl border border-red-100">
                  <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-1">Emergency Contact</p>
                  <p className="font-bold text-slate-900">{patient.emergency_contact}</p>
                </div>
                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
                  <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Allergies</p>
                  <p className="font-bold text-slate-900">{patient.allergies || 'None'}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 space-y-4">
              <AlertCircle className="w-16 h-16 mx-auto text-slate-200" />
              <p className="text-slate-400 font-bold">No cached patient data found.</p>
            </div>
          )}
          
          <p className="text-[10px] text-center text-slate-400 font-medium uppercase tracking-widest">
            Encrypted Local Cache • BioHealth ID Security
          </p>
        </div>
      </motion.div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('home');
  const [prevTab, setPrevTab] = useState('home');
  const [patients, setPatients] = useState<Patient[]>(MOCK_PATIENTS);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [lastRegisteredPatient, setLastRegisteredPatient] = useState<Patient | null>(null);
  const [showEmergencyAlert, setShowEmergencyAlert] = useState(false);
  const [showOfflineMode, setShowOfflineMode] = useState(false);
  const [alertCount, setAlertCount] = useState(24);

  const navigateTo = (tab: string) => {
    setPrevTab(activeTab);
    setActiveTab(tab);
  };

  const goBack = () => {
    setActiveTab(prevTab);
  };

  const goHome = () => {
    setPrevTab(activeTab);
    setActiveTab('home');
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const emergencyId = params.get('emergency');
    if (emergencyId) {
      const patient = patients.find(p => p.id === parseInt(emergencyId));
      if (patient) {
        setSelectedPatient(patient);
        setActiveTab('dashboard');
      }
    }
  }, [patients]);

  const handleIdentify = (patient: Patient) => {
    setSelectedPatient(patient);
    setActiveTab('dashboard');
  };

  const handleRegister = (newPatient: Patient) => {
    setPatients([...patients, newPatient]);
    setSelectedPatient(newPatient);
    setActiveTab('dashboard');
  };

  const handleSOS = () => {
    if (selectedPatient) {
      setShowEmergencyAlert(true);
      setAlertCount(prev => prev + 1);
    }
  };

  const handleSelectPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setActiveTab('dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={navigateTo} 
        selectedPatient={selectedPatient}
      />
      
      <main className="relative z-10 pb-20">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Home onStart={navigateTo} onSOS={handleSOS} selectedPatient={selectedPatient} />
            </motion.div>
          )}
          {activeTab === 'register' && (
            <motion.div key="register" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Register onRegister={handleRegister} onBack={goBack} onHome={goHome} />
            </motion.div>
          )}
          {activeTab === 'identify' && (
            <motion.div key="identify" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Identify onIdentify={handleIdentify} patients={patients} selectedPatient={selectedPatient} lastRegisteredPatient={lastRegisteredPatient} onBack={goBack} onHome={goHome} />
            </motion.div>
          )}
          {activeTab === 'ai_emergency' && (
            <motion.div key="ai_emergency" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <AIEmergency 
                patients={patients} 
                selectedPatient={selectedPatient} 
                onSelectPatient={handleSelectPatient} 
                onBack={goBack} 
                onHome={goHome} 
              />
            </motion.div>
          )}
          {activeTab === 'hospital_recommendation' && (
            <motion.div key="hospital_recommendation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <HospitalRecommendation 
                patients={patients} 
                selectedPatient={selectedPatient} 
                onSelectPatient={handleSelectPatient} 
                onBack={goBack} 
                onHome={goHome} 
              />
            </motion.div>
          )}
          {activeTab === 'reports' && (
            <motion.div key="reports" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Reports patients={patients} onSelect={handleSelectPatient} selectedPatient={selectedPatient} onBack={goBack} onHome={goHome} />
            </motion.div>
          )}
          {activeTab === 'reminders' && (
            <motion.div key="reminders" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Reminders selectedPatient={selectedPatient} onBack={goBack} onHome={goHome} />
            </motion.div>
          )}
          {activeTab === 'dashboard' && (
            <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Dashboard patient={selectedPatient} onSOS={handleSOS} onBack={goBack} onHome={goHome} />
            </motion.div>
          )}
          {activeTab === 'doctor' && (
            <motion.div key="doctor" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <DoctorPanel patients={patients} onBack={goBack} onHome={goHome} />
            </motion.div>
          )}
          {activeTab === 'admin' && (
            <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <AdminDashboard patients={patients} alertCount={alertCount} onBack={goBack} onHome={goHome} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <button 
        onClick={() => setShowOfflineMode(true)}
        className="fixed bottom-24 right-8 z-40 p-4 bg-slate-900 text-white rounded-2xl shadow-2xl hover:scale-105 transition-all flex items-center gap-2 font-bold text-sm"
      >
        <ShieldAlert className="w-5 h-5 text-amber-500" />
        {t('offline_mode')}
      </button>

      {showEmergencyAlert && selectedPatient && (
        <EmergencyAlert 
          patient={selectedPatient} 
          onClose={() => setShowEmergencyAlert(false)} 
        />
      )}

      {showOfflineMode && (
        <OfflineEmergencyMode 
          patient={selectedPatient} 
          onClose={() => setShowOfflineMode(false)} 
          onHome={goHome}
        />
      )}

      <footer className="bg-white border-t border-slate-200 py-12 text-center">
        <div className="max-w-7xl mx-auto px-4 space-y-4">
          <div className="flex justify-center gap-2 items-center text-slate-900 font-bold">
            <HeartPulse className="w-6 h-6 text-emerald-600" />
            <span>Emergency Biometric Health ID</span>
          </div>
          <p className="text-slate-500 text-sm">© 2026 Engineering Capstone Project • Secure & Private Healthcare</p>
        </div>
      </footer>
    </div>
  );
}
