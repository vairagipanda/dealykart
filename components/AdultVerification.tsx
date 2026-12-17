import React from 'react';
import { ShieldAlert, ArrowLeft, Lock } from 'lucide-react';

interface AdultVerificationProps {
  onVerify: (isAdult: boolean) => void;
}

export const AdultVerification: React.FC<AdultVerificationProps> = ({ onVerify }) => {
  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center p-4 text-white text-center">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: `repeating-linear-gradient(45deg, #ff6600 0, #ff6600 1px, transparent 0, transparent 50%)`,
        backgroundSize: '20px 20px'
      }}></div>
      
      {/* Glow effects */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-orange-500/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-red-500/20 rounded-full blur-3xl"></div>
      
      <div className="relative max-w-lg w-full bg-gradient-to-b from-zinc-900 via-zinc-900 to-black border border-orange-500/30 p-8 rounded-3xl shadow-2xl shadow-orange-500/20 animate-slide-up">
        {/* Top accent line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 via-red-500 to-orange-500 rounded-t-3xl"></div>
        
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/30">
            <ShieldAlert size={32} className="text-white" />
          </div>
        </div>
        
        <div className="flex items-center justify-center gap-2 mb-4">
          <span className="text-4xl">🔞</span>
          <h2 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-orange-500 to-red-500 font-display">
            ADULT ZONE
          </h2>
          <span className="text-4xl">🔞</span>
        </div>
        
        <p className="text-zinc-400 mb-8 text-lg leading-relaxed">
          You are about to enter a section containing <span className="text-orange-400 font-semibold">adult content</span>. 
          This area is restricted to users who are <span className="text-white font-bold">18 years of age or older</span>.
        </p>
        
        <div className="bg-zinc-800/50 border border-zinc-700 rounded-xl p-4 mb-8">
          <div className="flex items-center gap-2 text-zinc-400 text-sm">
            <Lock size={16} className="text-orange-500" />
            <span>By entering, you confirm you are of legal age in your jurisdiction.</span>
          </div>
        </div>
        
        <div className="flex flex-col gap-3">
          <button 
            onClick={() => onVerify(true)}
            className="bg-gradient-to-r from-orange-500 via-orange-600 to-red-600 hover:from-orange-600 hover:via-orange-700 hover:to-red-700 text-white font-bold py-4 px-8 rounded-xl transition-all duration-200 text-lg shadow-lg shadow-orange-500/30 btn-press flex items-center justify-center gap-2"
          >
            <span className="text-xl">✓</span>
            I AM 18 OR OLDER - ENTER
          </button>
          <button 
            onClick={() => onVerify(false)}
            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium py-4 px-8 rounded-xl transition-colors flex items-center justify-center gap-2 border border-zinc-700"
          >
            <ArrowLeft size={18} />
            No, I'm under 18 - Exit
          </button>
        </div>
        
        <p className="text-zinc-600 text-xs mt-6">
          🔒 Your privacy is protected • Discreet packaging on all orders
        </p>
      </div>
    </div>
  );
};
