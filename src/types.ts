export interface Patient {
  id: number;
  name: string;
  email: string;
  phone: string;
  age: number;
  blood_group: string;
  allergies: string;
  medical_conditions: string;
  emergency_contact: string;
  location?: string;
  face_descriptor: string; // JSON string
  qr_code_data: string; // JSON string
  language: string;
  created_at: string;
}

export interface PatientFormData {
  name: string;
  email: string;
  phone: string;
  age: number;
  blood_group: string;
  allergies: string;
  medical_conditions: string;
  emergency_contact: string;
  face_descriptor: number[];
}

export interface MedicalHistory {
  id: number;
  patient_id: number;
  type: string;
  description: string;
  date: string;
  doctor_name: string;
}

export interface Report {
  id: number;
  patient_id: number;
  title: string;
  type: string;
  file_data: string;
  upload_date: string;
}

export interface Reminder {
  id: number;
  patient_id: number;
  medicine_name: string;
  dosage: string;
  time: string;
  days: string; // JSON string
  is_active: number;
}
