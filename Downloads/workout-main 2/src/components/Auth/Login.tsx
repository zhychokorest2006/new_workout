import { useState } from 'react';
import { Mail, Lock, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface LoginProps {
  onSuccess: () => void;
  onSwitchToRegister: () => void;
  language: 'ua' | 'en';
}

export default function Login({ onSuccess, onSwitchToRegister, language }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const text = {
    ua: {
      title: 'Увійти до акаунту',
      subtitle: 'Введіть ваші облікові дані',
      emailLabel: 'Email',
      emailPlaceholder: 'your@email.com',
      passwordLabel: 'Пароль',
      passwordPlaceholder: 'Ваш пароль',
      login: 'Увійти',
      logging: 'Вхід...',
      noAccount: 'Немаєте акаунту?',
      register: 'Зареєструватися',
      errorRequired: 'Email та пароль обов\'язкові',
      errorEmail: 'Невірний формат email',
      errorCredentials: 'Невірний email або пароль',
      errorGeneral: 'Помилка входу. Спробуйте ще раз.',
    },
    en: {
      title: 'Login to Your Account',
      subtitle: 'Enter your credentials',
      emailLabel: 'Email',
      emailPlaceholder: 'your@email.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Your password',
      login: 'Login',
      logging: 'Logging in...',
      noAccount: "Don't have an account?",
      register: 'Sign Up',
      errorRequired: 'Email and password are required',
      errorEmail: 'Invalid email format',
      errorCredentials: 'Invalid email or password',
      errorGeneral: 'Login failed. Please try again.',
    },
  };

  const t = text[language];

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError(t.errorRequired);
      return;
    }

    if (!validateEmail(email)) {
      setError(t.errorEmail);
      return;
    }

    setLoading(true);

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        if (signInError.message.includes('Invalid login credentials')) {
          setError(t.errorCredentials);
        } else {
          setError(t.errorGeneral);
        }
        return;
      }

      onSuccess();
    } catch (err) {
      setError(t.errorGeneral);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{t.title}</h1>
        <p className="text-gray-600 mb-8">{t.subtitle}</p>

        {error && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
              {t.emailLabel}
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.emailPlaceholder}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
              {t.passwordLabel}
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.passwordPlaceholder}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-3 px-4 rounded-lg font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none mt-6"
          >
            {loading ? t.logging : t.login}
          </button>
        </form>

        <p className="text-center text-gray-600 mt-6">
          {t.noAccount}{' '}
          <button
            onClick={onSwitchToRegister}
            className="text-blue-600 font-semibold hover:underline"
          >
            {t.register}
          </button>
        </p>
      </div>
    </div>
  );
}
