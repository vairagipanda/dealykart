import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Bot } from 'lucide-react';
import { getShoppingAssistance } from '../services/geminiService';
import { ChatMessage, Product } from '../types';

interface DealyBotProps {
  onProductClick: (product: Product) => void;
  products: Product[];
}

export const DealyBot: React.FC<DealyBotProps> = ({ onProductClick, products }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: "Hi! I'm DealyBot 🤖. Looking for something special today?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userText = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setLoading(true);

    const history = messages.map(m => `${m.role}: ${m.text}`);
    // Pass the current products to the service
    const response = await getShoppingAssistance(userText, history, products);

    const recommendedProducts = response.recommendedProductIds
      .map(id => products.find(p => p.id === id))
      .filter((p): p is Product => !!p);

    setMessages(prev => [...prev, { 
      role: 'model', 
      text: response.text, 
      products: recommendedProducts 
    }]);
    setLoading(false);
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 bg-brand-blue text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform animate-bounce hover:animate-none flex items-center gap-2 font-bold border-4 border-white"
        >
          <Sparkles size={24} className="text-brand-accent" />
          <span className="hidden md:inline">Ask DealyBot</span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[90vw] md:w-96 h-[500px] bg-white rounded-2xl shadow-2xl flex flex-col border border-gray-200 overflow-hidden font-sans">
          {/* Header */}
          <div className="bg-brand-blue p-4 flex justify-between items-center text-white">
            <div className="flex items-center gap-2">
              <div className="bg-white p-1 rounded-full text-brand-blue">
                <Bot size={20} />
              </div>
              <span className="font-bold text-lg">DealyBot AI</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 rounded-full p-1">
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-4" ref={scrollRef}>
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div 
                  className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                    msg.role === 'user' 
                      ? 'bg-brand-blue text-white rounded-br-none' 
                      : 'bg-white border border-gray-200 text-slate-800 rounded-bl-none shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>
                
                {/* Product Recommendations in Chat */}
                {msg.products && msg.products.length > 0 && (
                  <div className="mt-2 flex gap-2 overflow-x-auto w-full pb-2">
                    {msg.products.map(p => (
                      <div 
                        key={p.id} 
                        onClick={() => {
                          onProductClick(p);
                        }}
                        className="flex-shrink-0 w-32 bg-white rounded-lg border border-gray-200 p-2 cursor-pointer hover:shadow-md transition-shadow"
                      >
                        <img src={p.image} alt={p.title} className="w-full h-24 object-cover rounded mb-2" />
                        <p className="text-xs font-bold truncate">{p.title}</p>
                        <p className="text-brand-dark font-bold text-xs">₹{p.price}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="self-start bg-gray-200 rounded-full px-4 py-2 text-xs text-gray-500 animate-pulse">
                DealyBot is thinking...
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-3 bg-white border-t border-gray-200 flex gap-2">
            <input 
              className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
              placeholder="Ask for gift ideas..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="bg-brand-blue text-white p-2 rounded-full hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
};