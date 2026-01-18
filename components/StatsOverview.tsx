import React from 'react';
import { DayStats } from '../types';
import { Calendar, CheckCircle, TrendingUp, Clock } from 'lucide-react';

interface StatsOverviewProps {
  stats: DayStats;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Appuntamenti</span>
          <Calendar className="w-5 h-5 text-indigo-500" />
        </div>
        <span className="text-2xl font-bold text-slate-800">{stats.totalAppointments}</span>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Confermati</span>
          <CheckCircle className="w-5 h-5 text-green-500" />
        </div>
        <span className="text-2xl font-bold text-slate-800">{stats.confirmed}</span>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">In Sospeso</span>
          <Clock className="w-5 h-5 text-amber-500" />
        </div>
        <span className="text-2xl font-bold text-slate-800">{stats.pending}</span>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Incasso Previsto</span>
          <TrendingUp className="w-5 h-5 text-emerald-500" />
        </div>
        <span className="text-2xl font-bold text-slate-800">€{stats.revenue}</span>
      </div>
    </div>
  );
};