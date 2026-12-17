import React, { useState } from 'react';
import { User } from '../types';
import { User as UserIcon, LogOut, Shield, Camera, Phone, AtSign } from 'lucide-react';
import { api } from '../services/api';

interface ProfileProps {
  user: User;
  onLogout: () => void;
  onGoAdmin: () => void;
  onUpdateUser: (u: User) => void;
  darkMode?: boolean;
}

export const Profile: React.FC<ProfileProps> = ({ user, onLogout, onGoAdmin, onUpdateUser, darkMode }) => {
  const [loading, setLoading] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        setLoading(true);
        const updatedUser = { ...user, profilePicture: base64 };
        await api.updateUser(updatedUser);
        onUpdateUser(updatedUser);
        setLoading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50 dark:bg-dark-bg">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-brand-blue/10 dark:bg-blue-500/5 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-400/10 dark:bg-cyan-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative bg-white dark:bg-dark-card p-8 rounded-3xl shadow-card dark:shadow-none border border-gray-100 dark:border-dark-border w-full max-w-lg animate-slide-up">
        
        {/* Profile Header */}
        <div className="flex flex-col items-center mb-8 relative">
          <div className="relative group mb-4">
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-brand-blue to-blue-600 p-1 shadow-lg shadow-blue-500/25">
              <div className="w-full h-full rounded-full bg-white dark:bg-dark-card overflow-hidden">
                {user.profilePicture ? (
                    <img src={user.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-slate-800">
                        <UserIcon size={44} className="text-gray-400 dark:text-slate-500" />
                    </div>
                )}
              </div>
            </div>
            <label className="absolute bottom-0 right-0 bg-brand-blue hover:bg-brand-darkBlue text-white p-2.5 rounded-full cursor-pointer transition-colors shadow-lg btn-press">
                <Camera size={16} />
                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
            </label>
          </div>
          
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white font-display">{user.name}</h1>
          
          <div className="flex flex-col items-center gap-1 mt-2">
            <p className="text-gray-500 dark:text-slate-400 flex items-center gap-1.5">
              <AtSign size={14} />
              {user.username}
            </p>
            <p className="text-gray-400 dark:text-slate-500 text-sm flex items-center gap-1.5">
              <Phone size={14} />
              {user.whatsapp}
            </p>
          </div>
          
          {user.role === 'admin' && (
             <span className="mt-4 bg-gradient-to-r from-purple-500 to-indigo-500 text-white px-4 py-1.5 rounded-full text-xs font-bold uppercase flex items-center gap-1.5 shadow-lg shadow-purple-500/25">
               <Shield size={14} /> Administrator
             </span>
          )}
        </div>

        {/* Stats or Info Cards */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-brand-blue dark:text-blue-400">0</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">Orders</p>
          </div>
          <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-brand-blue dark:text-blue-400">0</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">Wishlist</p>
          </div>
          <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-brand-blue dark:text-blue-400">₹0</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">Saved</p>
          </div>
        </div>

        <div className="space-y-3">
          {user.role === 'admin' && (
            <button 
              onClick={onGoAdmin}
              className="w-full bg-gradient-to-r from-slate-800 to-slate-900 dark:from-slate-700 dark:to-slate-800 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:from-slate-700 hover:to-slate-800 transition-all duration-200 shadow-lg btn-press"
            >
              <Shield size={20} /> Access Admin Panel
            </button>
          )}
          <button 
            onClick={onLogout}
            className="w-full bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors btn-press"
          >
            <LogOut size={20} /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};
