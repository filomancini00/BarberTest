import { Appointment, AppointmentStatus, Client } from './types';

// In a real scenario, this data comes from n8n -> Google Calendar
export const MOCK_CLIENTS: Client[] = [
  { id: 'c1', name: 'Giulia Rossi', phone: '+39 333 1234567', lastVisit: '2023-10-15', notes: 'Preferisce prodotti bio.' },
  { id: 'c2', name: 'Marco Bianchi', phone: '+39 333 7654321', lastVisit: '2023-11-01' },
  { id: 'c3', name: 'Sofia Verdi', phone: '+39 333 9876543', notes: 'Allergica all\'ammoniaca.' },
  { id: 'c4', name: 'Luca Esposito', phone: '+39 333 5556667' },
];

const today = new Date();
const setTime = (h: number, m: number) => {
  const d = new Date(today);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};

export const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id: 'a1',
    clientId: 'c1',
    clientName: 'Giulia Rossi',
    service: 'Taglio e Piega',
    startTime: setTime(9, 30),
    durationMinutes: 60,
    status: AppointmentStatus.CONFIRMED,
    price: 45,
    notes: 'Cliente abituale'
  },
  {
    id: 'a2',
    clientId: 'c2',
    clientName: 'Marco Bianchi',
    service: 'Taglio Uomo',
    startTime: setTime(11, 0),
    durationMinutes: 30,
    status: AppointmentStatus.COMPLETED,
    price: 25
  },
  {
    id: 'a3',
    clientId: 'c3',
    clientName: 'Sofia Verdi',
    service: 'Colore Completo',
    startTime: setTime(14, 0),
    durationMinutes: 120,
    status: AppointmentStatus.CONFIRMED,
    price: 80,
    notes: 'Ricordare test allergico'
  },
  {
    id: 'a4',
    clientId: 'c4',
    clientName: 'Luca Esposito',
    service: 'Regolazione Barba',
    startTime: setTime(16, 30),
    durationMinutes: 30,
    status: AppointmentStatus.PENDING,
    price: 15,
    notes: 'Prenotato via WhatsApp'
  }
];