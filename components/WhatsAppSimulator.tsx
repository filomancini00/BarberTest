import React, { useState, useRef, useEffect } from 'react';
import { Send, Phone, Video, MoreVertical, ArrowLeft } from 'lucide-react';
import { WhatsAppMessage } from '../types';

interface WhatsAppSimulatorProps {
  messages: WhatsAppMessage[];
  onSendMessage: (text: string) => void;
  isTyping: boolean;
  onClose: () => void;
}

export const WhatsAppSimulator: React.FC<WhatsAppSimulatorProps> = ({ 
  messages, 
  onSendMessage, 
  isTyping,
  onClose
}) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!input.trim()) return;
    onSendMessage(input);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full bg-[#E5DDD5] overflow-hidden relative font-sans">
      {/* WhatsApp Header */}
      <div className="bg-[#008069] text-white px-4 py-3 flex items-center justify-between shadow-md z-10">
        <div className="flex items-center space-x-3">
          <button onClick={onClose} className="md:hidden">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center overflow-hidden">
             <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=SalonSyncBot" alt="Bot" className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col">
            <h3 className="font-semibold text-base leading-tight">SalonSync Bot</h3>
            <span className="text-xs text-green-100 opacity-90 truncate w-24 sm:w-auto">
              {isTyping ? 'sta scrivendo...' : 'online'}
            </span>
          </div>
        </div>
        <div className="flex space-x-4">
          <Video className="w-5 h-5" />
          <Phone className="w-5 h-5" />
          <MoreVertical className="w-5 h-5" />
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] bg-repeat">
        <div className="flex justify-center my-4">
          <span className="bg-[#FFF5C4] text-gray-600 text-xs px-2 py-1 rounded shadow-sm">
            I messaggi e le chiamate sono crittografati end-to-end.
          </span>
        </div>

        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.sender === 'client' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`max-w-[80%] rounded-lg px-3 py-1.5 shadow-sm text-sm relative ${
                msg.sender === 'client' 
                  ? 'bg-[#E7FFDB] text-gray-800 rounded-tr-none' 
                  : 'bg-white text-gray-800 rounded-tl-none'
              }`}
            >
              <p>{msg.text}</p>
              <span className="text-[10px] text-gray-500 block text-right mt-1">
                {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                {msg.sender === 'client' && <span className="ml-1 text-blue-500">✓✓</span>}
              </span>
            </div>
          </div>
        ))}
        
        {isTyping && (
           <div className="flex justify-start">
             <div className="bg-white rounded-lg rounded-tl-none px-4 py-3 shadow-sm">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                </div>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-[#F0F2F5] px-2 py-2 flex items-center space-x-2">
         <div className="flex-1 bg-white rounded-full px-4 py-2 flex items-center shadow-sm">
           <input 
             type="text"
             className="flex-1 bg-transparent border-none outline-none text-sm placeholder-gray-500"
             placeholder="Scrivi un messaggio..."
             value={input}
             onChange={(e) => setInput(e.target.value)}
             onKeyDown={(e) => e.key === 'Enter' && handleSend()}
           />
         </div>
         <button 
          onClick={handleSend}
          className="bg-[#008069] text-white p-3 rounded-full hover:bg-[#006c59] transition shadow-md"
         >
           <Send className="w-5 h-5" />
         </button>
      </div>
    </div>
  );
};