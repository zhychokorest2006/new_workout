import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

interface OnboardingFlowProps {
  userId: string;
  onComplete: () => void;
}

interface ProfileData {
  age: number | null;
  gender: 'male' | 'female' | null;
  weight: number | null;
  height: number | null;
  activity_level: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active' | null;
  goal: 'lose' | 'maintain' | 'gain' | null;
  allergens: string[];
}

const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ userId, onComplete }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [profileData, setProfileData] = useState<ProfileData>({
    age: null,
    gender: null,
    weight: null,
    height: null,
    activity_level: null,
    goal: null,
    allergens: []
  });

  const updateField = <K extends keyof ProfileData>(field: K, value: ProfileData[K]) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    // Валідація перед переходом до наступного кроку
    if (step === 1 && (!profileData.age || !profileData.gender || !profileData.weight || !profileData.height)) {
      setError('Будь ласка, заповніть всі поля');
      return;
    }
    if (step === 2 && !profileData.goal) {
      setError('Будь ласка, виберіть вашу мету');
      return;
    }
    if (step === 3 && !profileData.activity_level) {
      setError('Будь ласка, виберіть рівень активності');
      return;
    }
    
    setError(null);
    if (step < 4) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
      setError(null);
    }
  };

  const toggleAllergen = (allergen: string) => {
    setProfileData(prev => ({
      ...prev,
      allergens: prev.allergens.includes(allergen)
        ? prev.allergens.filter(a => a !== allergen)
        : [...prev.allergens, allergen]
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      // Оновлюємо профіль користувача
      const { error: profileError } = await supabase
        .from('user_profiles')
        .update({
          age: profileData.age,
          gender: profileData.gender,
          weight: profileData.weight,
          height: profileData.height,
          activity_level: profileData.activity_level,
          goal: profileData.goal,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId);

      if (profileError) throw profileError;

      // Зберігаємо алергени через таблицю user_allergens
      if (profileData.allergens.length > 0) {
        // Спочатку знаходимо ID алергенів з довідника
        for (const allergenName of profileData.allergens) {
          const { data: allergenData } = await supabase
            .from('allergens')
            .select('id')
            .or(`name_ua.eq.${allergenName},name_en.eq.${allergenName}`)
            .single();

          if (allergenData) {
            // Зберігаємо зв'язок користувача з алергеном
            await supabase
              .from('user_allergens')
              .insert({
                user_id: userId,
                allergen_id: allergenData.id
              });
          }
        }
      }

      onComplete();
    } catch (err: any) {
      setError(err.message || 'Помилка при збереженні даних');
    } finally {
      setLoading(false);
    }
  };

  const commonAllergens = [
    'Глютен',
    'Молоко та молочні продукти',
    'Яйця',
    'Горіхи',
    'Арахіс',
    'Соя',
    'Риба',
    'Морепродукти',
    'Кунжут'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full p-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            {[1, 2, 3, 4].map(i => (
              <div
                key={i}
                className={`w-1/4 h-2 rounded-full mx-1 transition-all ${
                  i <= step ? 'bg-indigo-600' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-gray-600 text-center">
            Крок {step} з 4
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* Step 1: Basic Info */}
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Розкажіть про себе
            </h2>
            <p className="text-gray-600 mb-6">
              Ці дані допоможуть точно розрахувати вашу денну норму калорій
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Вік (років)
                </label>
                <input
                  type="number"
                  min="10"
                  max="120"
                  value={profileData.age || ''}
                  onChange={(e) => updateField('age', parseInt(e.target.value) || null)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="25"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Стать
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => updateField('gender', 'male')}
                    className={`px-4 py-3 rounded-lg border-2 transition-all ${
                      profileData.gender === 'male'
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    Чоловік
                  </button>
                  <button
                    type="button"
                    onClick={() => updateField('gender', 'female')}
                    className={`px-4 py-3 rounded-lg border-2 transition-all ${
                      profileData.gender === 'female'
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    Жінка
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Вага (кг)
                </label>
                <input
                  type="number"
                  min="30"
                  max="300"
                  step="0.1"
                  value={profileData.weight || ''}
                  onChange={(e) => updateField('weight', parseFloat(e.target.value) || null)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="70"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ріст (см)
                </label>
                <input
                  type="number"
                  min="100"
                  max="250"
                  value={profileData.height || ''}
                  onChange={(e) => updateField('height', parseInt(e.target.value) || null)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="175"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Goal */}
        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Яка ваша мета?
            </h2>
            <p className="text-gray-600 mb-6">
              Виберіть, чого ви хочете досягти
            </p>

            <div className="space-y-3">
              {[
                { value: 'lose', label: 'Схуднення', desc: 'Знизити вагу', icon: '📉' },
                { value: 'maintain', label: 'Підтримка ваги', desc: 'Залишатись у формі', icon: '⚖️' },
                { value: 'gain', label: 'Набір маси', desc: 'Збільшити м\'язову масу', icon: '📈' }
              ].map(goal => (
                <button
                  key={goal.value}
                  type="button"
                  onClick={() => updateField('goal', goal.value as any)}
                  className={`w-full px-6 py-4 rounded-xl border-2 transition-all text-left ${
                    profileData.goal === goal.value
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center">
                    <span className="text-3xl mr-4">{goal.icon}</span>
                    <div>
                      <div className={`font-semibold text-lg ${
                        profileData.goal === goal.value ? 'text-indigo-700' : 'text-gray-800'
                      }`}>
                        {goal.label}
                      </div>
                      <div className="text-sm text-gray-600">{goal.desc}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Activity Level */}
        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Рівень активності
            </h2>
            <p className="text-gray-600 mb-6">
              Оберіть ваш типовий рівень фізичної активності
            </p>

            <div className="space-y-3">
              {[
                { value: 'sedentary', label: 'Сидячий спосіб життя', desc: 'Мінімальна або відсутня активність' },
                { value: 'light', label: 'Легка активність', desc: '1-3 тренування на тиждень' },
                { value: 'moderate', label: 'Помірна активність', desc: '3-5 тренувань на тиждень' },
                { value: 'active', label: 'Активний', desc: '6-7 тренувань на тиждень' },
                { value: 'very_active', label: 'Дуже активний', desc: 'Щоденні інтенсивні тренування' }
              ].map(level => (
                <button
                  key={level.value}
                  type="button"
                  onClick={() => updateField('activity_level', level.value as any)}
                  className={`w-full px-6 py-4 rounded-xl border-2 transition-all text-left ${
                    profileData.activity_level === level.value
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                  }`}
                >
                  <div className={`font-semibold ${
                    profileData.activity_level === level.value ? 'text-indigo-700' : 'text-gray-800'
                  }`}>
                    {level.label}
                  </div>
                  <div className="text-sm text-gray-600">{level.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Allergens */}
        {step === 4 && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Алергени
            </h2>
            <p className="text-gray-600 mb-6">
              Оберіть продукти, на які у вас алергія або непереносимість (необов'язково)
            </p>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {commonAllergens.map(allergen => (
                <button
                  key={allergen}
                  type="button"
                  onClick={() => toggleAllergen(allergen)}
                  className={`px-4 py-3 rounded-lg border-2 transition-all ${
                    profileData.allergens.includes(allergen)
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  {allergen}
                </button>
              ))}
            </div>

            <p className="text-sm text-gray-500 text-center">
              Ви зможете змінити ці налаштування в профілі
            </p>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8 pt-6 border-t">
          {step > 1 && (
            <button
              onClick={handleBack}
              disabled={loading}
              className="px-6 py-3 text-gray-700 font-semibold rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
            >
              Назад
            </button>
          )}
          
          <button
            onClick={handleNext}
            disabled={loading}
            className={`px-8 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 ${
              step === 1 ? 'ml-auto' : ''
            }`}
          >
            {loading ? 'Збереження...' : step === 4 ? 'Завершити' : 'Далі'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingFlow;