import React, { useState } from 'react';
import { 
  Building2, MapPin, Clock, ShieldCheck, Sparkles, Send, Star, 
  ArrowLeft, Home as HomeIcon, Activity, Droplets, Navigation, CheckCircle2,
  AlertCircle, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Patient } from '../types';

interface HospitalRecommendationProps {
  patients: Patient[];
  selectedPatient: Patient | null;
  onSelectPatient: (patient: Patient) => void;
  onBack: () => void;
  onHome: () => void;
}

interface Hospital {
  id: string;
  name: string;
  distance: string;
  travelTime: string;
  traumaCenter: string;
  icuAvailability: string;
  bloodBank: string;
  rating: string;
  reviewsCount: number;
  isAiRecommended: boolean;
  address: string;
  phone: string;
}

export const HospitalRecommendation: React.FC<HospitalRecommendationProps> = ({
  patients,
  selectedPatient,
  onBack,
  onHome
}) => {
  const { t } = useTranslation();
  const patient = selectedPatient || patients[0];

  const [location, setLocation] = useState(patient.location || 'Ahmedabad, Satellite Area');
  const [emergencyType, setEmergencyType] = useState('Trauma & Cardiac Emergency');
  const [sentHospital, setSentHospital] = useState<string | null>(null);

  const hospitals: Hospital[] = [
    {
      id: 'apollo',
      name: 'Apollo Hospitals Super Specialty',
      distance: '2.4 km',
      travelTime: '7 mins',
      traumaCenter: 'Level 1 Trauma Center (24/7 Active)',
      icuAvailability: '8 ICU Beds Free',
      bloodBank: `${patient.blood_group} & O+ Stocked`,
      rating: '4.9',
      reviewsCount: 1240,
      isAiRecommended: true,
      address: 'Plot No. 1A, Bhat, GIDC Estate, Ahmedabad',
      phone: '+91 79 6670 1800'
    },
    {
      id: 'zydus',
      name: 'Zydus Hospital & Emergency Care',
      distance: '4.1 km',
      travelTime: '12 mins',
      traumaCenter: 'Trauma Unit Active',
      icuAvailability: '3 ICU Beds Free',
      bloodBank: 'All Major Groups Stocked',
      rating: '4.8',
      reviewsCount: 980,
      isAiRecommended: false,
      address: 'Zydus Hospital Road, Thaltej, Ahmedabad',
      phone: '+91 79 6619 0200'
    },
    {
      id: 'sterling',
      name: 'Sterling Multispecialty Hospital',
      distance: '6.8 km',
      travelTime: '18 mins',
      traumaCenter: 'Level 2 Trauma Unit',
      icuAvailability: '2 ICU Beds Free',
      bloodBank: `Limited ${patient.blood_group} Stock`,
      rating: '4.6',
      reviewsCount: 750,
      isAiRecommended: false,
      address: 'Sterling Hospital Road, Memnagar, Ahmedabad',
      phone: '+91 79 4001 1111'
    }
  ];

  const handleSendPatient = (hospitalName: string) => {
    setSentHospital(hospitalName);
    setTimeout(() => {
      setSentHospital(null);
    }, 4000);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-8">
      {/* Page Header */}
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
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-600" />
            <h2 className="text-xl font-black text-slate-900 tracking-tight">{t('hospital_recommendation')}</h2>
          </div>
        </div>
        <button 
          onClick={onHome}
          className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-600 flex items-center gap-2 font-bold text-sm"
        >
          <HomeIcon className="w-5 h-5" />
          {t('home')}
        </button>
      </div>

      {/* Patient Location & Emergency Type Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100 pb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 rounded-md text-[10px] font-black uppercase tracking-wider mb-1">
              <Navigation className="w-3 h-3" /> Real-time Dispatch Parameters
            </div>
            <h3 className="text-2xl font-black text-slate-900">Emergency Parameters</h3>
          </div>
          <div className="px-3 py-1 bg-slate-100 rounded-xl font-bold text-xs text-slate-600">
            Active Patient: <span className="text-emerald-700 font-black">{patient.name}</span> ({patient.blood_group})
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Current Location */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-600" /> Patient Current Location
            </label>
            <input 
              type="text" 
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Enter current location..."
            />
          </div>

          {/* Emergency Type */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-red-500" /> Emergency Type
            </label>
            <select 
              value={emergencyType}
              onChange={(e) => setEmergencyType(e.target.value)}
              className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Trauma & Cardiac Emergency">Trauma & Cardiac Emergency</option>
              <option value="Severe Respiratory Distress / Hypoxia">Severe Respiratory Distress / Hypoxia</option>
              <option value="Acute Neurological / Stroke">Acute Neurological / Stroke</option>
              <option value="Accident & Critical Bleeding">Accident & Critical Bleeding</option>
              <option value="General Emergency">General Emergency</option>
            </select>
          </div>
        </div>
      </div>

      {/* AI Hospital Recommendation Explanation Box */}
      <div className="bg-emerald-900 text-white rounded-3xl border border-emerald-800 shadow-xl p-8 space-y-3 relative overflow-hidden">
        <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-emerald-400" /> AI Recommendation Reasoning
        </div>
        <h4 className="text-xl font-black text-white">Why Apollo Hospitals is Recommended</h4>
        <p className="text-emerald-100 text-sm leading-relaxed font-medium">
          Apollo Hospitals is prioritized based on optimal proximity (<span className="text-white font-bold">2.4 km / 7 mins travel time</span>), 
          immediate availability of an active <span className="text-white font-bold">Level-1 Trauma Center</span>, 
          <span className="text-white font-bold"> 8 free ICU beds</span>, and confirmed blood bank inventory for patient's blood group (<span className="text-white font-bold">{patient.blood_group}</span>).
        </p>
      </div>

      {/* Hospital Recommendation Cards */}
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-black text-slate-900">Nearest Qualified Hospitals</h3>
          <span className="text-xs font-bold text-slate-400 uppercase">3 Facilities Found</span>
        </div>

        {sentHospital && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-4 bg-emerald-600 text-white rounded-2xl shadow-lg flex items-center gap-3 font-bold text-sm"
          >
            <CheckCircle2 className="w-6 h-6 shrink-0" />
            <span>Emergency Patient Dispatch Confirmed to <strong>{sentHospital}</strong>! Trauma team notified.</span>
          </motion.div>
        )}

        <div className="space-y-6">
          {hospitals.map((hosp) => (
            <div 
              key={hosp.id}
              className={`bg-white rounded-3xl border transition-all p-8 space-y-6 relative overflow-hidden ${
                hosp.isAiRecommended 
                  ? 'border-emerald-500 shadow-2xl ring-2 ring-emerald-500/20' 
                  : 'border-slate-200 shadow-lg hover:border-slate-300'
              }`}
            >
              {/* AI Recommended Badge */}
              {hosp.isAiRecommended && (
                <div className="absolute top-0 right-0">
                  <div className="bg-emerald-600 text-white font-black text-[10px] uppercase tracking-widest px-4 py-2 rounded-bl-2xl shadow-md flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
                    AI Recommended
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4 pr-12">
                <div className="space-y-1">
                  <h4 className="text-2xl font-black text-slate-900">{hosp.name}</h4>
                  <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" /> {hosp.address}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-amber-500 font-black text-sm bg-amber-50 px-3 py-1 rounded-xl border border-amber-100 self-start">
                  <Star className="w-4 h-4 fill-amber-400" /> {hosp.rating}
                  <span className="text-slate-400 font-normal text-xs">({hosp.reviewsCount})</span>
                </div>
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Distance</p>
                  <p className="font-black text-slate-900 text-base flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-emerald-600" /> {hosp.distance}
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Travel Time</p>
                  <p className="font-black text-slate-900 text-base flex items-center gap-1">
                    <Clock className="w-4 h-4 text-blue-600" /> {hosp.travelTime}
                  </p>
                </div>

                <div className="p-3.5 bg-red-50 rounded-2xl border border-red-100">
                  <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-0.5">Trauma Center</p>
                  <p className="font-bold text-red-950 text-xs truncate">{hosp.traumaCenter}</p>
                </div>

                <div className="p-3.5 bg-blue-50 rounded-2xl border border-blue-100">
                  <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-0.5">ICU Availability</p>
                  <p className="font-bold text-blue-950 text-xs truncate">{hosp.icuAvailability}</p>
                </div>

                <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-100 col-span-2 md:col-span-1">
                  <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-0.5">Blood Bank</p>
                  <p className="font-bold text-emerald-950 text-xs truncate">{hosp.bloodBank}</p>
                </div>
              </div>

              {/* Footer action */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-2 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-400">Emergency Line: <span className="text-slate-800">{hosp.phone}</span></span>

                <button 
                  onClick={() => handleSendPatient(hosp.name)}
                  className={`w-full sm:w-auto px-8 py-3.5 rounded-xl font-black text-sm transition-all shadow-md flex items-center justify-center gap-2 ${
                    hosp.isAiRecommended
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200'
                      : 'bg-slate-900 hover:bg-slate-800 text-white'
                  }`}
                >
                  <Send className="w-4 h-4" />
                  Send Patient
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Future Google Maps Integration Placeholder */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-black text-slate-900 text-lg">Future Google Maps Integration</h4>
              <p className="text-xs text-slate-400 font-medium">GPS Live Route Navigation & Telemetry Placeholder</p>
            </div>
          </div>
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-[10px] font-black uppercase">
            Map SDK Ready
          </span>
        </div>

        {/* Mock Map Canvas */}
        <div className="relative w-full h-48 bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center">
          {/* Grid lines pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-40" />

          {/* Route path visual */}
          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <path d="M 120 120 Q 250 50, 420 100 T 680 80" fill="none" stroke="#10b981" strokeWidth="4" strokeDasharray="6 6" className="animate-pulse" />
          </svg>

          {/* Mock Map Markers */}
          <div className="absolute left-[120px] top-[110px] flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded-full animate-ping absolute" />
            <div className="w-4 h-4 bg-red-600 rounded-full relative border-2 border-white" />
            <span className="text-[10px] font-bold text-white bg-slate-900/90 px-2 py-0.5 rounded border border-slate-700">Patient</span>
          </div>

          <div className="absolute right-[120px] top-[70px] flex items-center gap-2">
            <div className="w-5 h-5 bg-emerald-500 rounded-full relative border-2 border-white flex items-center justify-center">
              <Building2 className="w-3 h-3 text-white" />
            </div>
            <span className="text-[10px] font-bold text-emerald-400 bg-slate-900/90 px-2 py-0.5 rounded border border-slate-700">Apollo Hospital</span>
          </div>

          <div className="z-10 text-center space-y-1 bg-slate-950/80 p-4 rounded-xl border border-slate-800 backdrop-blur-sm max-w-sm">
            <p className="text-xs font-bold text-slate-300">Live GPS Route & Traffic Radar</p>
            <p className="text-[11px] text-slate-400">
              Live route optimization, turn-by-turn navigation, and ambulance telemetry will render here upon Google Maps API key activation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
