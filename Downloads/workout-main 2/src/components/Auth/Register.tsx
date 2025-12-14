import { useState } from 'react';
import { Mail, Lock, User, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface RegisterProps {
  onSuccess: () => void;
  onSwitchToLogin: () => void;
  language: 'ua' | 'en';
}

export default function Register({ onSuccess, onSwitchToLogin, language }: RegisterProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);

  const text = {
    ua: {
      title: 'Створити акаунт',
      subtitle: 'Зареєструйтеся, щоб почати розраховувати свій раціон',
      nameLabel: "Ім'я",
      namePlaceholder: "Введіть ваше ім'я",
      emailLabel: 'Email',
      emailPlaceholder: 'your@email.com',
      passwordLabel: 'Пароль',
      passwordPlaceholder: 'Мінімум 6 символів',
      passwordWeak: 'Слабкий',
      passwordMedium: 'Середній',
      passwordStrong: 'Надійний',
      register: 'Зареєструватися',
      registering: 'Реєстрація...',
      hasAccount: 'Вже маєте акаунт?',
      login: 'Увійти',
      errorRequired: 'Всі поля обов\'язкові',
      errorPassword: 'Пароль повинен містити мінімум 6 символів',
      errorEmail: 'Невірний формат email',
      errorExists: 'Користувач з цим email вже існує',
      errorGeneral: 'Помилка реєстрації. Спробуйте ще раз.',
    },
    en: {
      title: 'Create Account',
      subtitle: 'Sign up to start calculating your nutrition plan',
      nameLabel: 'Name',
      namePlaceholder: 'Enter your name',
      emailLabel: 'Email',
      emailPlaceholder: 'your@email.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Minimum 6 characters',
      passwordWeak: 'Weak',
      passwordMedium: 'Medium',
      passwordStrong: 'Strong',
      register: 'Sign Up',
      registering: 'Signing up...',
      hasAccount: 'Already have an account?',
      login: 'Login',
      errorRequired: 'All fields are required',
      errorPassword: 'Password must be at least 6 characters',
      errorEmail: 'Invalid email format',
      errorExists: 'User with this email already exists',
      errorGeneral: 'Registration failed. Please try again.',
    },
  };

  const t = text[language];

  const calculatePasswordStrength = (pwd: string) => {
    let strength = 0;
    if (pwd.length >= 6) strength++;
    if (pwd.length >= 10) strength++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strength++;
    if (/\d/.test(pwd)) strength++;
    if (/[^a-zA-Z\d]/.test(pwd)) strength++;
    setPasswordStrength(strength);
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const pwd = e.target.value;
    setPassword(pwd);
    calculatePasswordStrength(pwd);
  };

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError(t.errorRequired);
      return;
    }

    if (!validateEmail(email)) {
      setError(t.errorEmail);
      return;
    }

    if (password.length < 6) {
      setError(t.errorPassword);
      return;
    }

    setLoading(true);

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
          },
        },
      });

      if (signUpError) {
        if (signUpError.message.includes('already registered')) {
          setError(t.errorExists);
        } else {
          setError(t.errorGeneral);
        }
        return;
      }

      if (data.user) {
        await supabase.from('user_profiles').insert({
          id: data.user.id,
          email,
          name,
        });

        onSuccess();
      }
    } catch (err) {
      setError(t.errorGeneral);
    } finally {
      setLoading(false);
    }
  };

  const strengthPercentage = (passwordStrength / 5) * 100;
  const strengthColor =
    passwordStrength < 2 ? 'bg-red-500' : passwordStrength < 4 ? 'bg-yellow-500' : 'bg-green-500';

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
            <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
              {t.nameLabel}
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.namePlaceholder}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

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
                onChange={handlePasswordChange}
                placeholder={t.passwordPlaceholder}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>

            {password && (
              <div className="mt-3">
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${strengthColor}`}
                      style={{ width: `${strengthPercentage}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-gray-600">
                    {passwordStrength < 2 ? t.passwordWeak : passwordStrength < 4 ? t.passwordMedium : t.passwordStrong}
                  </span>
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-3 px-4 rounded-lg font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none mt-6"
          >
            {loading ? t.registering : t.register}
          </button>
        </form>

        <p className="text-center text-gray-600 mt-6">
          {t.hasAccount}{' '}
          <button
            onClick={onSwitchToLogin}
            className="text-blue-600 font-semibold hover:underline"
          >
            {t.login}
          </button>
        </p>
      </div>
    </div>
  );
}
