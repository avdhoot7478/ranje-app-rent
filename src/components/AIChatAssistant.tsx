import React, { useState } from 'react';
import { Bot, X, Send, Mic, Sparkles, Home, ChevronRight } from 'lucide-react';
import { Property, AppLanguage } from '../types';
import { getTranslation } from '../data/translations';

interface AIChatAssistantProps {
  properties: Property[];
  onSelectProperty: (property: Property) => void;
  language: AppLanguage;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  matchedProps?: Property[];
}

export const AIChatAssistant: React.FC<AIChatAssistantProps> = ({
  properties,
  onSelectProperty,
  language
}) => {
  const t = (key: string) => getTranslation(language, key);

  const [isOpen, setIsOpen] = useState(false);
  const [inputQuery, setInputQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'ai',
      text: 'Namaste! I am your AI Room Finder for Ranje Gaon & Khed Shivapur. How can I help you find a room today?'
    }
  ]);

  const handleSend = (textToSend?: string) => {
    const query = (textToSend || inputQuery).trim();
    if (!query) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: query
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputQuery('');

    // Intelligent Matching Logic
    setTimeout(() => {
      const q = query.toLowerCase();
      let matched = properties;

      if (q.includes('1rk') || q.includes('one rk')) {
        matched = matched.filter(p => p.category === '1RK');
      } else if (q.includes('1bhk') || q.includes('one bhk')) {
        matched = matched.filter(p => p.category === '1BHK');
      } else if (q.includes('cot') || q.includes('bed') || q.includes('sharing')) {
        matched = matched.filter(p => p.category === 'Cot-Sharing' || p.cotBasisAvailable);
      } else if (q.includes('godown') || q.includes('warehouse') || q.includes('shop')) {
        matched = matched.filter(p => p.category === 'Godown' || p.category === 'Shop/Commercial');
      }

      if (q.includes('4000') || q.includes('4k')) {
        matched = matched.filter(p => p.rent <= 4000);
      } else if (q.includes('3000') || q.includes('3k')) {
        matched = matched.filter(p => p.rent <= 3000);
      }

      if (q.includes('night') || q.includes('shift')) {
        matched = matched.filter(p => p.nightShiftFriendly);
      }

      let aiText = `I found ${matched.length} property options in Ranje Gaon & Khed Shivapur matching your query:`;
      if (matched.length === 0) {
        aiText = "Sorry, I couldn't find an exact match for that query in Ranje. Here are our top recommended rooms instead:";
        matched = properties.slice(0, 3);
      }

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'ai',
        text: aiText,
        matchedProps: matched.slice(0, 3)
      };

      setMessages(prev => [...prev, aiMsg]);
    }, 600);
  };

  const handleVoiceSearch = () => {
    setIsListening(true);
    setTimeout(() => {
      setIsListening(false);
      handleSend('Find 1RK room under 4000 near Khed Shivapur toll');
    }, 2000);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-5 py-3.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-extrabold shadow-2xl shadow-emerald-500/40 hover:scale-105 transition-all border-2 border-emerald-300"
        >
          <Bot className="w-6 h-6" />
          <span className="text-sm">AI Room Assistant</span>
          <span className="w-2.5 h-2.5 rounded-full bg-slate-950 animate-ping"></span>
        </button>
      ) : (
        <div className="w-[360px] sm:w-[400px] h-[520px] bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden glass-panel">
          
          {/* Header */}
          <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-white text-sm">AI Room Finder Assistant</h3>
                <p className="text-[10px] text-emerald-400 font-semibold">Online • Ranje & Shivapur AI</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Scroll View */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-2xl ${
                    msg.sender === 'user'
                      ? 'bg-emerald-500 text-slate-950 font-semibold rounded-br-none'
                      : 'bg-slate-950 text-slate-200 border border-slate-800 rounded-bl-none space-y-2'
                  }`}
                >
                  <p>{msg.text}</p>

                  {/* Matched Property Cards inside AI reply */}
                  {msg.matchedProps && msg.matchedProps.length > 0 && (
                    <div className="space-y-2 pt-1">
                      {msg.matchedProps.map(p => (
                        <div
                          key={p.id}
                          onClick={() => onSelectProperty(p)}
                          className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 cursor-pointer flex items-center justify-between text-left transition-all"
                        >
                          <div>
                            <div className="font-bold text-emerald-400 text-xs">{p.title}</div>
                            <div className="text-[10px] text-slate-400">₹{p.rent}/mo • {p.location}</div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-emerald-400 shrink-0" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Smart Suggestions Bar */}
          <div className="p-2 bg-slate-950/80 border-t border-slate-800/80 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px]">
            <button onClick={() => handleSend('Show 1RK under 4000')} className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 whitespace-nowrap">
              1RK under ₹4k
            </button>
            <button onClick={() => handleSend('Cot Sharing Bed Spaces')} className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-300 whitespace-nowrap">
              Cot Sharing
            </button>
            <button onClick={() => handleSend('Night shift friendly rooms')} className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 whitespace-nowrap">
              Night Shift
            </button>
          </div>

          {/* Input Box */}
          <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
            <button
              onClick={handleVoiceSearch}
              className={`p-2.5 rounded-xl transition-all ${
                isListening ? 'bg-rose-500 text-white animate-pulse' : 'bg-slate-800 text-slate-300 hover:text-white'
              }`}
              title="Voice Input (Marathi/English)"
            >
              <Mic className="w-4 h-4" />
            </button>

            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={isListening ? 'Listening in Marathi/Hindi...' : t('aiPlaceholder')}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />

            <button
              onClick={() => handleSend()}
              className="p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
