export enum AppointmentStatus {
  CONFIRMED = 'CONFIRMED',
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  lastVisit?: string;
  notes?: string;
}

export interface Appointment {
  id: string;
  clientId: string;
  clientName: string;
  service: string;
  startTime: string; // ISO string
  durationMinutes: number;
  status: AppointmentStatus;
  notes?: string;
  price: number;
}

export interface DayStats {
  totalAppointments: number;
  confirmed: number;
  pending: number;
  revenue: number;
}

export type ChatMessage = {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isToolOutput?: boolean;
};

export interface WhatsAppMessage {
  id: string;
  text: string;
  sender: 'client' | 'bot';
  timestamp: Date;
}

export interface McpTool {
  name: string;
  description: string;
  parameters: any; // JSON Schema for Gemini
}