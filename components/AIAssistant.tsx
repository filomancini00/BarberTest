import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Send, Bot, RefreshCw, ServerCog } from 'lucide-react';
import { Appointment, ChatMessage } from '../types';
import { analyzeSchedule, chatWithAssistant } from '../services/geminiService';

interface AIAssistantProps {
  appointments: Appointment[];
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ appointments }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingState, setLoadingState] = useState<'thinking' | 'tool'>('thinking');
  const [initialAnalysisDone, setInitialAnalysisDone] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initial analysis on mount
  useEffect(() => {
    const performAnalysis = async () => {
      if (initialAnalysisDone || appointments.length === 0) return;
      
      setLoading(true);
      setLoadingState('thinking');
      const analysis = await analyzeSchedule(appointments);
      
      setMessages([
        {
          id: 'welcome',
          role: 'model',
          text: `👋 Ciao! Sono il tuo assistente SalonSync.\nPosso interagire col tuo workflow n8n per gestire gli appuntamenti.\n\nEcco un'analisi veloce della tua giornata:\n\n${analysis}`,
          timestamp: new Date()
        }
      ]);
      setLoading(false);
      setInitialAnalysisDone(true);
    };

    performAnalysis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appointments]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setLoadingState('thinking'); // Default state

    const contextData = JSON.stringify(appointments.map(a => ({
      who: a.clientName,
      what: a.service,
      when: a.startTime,
      status: a.status
    })));

    // Extract message history text for context (simplified)
    const historyText = messages.map(m => m.text);
    
    // We can't easily detect "tool usage" from the outside of the service function 
    // without a more complex event emitter, so we use a generic loading state here.
    // In a full implementation, the service could emit events when calling MCP tools.
    
    const responseText = await chatWithAssistant(historyText, userMsg.text, contextData);

    const modelMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, modelMsg]);
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 border-l border-slate-200">
      <div className="p-4 bg-white border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center space-x-2 text-indigo-600">
          <Sparkles className="w-5 h-5 fill-indigo-100" />
          <h2 className="font-semibold text-slate-800">Salon AI Assistant</h2>
        </div>
        <button 
          onClick={() => setInitialAnalysisDone(false)}
          className="p-2 text-slate-400 hover:text-indigo-600 rounded-full hover:bg-slate-100 transition"
          title="Rianalizza Agenda"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl p-3 text-sm leading-relaxed shadow-sm ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-none'
                  : 'bg-white text-slate-700 border border-slate-200 rounded-bl-none'
              }`}
            >
              {msg.role === 'model' && (
                <div className="flex items-center mb-1 text-xs text-indigo-500 font-semibold uppercase tracking-wide">
                  <Bot className="w-3 h-3 mr-1" /> Assistant
                </div>
              )}
              <div className="whitespace-pre-line">{msg.text}</div>
            </div>
          </div>
        ))}
        {loading && (
           <div className="flex justify-start">
             <div className="bg-white text-slate-500 p-3 rounded-2xl rounded-bl-none border border-slate-200 text-xs flex items-center gap-2">
                <div className="animate-spin text-indigo-500">
                   {/* Visual hint that we might be talking to n8n/MCP */}
                   <ServerCog className="w-3 h-3" />
                </div>
                <span>Elaborazione con workflow n8n...</span>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-slate-200">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Chiedi di modificare appuntamenti..."
            className="flex-1 bg-slate-100 border-0 text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 rounded-xl px-4 py-3 text-sm transition"
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[10px] text-center text-slate-400 mt-2">
          AI Gemini + Integrazione MCP/n8n attiva.
        </p>
      </div>
    </div>
  );
};