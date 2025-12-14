import { useState } from 'react';
import { LogOut, History, Settings, User } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface UserMenuProps {
  userName: string;
  onLogout: () => void;
  onViewHistory: () => void;
  onEditProfile: () => void;
  language: 'ua' | 'en';
}

export default function UserMenu({ userName, onLogout, onViewHistory, onEditProfile, language }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  const text = {
    ua: {
      logout: 'Вийти',
      history: 'Моя історія',
      settings: 'Налаштування',
    },
    en: {
      logout: 'Logout',
      history: 'My History',
      settings: 'Settings',
    },
  };

  const t = text[language];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsOpen(false);
    onLogout();
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-4 py-2 rounded-full shadow-md hover:shadow-lg transition-all"
      >
        <User className="w-5 h-5" />
        <span className="font-semibold hidden sm:inline">{userName}</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl z-50 overflow-hidden">
          <button
            onClick={() => {
              onViewHistory();
              setIsOpen(false);
            }}
            className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-blue-50 transition-colors"
          >
            <History className="w-5 h-5" />
            <span>{t.history}</span>
          </button>

          <button
            onClick={() => {
              onEditProfile();
              setIsOpen(false);
            }}
            className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-blue-50 transition-colors"
          >
            <Settings className="w-5 h-5" />
            <span>{t.settings}</span>
          </button>

          <div className="border-t" />

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>{t.logout}</span>
          </button>
        </div>
      )}
    </div>
  );
}
