export interface Classification {
  intent: "symptom_inquiry" | "hospital_info" | "appointment" | "emergency" | "general";
  symptoms: string[];
  suspected_conditions: string[];
  recommended_department: string;
  is_emergency: boolean;
  urgency_level: "즉시" | "당일" | "수일내" | "일반";
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  classification?: Classification;
  id: string;
  created_at?: string;
}

export interface ConsultationRecord {
  id: string;
  session_id: string;
  patient_message: string;
  ai_response: string;
  classification: Classification | null;
  created_at: string;
}
