import React, { useEffect, useRef, useState } from 'react';
import { X, Send, Bot, Sparkles, BookOpen, RotateCcw } from 'lucide-react';
import { apiRequest } from '../api/client';

const INITIAL_MESSAGE = {
  role: 'assistant',
  content:
    'Hello! I am the OrganSync Clinical Assistant. Ask me about donor eligibility, ML matching weights, THOTA 1994 governance, or Green Corridor logistics.',
};

const QUICK_PROMPTS = [
  { label: 'Eligibility Criteria', query: 'Who is eligible to register as an organ donor in India?' },
  { label: 'ML Matching Engine', query: 'How does the ML matching decision support system work?' },
  { label: 'Allocation Rule', query: 'Can the algorithm automatically allocate or assign an organ?' },
  { label: 'Green Corridor', query: 'What is a Green Corridor in Indian organ transplantation?' },
];

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  const handleSend = async (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query || isTyping) return;

    const userMsg = { role: 'user', content: query };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const data = await apiRequest('/api/chat', {
        method: 'POST',
        body: { query },
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          source: data.source || null,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Unable to reach the OrganSync clinical assistant right now. Please check your connection and try again.',
          source: null,
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setInput('');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2.5 bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 rounded-full shadow-xl shadow-slate-950/20 hover:scale-105 transition-all cursor-pointer select-none border border-slate-700/60"
        >
          <Sparkles className="w-4 h-4 text-teal-400" />
          <span className="text-xs sm:text-sm font-bold tracking-wide">Clinical AI</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </button>
      )}

      {isOpen && (
        <div className="w-96 max-w-[calc(100vw-2rem)] h-[540px] bg-white rounded-3xl shadow-2xl shadow-slate-950/20 border border-slate-200 flex flex-col overflow-hidden animate-slideUp">
          <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-white">OrganSync Assistant</h4>
                <p className="text-[11px] text-slate-400">NOTTO &amp; THOTA 1994 Guidelines</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                title="Reset conversation"
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close assistant"
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="bg-slate-50 px-3 py-2 border-b border-slate-200/80 flex gap-1.5 overflow-x-auto text-[11px]">
            {QUICK_PROMPTS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => handleSend(chip.query)}
                className="whitespace-nowrap bg-white border border-slate-200 text-slate-700 px-3 py-1 rounded-full hover:border-teal-500 hover:text-teal-700 transition-colors cursor-pointer font-semibold"
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/60">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-slate-900 text-teal-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] text-xs leading-relaxed rounded-2xl p-3.5 shadow-xs ${
                    msg.role === 'user'
                      ? 'bg-teal-600 text-white rounded-tr-xs'
                      : 'bg-white text-slate-700 border border-slate-200/80 rounded-tl-xs'
                  }`}
                >
                  <p>{msg.content}</p>
                  {msg.source && (
                    <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center gap-1 text-[10px] text-teal-700 font-semibold">
                      <BookOpen className="w-3 h-3 shrink-0" />
                      <span>{msg.source}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-slate-500 bg-white px-3.5 py-2 rounded-full border border-slate-200 w-fit">
                <span className="w-2 h-2 rounded-full bg-teal-600 animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-teal-600 animate-bounce [animation-delay:0.15s]" />
                <span className="w-2 h-2 rounded-full bg-teal-600 animate-bounce [animation-delay:0.3s]" />
                <span className="text-[11px] text-slate-400 font-medium ml-1">Checking guidelines...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 bg-white border-t border-slate-200/80 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask a clinical question..."
              className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="button"
              onClick={() => handleSend()}
              className="bg-teal-600 hover:bg-teal-700 text-white p-2.5 rounded-xl transition-all shrink-0 cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
