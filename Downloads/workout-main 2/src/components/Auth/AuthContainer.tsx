import { useState } from 'react';
import Login from './Login';
import Register from './Register';

type AuthView = 'login' | 'register';

interface AuthContainerProps {
  onAuthSuccess: () => void;
  language: 'ua' | 'en';
}

export default function AuthContainer({ onAuthSuccess, language }: AuthContainerProps) {
  const [view, setView] = useState<AuthView>('login');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md mx-auto">
        {view === 'login' ? (
          <Login
            onSuccess={onAuthSuccess}
            onSwitchToRegister={() => setView('register')}
            language={language}
          />
        ) : (
          <Register
            onSuccess={onAuthSuccess}
            onSwitchToLogin={() => setView('login')}
            language={language}
          />
        )}
      </div>
    </div>
  );
}