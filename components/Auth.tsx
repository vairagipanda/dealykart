import React, { useState } from 'react';
import { api } from '../services/api';
import { User, Lock, Phone, Mail, ArrowRight } from 'lucide-react';

interface AuthProps {
  onLogin: (user: any) => void;
  onCancel: () => void;
  darkMode?: boolean;
}

export const Auth: React.FC<AuthProps> = ({ onLogin, onCancel, darkMode }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({ name: '', username: '', whatsapp: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let res;
      if (isRegister) {
        res = await api.register(formData.name, formData.username, formData.whatsapp, formData.password);
      } else {
        res = await api.login(formData.username, formData.password);
      }

      if (res.success) {
        onLogin(res.user);
      } else {
        setError(res.message || 'Authentication failed');
      }
    } catch (err) {
      setError('Connection error. Is the database connected?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50 dark:bg-dark-bg">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-brand-blue/10 dark:bg-blue-500/5 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-400/10 dark:bg-cyan-500/5 rounded-full blur-3xl"></div>
      </div>
      
      <div className="relative bg-white dark:bg-dark-card p-8 md:p-10 rounded-3xl shadow-card dark:shadow-none border border-gray-100 dark:border-dark-border w-full max-w-md animate-slide-up">
        <div className="flex justify-center mb-6">
          <img src="/logo.png" alt="Dealykart" className="h-10" />
        </div>
        
        <h2 className="text-2xl md:text-3xl font-bold mb-2 text-center text-slate-800 dark:text-white font-display">
          {isRegister ? 'Create Account' : 'Welcome Back'}
        </h2>
        <p className="text-gray-500 dark:text-slate-400 text-center mb-8">
          {isRegister ? 'Join Dealykart today' : 'Sign in to continue shopping'}
        </p>
        
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-xl mb-6 text-sm font-medium flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0"></span>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div className="relative">
              <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 pl-12 pr-4 py-3.5 rounded-xl focus:ring-2 focus:ring-brand-blue dark:focus:ring-blue-500 focus:border-transparent outline-none transition-all text-slate-800 dark:text-white placeholder-gray-400 dark:placeholder-slate-500" 
                placeholder="Full Name"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                required
              />
            </div>
          )}
          
          <div className="relative">
            <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 pl-12 pr-4 py-3.5 rounded-xl focus:ring-2 focus:ring-brand-blue dark:focus:ring-blue-500 focus:border-transparent outline-none transition-all text-slate-800 dark:text-white placeholder-gray-400 dark:placeholder-slate-500" 
              placeholder="Username"
              type="text"
              value={formData.username}
              onChange={e => setFormData({...formData, username: e.target.value})}
              required
            />
          </div>
          
          {isRegister && (
            <div className="relative">
              <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 pl-12 pr-4 py-3.5 rounded-xl focus:ring-2 focus:ring-brand-blue dark:focus:ring-blue-500 focus:border-transparent outline-none transition-all text-slate-800 dark:text-white placeholder-gray-400 dark:placeholder-slate-500" 
                placeholder="WhatsApp Number"
                type="tel"
                value={formData.whatsapp}
                onChange={e => setFormData({...formData, whatsapp: e.target.value})}
                required
              />
            </div>
          )}
          
          <div className="relative">
            <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 pl-12 pr-4 py-3.5 rounded-xl focus:ring-2 focus:ring-brand-blue dark:focus:ring-blue-500 focus:border-transparent outline-none transition-all text-slate-800 dark:text-white placeholder-gray-400 dark:placeholder-slate-500" 
              placeholder="Password"
              type="password"
              value={formData.password}
              onChange={e => setFormData({...formData, password: e.target.value})}
              required
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-gradient-to-r from-brand-blue to-blue-500 hover:from-brand-darkBlue hover:to-blue-600 text-white font-bold py-4 rounded-xl transition-all duration-200 disabled:opacity-50 shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 btn-press"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : (
              <>
                {isRegister ? 'Create Account' : 'Sign In'}
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setIsRegister(!isRegister)} 
            className="text-brand-blue dark:text-blue-400 hover:underline font-medium"
          >
            {isRegister ? 'Already have an account? Sign in' : 'New here? Create an account'}
          </button>
        </div>
        
        <div className="mt-4 text-center">
          <button 
            onClick={onCancel} 
            className="text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-400 text-sm transition-colors"
          >
            Cancel and go back
          </button>
        </div>
      </div>
    </div>
  );
};
