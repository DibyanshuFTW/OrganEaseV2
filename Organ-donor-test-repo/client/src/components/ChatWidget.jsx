import React, { useState } from 'react';
import { X, Send, Bot, Sparkles, BookOpen } from 'lucide-react';
import { CLINICAL_FAQS } from '../data/medicalData';

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I am OrganEase AI Assistant. I can answer questions regarding donor eligibility, allocation criteria, and clinical guidelines based solely on our verified knowledge repository.'
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg = { role: 'user', content: query };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Context-grounded RAG query simulation
    setTimeout(() => {
      let matchedAnswer = null;
      const qLower = query.toLowerCase();

      for (const item of CLINICAL_FAQS) {
        const itemLower = item.q.toLowerCase();
        if (
          (qLower.includes('eligible') || qLower.includes('criteria') || qLower.includes('register')) &&
          itemLower.includes('eligible')
        ) {
          matchedAnswer = item.a;
          break;
        } else if (
          (qLower.includes('ml') || qLower.includes('match') || qLower.includes('algorithm') || qLower.includes('xgboost') || qLower.includes('shap')) &&
          (itemLower.includes('ml') || itemLower.includes('decision support'))
        ) {
          matchedAnswer = item.a;
          break;
        } else if (
          (qLower.includes('allocate') || qLower.includes('automatic') || qLower.includes('assign')) &&
          itemLower.includes('allocate')
        ) {
          matchedAnswer = item.a;
          break;
        } else if (
          (qLower.includes('cit') || qLower.includes('cold') || qLower.includes('ischemia') || qLower.includes('corridor') || qLower.includes('green')) &&
          itemLower.includes('green corridor')
        ) {
          matchedAnswer = item.a;
          break;
        }
      }

      const botReply = matchedAnswer || 
        "I can only answer questions based strictly on the official organ donation and allocation guidelines in our repository. This specific query was not found in the verified medical documents.";

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: botReply,
        source: matchedAnswer ? 'Retrieved from /server/knowledge/clinical_guidelines.md' : null
      }]);
      setIsTyping(false);
    }, 600);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Toggle Button (Sleek Black Pill) */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2.5 bg-[#0e0e0e] hover:bg-neutral-800 text-white px-5 py-3 rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.25)] hover:scale-105 transition-all cursor-pointer select-none"
        >
          <div className="text-[#FF4D12]">
            <Sparkles className="w-4 h-4 text-[#FF4D12]" />
          </div>
          <span className="text-xs sm:text-sm font-bold tracking-wide">Ask Clinical AI</span>
          <span className="w-2 h-2 rounded-full bg-[#FF4D12] animate-ping"></span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="w-96 max-w-[calc(100vw-2rem)] h-[520px] bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] border border-black/10 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="bg-[#0e0e0e] text-white p-4.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-[#FF4D12]">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold flex items-center gap-1.5 text-white">
                  OrganEase Assistant
                </h4>
                <p className="text-[11px] text-neutral-400">Vetted Clinical Guidelines Only</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-neutral-400 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Prompt Suggestions */}
          <div className="bg-[#FAF4EC] px-3 py-2 border-b border-black/5 flex gap-1.5 overflow-x-auto text-[11px]">
            <button 
              onClick={() => handleSend("Who is eligible to register as an organ donor on OrganEase in India?")}
              className="whitespace-nowrap bg-white border border-black/10 text-neutral-800 px-3 py-1 rounded-full hover:border-[#FF4D12] hover:text-[#FF4D12] transition-colors cursor-pointer font-medium"
            >
              Eligibility Criteria
            </button>
            <button 
              onClick={() => handleSend("How does the ML matching decision support system work?")}
              className="whitespace-nowrap bg-white border border-black/10 text-neutral-800 px-3 py-1 rounded-full hover:border-[#FF4D12] hover:text-[#FF4D12] transition-colors cursor-pointer font-medium"
            >
              ML Matching Engine
            </button>
            <button 
              onClick={() => handleSend("Can the algorithm automatically allocate or assign an organ?")}
              className="whitespace-nowrap bg-white border border-black/10 text-neutral-800 px-3 py-1 rounded-full hover:border-[#FF4D12] hover:text-[#FF4D12] transition-colors cursor-pointer font-medium"
            >
              Allocation Rule
            </button>
          </div>

          {/* Messages Container */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#FAF4EC]/40">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-6 h-6 rounded-full bg-[#0e0e0e] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5 text-[#FF4D12]" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] text-xs leading-relaxed rounded-2xl p-3.5 shadow-xs ${
                    msg.role === 'user'
                      ? 'bg-[#0e0e0e] text-white rounded-tr-none'
                      : 'bg-white text-neutral-800 border border-black/5 rounded-tl-none'
                  }`}
                >
                  <p>{msg.content}</p>
                  {msg.source && (
                    <div className="mt-2 pt-1.5 border-t border-black/5 flex items-center gap-1 text-[10px] text-[#FF4D12] font-semibold">
                      <BookOpen className="w-3 h-3" />
                      <span>{msg.source}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-neutral-500 bg-white p-2.5 rounded-full border border-black/10 w-fit">
                <span className="w-2 h-2 rounded-full bg-[#FF4D12] animate-bounce"></span>
                <span className="w-2 h-2 rounded-full bg-[#FF4D12] animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-2 h-2 rounded-full bg-[#FF4D12] animate-bounce [animation-delay:0.4s]"></span>
                <span className="text-[11px] text-neutral-400 font-medium ml-1">Searching knowledge store...</span>
              </div>
            )}
          </div>

          {/* Input Footer */}
          <div className="p-3 bg-white border-t border-black/5 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask a clinical question..."
              className="flex-1 text-xs bg-[#FAF4EC] border border-black/10 rounded-full px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#FF4D12]"
            />
            <button
              onClick={() => handleSend()}
              className="bg-[#FF4D12] hover:bg-[#E03E05] text-white p-2.5 rounded-full transition-all shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
