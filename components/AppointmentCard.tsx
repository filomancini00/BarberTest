import React from 'react';
import { Appointment, AppointmentStatus } from '../types';
import { Clock, User, Scissors, AlertCircle, CheckCircle, XCircle, MessageCircle } from 'lucide-react';

interface AppointmentCardProps {
  appointment: Appointment;
}

const statusColors = {
  [AppointmentStatus.CONFIRMED]: 'bg-green-100 text-green-800 border-green-200',
  [AppointmentStatus.PENDING]: 'bg-amber-100 text-amber-800 border-amber-200',
  [AppointmentStatus.COMPLETED]: 'bg-gray-100 text-gray-600 border-gray-200',
  [AppointmentStatus.CANCELLED]: 'bg-red-100 text-red-800 border-red-200',
};

const statusIcons = {
  [AppointmentStatus.CONFIRMED]: <CheckCircle className="w-4 h-4" />,
  [AppointmentStatus.PENDING]: <AlertCircle className="w-4 h-4" />,
  [AppointmentStatus.COMPLETED]: <CheckCircle className="w-4 h-4" />, // Same icon, muted color via class
  [AppointmentStatus.CANCELLED]: <XCircle className="w-4 h-4" />,
};

export const AppointmentCard: React.FC<AppointmentCardProps> = ({ appointment }) => {
  const startTime = new Date(appointment.startTime);
  const endTime = new Date(startTime.getTime() + appointment.durationMinutes * 60000);
  
  const formatTime = (date: Date) => date.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className={`p-4 rounded-xl border-l-4 shadow-sm bg-white mb-4 hover:shadow-md transition-shadow duration-200 ${
      appointment.status === AppointmentStatus.CONFIRMED ? 'border-l-green-500' : 
      appointment.status === AppointmentStatus.PENDING ? 'border-l-amber-500' : 
      'border-l-gray-300'
    }`}>
      <div className="flex justify-between items-start">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-50 p-2 rounded-full text-indigo-600">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-gray-800 text-lg">{appointment.clientName}</h3>
            <div className="flex items-center text-sm text-gray-500 mt-1">
              <Scissors className="w-3 h-3 mr-1" />
              <span>{appointment.service}</span>
            </div>
          </div>
        </div>
        
        <div className="text-right">
          <div className="font-mono font-semibold text-gray-900 text-lg">
            {formatTime(startTime)}
          </div>
          <div className="text-xs text-gray-400">
            {appointment.durationMinutes} min
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusColors[appointment.status]}`}>
          {statusIcons[appointment.status]}
          <span>{appointment.status === AppointmentStatus.CONFIRMED ? 'Confermato' : 
                 appointment.status === AppointmentStatus.PENDING ? 'In Attesa (AI)' : 
                 appointment.status === AppointmentStatus.COMPLETED ? 'Completato' : 'Cancellato'}</span>
        </div>
        
        <div className="flex items-center space-x-3">
           <span className="font-semibold text-gray-700">€{appointment.price}</span>
           {appointment.notes && (
             <span className="text-xs bg-yellow-50 text-yellow-700 px-2 py-1 rounded border border-yellow-100 flex items-center">
               <AlertCircle className="w-3 h-3 mr-1" /> Note
             </span>
           )}
        </div>
      </div>
      
      {/* n8n/Bot Indicator */}
      {appointment.status === AppointmentStatus.PENDING && (
        <div className="mt-3 text-xs flex items-center text-indigo-600 bg-indigo-50 p-2 rounded">
          <MessageCircle className="w-3 h-3 mr-1.5" />
          Il bot sta gestendo questa prenotazione su WhatsApp...
        </div>
      )}
    </div>
  );
};