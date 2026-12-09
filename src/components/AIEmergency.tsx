import React, { useState } from 'react';
import { 
  Activity, AlertCircle, HeartPulse, ShieldAlert, CheckCircle2, 
  Sparkles, Loader2, ArrowLeft, Home as HomeIcon, User, Stethoscope, 
  Thermometer, Wind, Zap, ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Patient } from '../types';

interface AIEmergencyProps {
  patients: Patient[];
  selectedPatient: Patient | null;
  onSelectPatient: (patient: Patient) => void;
  onBack: () => void;
  onHome: () => void;
}

interface VitalsState {
  heartRate: number;
  bpSystolic: number;
  bpDiastolic: number;
  spo2: number;
  temperature: number;
  consciousness: 'Alert' | 'Voice Responsive' | 'Pain Responsive' | 'Unresponsive';
}

interface AnalysisResult {
  score: number;
  level: 'Low' | 'Moderate' | 'High' | 'Critical';
  alerts: string[];
  actions: string[];
  explanation: string;
}

export const AIEmergency: React.FC<AIEmergencyProps> = ({
  patients,
  selectedPatient,
  onSelectPatient,
  onBack,
  onHome
}) => {
  const { t } = useTranslation();
  
  // Default to selected patient or first patient
  const patient = selectedPatient || patients[0];

  const [vitals, setVitals] = useState<VitalsState>({
    heartRate: 128,
    bpSystolic: 145,
    bpDiastolic: 92,
    spo2: 88,
    temperature: 101.4,
    consciousness: 'Voice Responsive'
  });

  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  const setPreset = (type: 'critical' | 'moderate' | 'stable') => {
    if (type === 'critical') {
      setVitals({
        heartRate: 142,
        bpSystolic: 158,
        bpDiastolic: 98,
        spo2: 86,
        temperature: 102.1,
        consciousness: 'Voice Responsive'
      });
    } else if (type === 'moderate') {
      setVitals({
        heartRate: 108,
        bpSystolic: 132,
        bpDiastolic: 86,
        spo2: 93,
        temperature: 100.2,
        consciousness: 'Alert'
      });
    } else {
      setVitals({
        heartRate: 74,
        bpSystolic: 120,
        bpDiastolic: 80,
        spo2: 98,
        temperature: 98.6,
        consciousness: 'Alert'
      });
    }
  };

  const handleAnalyze = () => {
    setAnalyzing(true);
    setAnalysis(null);

    setTimeout(() => {
      let score = 15; // base

      const alerts: string[] = [];
      const actions: string[] = [];

      // SpO2
      if (vitals.spo2 < 90) {
        score += 35;
        alerts.push(`Critical Hypoxia: Oxygen Saturation is severely low at ${vitals.spo2}% (Normal: 95-100%).`);
        actions.push(`Immediately administer High-Flow Oxygen (12-15 L/min via non-rebreather mask).`);
      } else if (vitals.spo2 < 94) {
        score += 15;
        alerts.push(`Mild Hypoxemia: SpO₂ at ${vitals.spo2}%. Continuous pulse oximetry required.`);
        actions.push(`Apply nasal cannula oxygen at 2-4 L/min and re-evaluate.`);
      }

      // Heart Rate
      if (vitals.heartRate > 120) {
        score += 20;
        alerts.push(`Severe Tachycardia: Heart Rate elevated at ${vitals.heartRate} bpm.`);
        actions.push(`Establish continuous 12-lead ECG monitoring and intravenous (IV) access.`);
      } else if (vitals.heartRate > 100) {
        score += 10;
        alerts.push(`Moderate Tachycardia: Heart Rate at ${vitals.heartRate} bpm.`);
      } else if (vitals.heartRate < 50) {
        score += 25;
        alerts.push(`Bradycardia Hazard: Heart Rate critically low at ${vitals.heartRate} bpm.`);
        actions.push(`Prepare Atropine 1mg IV and keep transcutaneous pacing available.`);
      }

      // Blood Pressure
      if (vitals.bpSystolic > 140 || vitals.bpDiastolic > 90) {
        score += 15;
        alerts.push(`Hypertensive Response: BP reading at ${vitals.bpSystolic}/${vitals.bpDiastolic} mmHg.`);
        actions.push(`Monitor blood pressure every 5 minutes and check for end-organ distress.`);
      }

      // Temperature
      if (vitals.temperature > 101.0) {
        score += 10;
        alerts.push(`Febrile State: Body Temperature elevated at ${vitals.temperature}°F.`);
        actions.push(`Administer antipyretic therapy and draw blood cultures if septic cause suspected.`);
      }

      // Consciousness
      if (vitals.consciousness === 'Unresponsive') {
        score += 30;
        alerts.push(`Critical Neurological Deficit: Patient is completely unresponsive.`);
        actions.push(`Protect airway immediately; evaluate GCS and prepare for endotracheal intubation.`);
      } else if (vitals.consciousness === 'Pain Responsive' || vitals.consciousness === 'Voice Responsive') {
        score += 20;
        alerts.push(`Altered Sensorium: Patient is ${vitals.consciousness.toLowerCase()}.`);
        actions.push(`Check blood glucose level immediately and keep suction equipment at bedside.`);
      }

      // Medical History & Allergies Hazards
      if (patient.allergies && patient.allergies.toLowerCase() !== 'none') {
        score += 5;
        alerts.push(`Severe Allergy Warning: Documented allergy to ${patient.allergies}. Do NOT administer contraindicated drugs.`);
        actions.push(`Verify all emergency medications against allergy record: ${patient.allergies}.`);
      }

      if (patient.medical_conditions && patient.medical_conditions.toLowerCase() !== 'none' && patient.medical_conditions.toLowerCase() !== 'healthy') {
        score += 10;
        alerts.push(`Chronic Disease Complication: Pre-existing condition (${patient.medical_conditions}) increases acute risk.`);
      }

      // Cap score
      const finalScore = Math.min(98, Math.max(12, score));

      let level: 'Low' | 'Moderate' | 'High' | 'Critical' = 'Low';
      if (finalScore >= 80) level = 'Critical';
      else if (finalScore >= 60) level = 'High';
      else if (finalScore >= 35) level = 'Moderate';

      // Default actions if none added
      if (actions.length === 0) {
        actions.push('Maintain vital signs observation every 15 minutes.');
        actions.push('Keep patient in comfortable resting position and re-check pulse oximetry.');
      }

      // Summary explanation
      let explanation = '';
      if (level === 'Critical') {
        explanation = `Patient ${patient.name} (${patient.age} yrs) is classified at CRITICAL RISK (AI Risk Score: ${finalScore}/100) primarily due to acute oxygen desaturation (${vitals.spo2}%), elevated cardiac response (${vitals.heartRate} bpm), and altered consciousness (${vitals.consciousness}). Immediate high-flow oxygen, IV access, and rapid transfer to a Level-1 Trauma/ICU facility are mandatory.`;
      } else if (level === 'High') {
        explanation = `Patient ${patient.name} is classified at HIGH RISK (AI Risk Score: ${finalScore}/100). The combination of abnormal vital signs (${vitals.spo2}% SpO₂, ${vitals.heartRate} bpm) and chronic history (${patient.medical_conditions || 'None'}) requires immediate emergency medical supervision.`;
      } else if (level === 'Moderate') {
        explanation = `Patient ${patient.name} is classified at MODERATE RISK (AI Risk Score: ${finalScore}/100). Vital signs show slight instability requiring observation and symptom management by medical personnel.`;
      } else {
        explanation = `Patient ${patient.name} is in a STABLE / LOW RISK condition (AI Risk Score: ${finalScore}/100). Vital signs are within normal ranges (${vitals.spo2}% SpO₂, ${vitals.heartRate} bpm). Routine monitoring recommended.`;
      }

      setAnalysis({
        score: finalScore,
        level,
        alerts,
        actions,
        explanation
      });

      setAnalyzing(false);
    }, 1200);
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
            <Activity className="w-5 h-5 text-emerald-600" />
            <h2 className="text-xl font-black text-slate-900 tracking-tight">{t('ai_emergency')}</h2>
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

      {/* Patient Switcher & Summary Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-700 font-black text-xl">
              {patient.name[0]}
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 rounded-md text-[10px] font-black uppercase tracking-wider mb-1">
                <ShieldCheck className="w-3 h-3" /> Patient Summary Card
              </div>
              <h3 className="text-2xl font-black text-slate-900">{patient.name}</h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase">Switch Patient:</span>
            <select 
              value={patient.id}
              onChange={(e) => {
                const found = patients.find(p => p.id === parseInt(e.target.value));
                if (found) onSelectPatient(found);
              }}
              className="p-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {patients.map(p => (
                <option key={p.id} value={p.id}>{p.name} (#{p.id})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Name</p>
            <p className="font-bold text-slate-900 truncate">{patient.name}</p>
          </div>
          <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Age</p>
            <p className="font-black text-blue-900 text-lg">{patient.age} yrs</p>
          </div>
          <div className="p-4 bg-red-50 rounded-2xl border border-red-100">
            <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-1">Blood Group</p>
            <p className="font-black text-red-700 text-lg">{patient.blood_group}</p>
          </div>
          <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
            <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Allergies</p>
            <p className="font-bold text-slate-900 text-sm truncate">{patient.allergies || 'None'}</p>
          </div>
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 col-span-2 md:col-span-1">
            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Current Diseases</p>
            <p className="font-bold text-slate-900 text-sm truncate">{patient.medical_conditions || 'None'}</p>
          </div>
        </div>
      </div>

      {/* Emergency Vital Signs Section */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-emerald-600 font-bold text-xs uppercase tracking-wider mb-1">
              <HeartPulse className="w-4 h-4" /> Live Clinical Inputs
            </div>
            <h3 className="text-2xl font-black text-slate-900">Emergency Vital Signs</h3>
          </div>

          {/* College Demo Presets */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase">Presets:</span>
            <button 
              onClick={() => setPreset('critical')}
              className="px-3 py-1 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg text-xs font-bold transition-colors"
            >
              Critical
            </button>
            <button 
              onClick={() => setPreset('moderate')}
              className="px-3 py-1 bg-amber-100 text-amber-700 hover:bg-amber-200 rounded-lg text-xs font-bold transition-colors"
            >
              Moderate
            </button>
            <button 
              onClick={() => setPreset('stable')}
              className="px-3 py-1 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 rounded-lg text-xs font-bold transition-colors"
            >
              Stable
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Heart Rate */}
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-red-500" /> Heart Rate (bpm)
              </label>
              <span className="text-[10px] font-bold text-slate-400">Normal: 60-100</span>
            </div>
            <input 
              type="number" 
              value={vitals.heartRate}
              onChange={(e) => setVitals({ ...vitals, heartRate: parseInt(e.target.value) || 0 })}
              className="w-full p-3 bg-white border border-slate-200 rounded-xl font-black text-xl text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Blood Pressure */}
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-blue-500" /> Blood Pressure (mmHg)
              </label>
              <span className="text-[10px] font-bold text-slate-400">Normal: 120/80</span>
            </div>
            <div className="flex items-center gap-2">
              <input 
                type="number" 
                placeholder="Sys"
                value={vitals.bpSystolic}
                onChange={(e) => setVitals({ ...vitals, bpSystolic: parseInt(e.target.value) || 0 })}
                className="w-1/2 p-3 bg-white border border-slate-200 rounded-xl font-black text-lg text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500 text-center"
              />
              <span className="font-bold text-slate-400">/</span>
              <input 
                type="number" 
                placeholder="Dia"
                value={vitals.bpDiastolic}
                onChange={(e) => setVitals({ ...vitals, bpDiastolic: parseInt(e.target.value) || 0 })}
                className="w-1/2 p-3 bg-white border border-slate-200 rounded-xl font-black text-lg text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500 text-center"
              />
            </div>
          </div>

          {/* SpO2 */}
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                <Wind className="w-4 h-4 text-cyan-500" /> Oxygen Saturation (SpO₂ %)
              </label>
              <span className="text-[10px] font-bold text-slate-400">Normal: 95-100%</span>
            </div>
            <input 
              type="number" 
              value={vitals.spo2}
              onChange={(e) => setVitals({ ...vitals, spo2: parseInt(e.target.value) || 0 })}
              className="w-full p-3 bg-white border border-slate-200 rounded-xl font-black text-xl text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Temperature */}
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                <Thermometer className="w-4 h-4 text-amber-500" /> Body Temperature (°F)
              </label>
              <span className="text-[10px] font-bold text-slate-400">Normal: 98.6°F</span>
            </div>
            <input 
              type="number" 
              step="0.1"
              value={vitals.temperature}
              onChange={(e) => setVitals({ ...vitals, temperature: parseFloat(e.target.value) || 0 })}
              className="w-full p-3 bg-white border border-slate-200 rounded-xl font-black text-xl text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Consciousness Status */}
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 md:col-span-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-purple-500" /> Consciousness Status (AVPU Scale)
              </label>
            </div>
            <select 
              value={vitals.consciousness}
              onChange={(e) => setVitals({ ...vitals, consciousness: e.target.value as any })}
              className="w-full p-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Alert">Alert (Alert & Fully Conscious)</option>
              <option value="Voice Responsive">Voice Responsive (Drowsy / Responds to Speech)</option>
              <option value="Pain Responsive">Pain Responsive (Responds only to Pain Stimulus)</option>
              <option value="Unresponsive">Unresponsive / Comatose (Critical)</option>
            </select>
          </div>
        </div>

        {/* Analyze Emergency Button */}
        <button 
          onClick={handleAnalyze}
          disabled={analyzing}
          className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-black text-lg hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 flex items-center justify-center gap-3 active:scale-98 disabled:opacity-50"
        >
          {analyzing ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Analyzing Emergency Profile with AI...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-6 h-6" />
              <span>Analyze Emergency</span>
            </>
          )}
        </button>
      </div>

      {/* AI Analysis Results Section */}
      <AnimatePresence>
        {analysis && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {/* Risk Score & Level Card */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8 space-y-6 relative overflow-hidden">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5" /> AI Prediction Output
                  </div>
                  <h3 className="text-3xl font-black text-slate-900">Emergency Assessment</h3>
                  <p className="text-slate-500 text-sm font-medium">Evaluated for patient {patient.name}</p>
                </div>

                <div className="flex items-center gap-6 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div className="text-center">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">AI Risk Score</p>
                    <p className="text-4xl font-black text-slate-900">{analysis.score}<span className="text-sm font-bold text-slate-400">/100</span></p>
                  </div>
                  <div className="h-10 w-px bg-slate-200" />
                  <div className="text-center">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Risk Level</p>
                    <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider ${
                      analysis.level === 'Critical' ? 'bg-red-600 text-white shadow-md shadow-red-200' :
                      analysis.level === 'High' ? 'bg-amber-500 text-white' :
                      analysis.level === 'Moderate' ? 'bg-yellow-400 text-slate-900' :
                      'bg-emerald-600 text-white'
                    }`}>
                      {analysis.level} Risk
                    </span>
                  </div>
                </div>
              </div>

              {/* Short AI Explanation */}
              <div className="p-6 bg-slate-900 text-white rounded-2xl space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-4 h-4" /> AI Clinical Assessment
                </div>
                <p className="text-slate-200 text-sm leading-relaxed font-medium">
                  {analysis.explanation}
                </p>
              </div>

              {/* AI Risk Alerts */}
              <div className="space-y-4">
                <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-red-500" />
                  AI Risk Alerts ({analysis.alerts.length})
                </h4>
                <div className="grid grid-cols-1 gap-3">
                  {analysis.alerts.map((alert, idx) => (
                    <div key={idx} className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                      <p className="text-sm font-bold text-red-950 leading-snug">{alert}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommended Immediate Actions */}
              <div className="space-y-4 pt-2">
                <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  Recommended Immediate Actions
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {analysis.actions.map((action, idx) => (
                    <div key={idx} className="p-4 bg-emerald-50/80 border border-emerald-100 rounded-2xl flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      <p className="text-sm font-bold text-emerald-950 leading-snug">{action}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
