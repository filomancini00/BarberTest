import React, { useState, useEffect } from 'react';
import { MOCK_APPOINTMENTS } from './constants';
import { Appointment, DayStats, AppointmentStatus, WhatsAppMessage } from './types';
import { AppointmentCard } from './components/AppointmentCard';
import { StatsOverview } from './components/StatsOverview';
import { AIAssistant } from './components/AIAssistant';
import { WhatsAppSimulator } from './components/WhatsAppSimulator';
import { processWhatsAppMessage } from './services/directBotService';
import { Calendar as CalendarIcon, Settings, Plus, LayoutDashboard, Share2, MessageCircle } from 'lucide-react';

const fetchAppointments = async (): Promise<Appointment[]> => {
  return new Promise(resolve => setTimeout(() => resolve(MOCK_APPOINTMENTS), 500));
};

const calculateStats = (apps: Appointment[]): DayStats => {
  return {
    totalAppointments: apps.length,
    confirmed: apps.filter(a => a.status === AppointmentStatus.CONFIRMED).length,
    pending: apps.filter(a => a.status === AppointmentStatus.PENDING).length,
    revenue: apps.reduce((acc, curr) => curr.status !== AppointmentStatus.CANCELLED ? acc + curr.price : acc, 0)
  };
};

export default function App() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState<DayStats>({ totalAppointments: 0, confirmed: 0, pending: 0, revenue: 0 });
  const [isAssistantOpen, setIsAssistantOpen] = useState(false); 
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);

  // WhatsApp State
  const [waMessages, setWaMessages] = useState<WhatsAppMessage[]>([
    { id: '0', text: 'Ciao! Vorrei prenotare un taglio per oggi.', sender: 'client', timestamp: new Date(Date.now() - 1000 * 60 * 5) },
    { id: '1', text: 'Ciao! Controllo subito la disponibilità per te. A che ora preferiresti?', sender: 'bot', timestamp: new Date(Date.now() - 1000 * 60 * 4) }
  ]);
  const [isBotTyping, setIsBotTyping] = useState(false);

  useEffect(() => {
    fetchAppointments().then(data => {
      const sorted = [...data].sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
      setAppointments(sorted);
      setStats(calculateStats(sorted));
    });
  }, []);

  // Recalculate stats whenever appointments change
  useEffect(() => {
    setStats(calculateStats(appointments));
  }, [appointments]);

  const handleWhatsAppSend = async (text: string) => {
    // 1. Add user message
    const userMsg: WhatsAppMessage = {
      id: Date.now().toString(),
      text,
      sender: 'client',
      timestamp: new Date()
    };
    setWaMessages(prev => [...prev, userMsg]);
    setIsBotTyping(true);

    // 2. Process with Gemini Bot Service
    // We pass the setAppointments updater so the bot can modify state directly
    const botResponseText = await processWhatsAppMessage(
      text,
      appointments,
      (newAppointment) => {
        setAppointments(prev => {
          const updated = [...prev, newAppointment];
          return updated.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
        });
      }
    );

    setIsBotTyping(false);

    // 3. Add bot response
    const botMsg: WhatsAppMessage = {
      id: (Date.now() + 1).toString(),
      text: botResponseText,
      sender: 'bot',
      timestamp: new Date()
    };
    setWaMessages(prev => [...prev, botMsg]);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      
      {/* Sidebar Navigation (Desktop) */}
      <aside className="hidden md:flex flex-col w-20 bg-slate-900 items-center py-6 space-y-8 z-20">
        <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <CalendarIcon className="text-white w-6 h-6" />
        </div>
        
        <nav className="flex flex-col space-y-6 w-full items-center flex-1">
          <button className="p-3 bg-white/10 text-white rounded-xl shadow-inner backdrop-blur-sm">
            <LayoutDashboard className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setIsSimulatorOpen(!isSimulatorOpen)}
            className={`p-3 rounded-xl transition ${isSimulatorOpen ? 'bg-green-500 text-white shadow-lg shadow-green-500/30' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            title="Apri Simulatore WhatsApp"
          >
            <MessageCircle className="w-6 h-6" />
          </button>
          <button className="p-3 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition">
            <Settings className="w-6 h-6" />
          </button>
        </nav>

        <div className="mt-auto">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-indigo-400 border-2 border-slate-700"></div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-500 p-1.5 rounded-lg">
              <CalendarIcon className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-slate-800">SalonSync</span>
          </div>
          <div className="flex items-center space-x-2">
             <button 
              onClick={() => setIsSimulatorOpen(true)}
              className="p-2 text-green-600 bg-green-50 rounded-lg"
            >
              <MessageCircle className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setIsAssistantOpen(!isAssistantOpen)}
              className="p-2 text-indigo-600 bg-indigo-50 rounded-lg"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Content Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-4xl mx-auto">
            
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-8">
              <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Agenda di Oggi</h1>
                <p className="text-slate-500 mt-1 flex items-center">
                  <span className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></span>
                  Gemini Bot Attivo (Direct Integration)
                </p>
              </div>
              <div className="mt-4 md:mt-0 flex items-center space-x-3">
                 <button 
                  onClick={() => setIsSimulatorOpen(true)}
                  className="hidden md:flex bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-xl font-medium shadow-md items-center transition"
                 >
                   <MessageCircle className="w-4 h-4 mr-2" />
                   Simula WhatsApp
                 </button>
                 <button className="hidden md:flex bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-indigo-200 items-center transition">
                  <Plus className="w-5 h-5 mr-1.5" />
                  Nuovo Appuntamento
                </button>
              </div>
            </div>

            <StatsOverview stats={stats} />

            <div className="space-y-6">
              <div className="flex items-center space-x-2 mb-4">
                <h2 className="text-lg font-bold text-slate-700">Timeline</h2>
                <div className="h-px bg-slate-200 flex-1"></div>
              </div>

              {appointments.length > 0 ? (
                appointments.map(app => (
                  <AppointmentCard key={app.id} appointment={app} />
                ))
              ) : (
                <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
                  <p className="text-slate-500">Nessun appuntamento per oggi.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Action Button */}
        <button className="md:hidden absolute bottom-6 right-6 bg-indigo-600 text-white p-4 rounded-full shadow-xl shadow-indigo-400/40 z-30">
          <Plus className="w-6 h-6" />
        </button>
      </main>

       {/* WhatsApp Simulator Panel (Left or Modal) */}
       {isSimulatorOpen && (
        <div className="fixed inset-0 z-50 md:z-30 md:inset-auto md:top-0 md:bottom-0 md:left-20 md:w-[380px] shadow-2xl animate-in slide-in-from-left duration-300 border-r border-slate-200">
          <WhatsAppSimulator 
            messages={waMessages}
            isTyping={isBotTyping}
            onSendMessage={handleWhatsAppSend}
            onClose={() => setIsSimulatorOpen(false)}
          />
        </div>
      )}

      {/* AI Assistant Sidebar Panel (Right) */}
      <div 
        className={`${
          isAssistantOpen ? 'translate-x-0' : 'translate-x-full hidden'
        } fixed inset-y-0 right-0 z-40 w-full md:relative md:w-80 lg:w-96 md:translate-x-0 md:block transition-transform duration-300 ease-in-out shadow-2xl md:shadow-none`}
      >
        <button 
          onClick={() => setIsAssistantOpen(false)}
          className="md:hidden absolute top-4 right-4 z-50 p-2 bg-slate-200 rounded-full text-slate-600"
        >
          ✕
        </button>
        <AIAssistant appointments={appointments} />
      </div>
    </div>
  );
}