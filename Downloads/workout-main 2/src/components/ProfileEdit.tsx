import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface ProfileEditProps {
  userId: string;
  userName: string;
  onClose: () => void;
  onSave: (name: string) => void;
  language: 'ua' | 'en';
}

interface ProfileData {
  age: number | null;
  gender: 'male' | 'female' | null;
  weight: number | null;
  height: number | null;
  activity_level: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active' | null;
  goal: 'lose' | 'maintain' | 'gain' | null;
}

export default function ProfileEdit({ userId, userName, onClose, onSave, language }: ProfileEditProps) {
  const [name, setName] = useState(userName);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState<'basic' | 'health'>('basic');

  const [profile, setProfile] = useState<ProfileData>({
    age: null,
    gender: null,
    weight: null,
    height: null,
    activity_level: null,
    goal: null,
  });

  const [allergens, setAllergens] = useState<string[]>([]);

  const text = {
    ua: {
      title: 'Редагування профілю',
      basicTab: 'Основні дані',
      healthTab: 'Здоров\'я та фітнес',
      name: "Ім'я",
      email: 'Електронна пошта',
      age: 'Вік (років)',
      gender: 'Стать',
      male: 'Чоловік',
      female: 'Жінка',
      weight: 'Вага (кг)',
      height: 'Ріст (см)',
      goal: 'Мета',
      goalLose: 'Схуднення',
      goalMaintain: 'Підтримка',
      goalGain: 'Набір маси',
      activityLevel: 'Рівень активності',
      sedentary: 'Сидячий',
      light: 'Легка активність',
      moderate: 'Помірна активність',
      active: 'Активний',
      veryActive: 'Дуже активний',
      allergens: 'Алергени',
      save: 'Зберегти',
      cancel: 'Скасувати',
      saving: 'Збереження...',
      successMessage: 'Профіль успішно оновлено!',
      errorMessage: 'Помилка при оновленні профілю',
      validationError: 'Будь ласка, заповніть всі обов\'язкові поля',
      nameRequired: 'Ім\'я обов\'язкове',
      ageRequired: 'Вік обов\'язковий',
      genderRequired: 'Стать обов\'язкова',
      weightRequired: 'Вага обов\'язкова',
      heightRequired: 'Ріст обов\'язковий',
      goalRequired: 'Мета обов\'язкова',
      activityRequired: 'Рівень активності обов\'язковий',
    },
    en: {
      title: 'Edit Profile',
      basicTab: 'Basic Info',
      healthTab: 'Health & Fitness',
      name: 'Name',
      email: 'Email',
      age: 'Age (years)',
      gender: 'Gender',
      male: 'Male',
      female: 'Female',
      weight: 'Weight (kg)',
      height: 'Height (cm)',
      goal: 'Goal',
      goalLose: 'Weight Loss',
      goalMaintain: 'Maintain',
      goalGain: 'Gain Mass',
      activityLevel: 'Activity Level',
      sedentary: 'Sedentary',
      light: 'Light Activity',
      moderate: 'Moderate Activity',
      active: 'Active',
      veryActive: 'Very Active',
      allergens: 'Allergens',
      save: 'Save',
      cancel: 'Cancel',
      saving: 'Saving...',
      successMessage: 'Profile updated successfully!',
      errorMessage: 'Error updating profile',
      validationError: 'Please fill in all required fields',
      nameRequired: 'Name is required',
      ageRequired: 'Age is required',
      genderRequired: 'Gender is required',
      weightRequired: 'Weight is required',
      heightRequired: 'Height is required',
      goalRequired: 'Goal is required',
      activityRequired: 'Activity level is required',
    },
  };

  const t = text[language];

  const commonAllergens = [
    language === 'ua' ? 'Глютен' : 'Gluten',
    language === 'ua' ? 'Молоко та молочні продукти' : 'Milk and dairy products',
    language === 'ua' ? 'Яйця' : 'Eggs',
    language === 'ua' ? 'Горіхи' : 'Nuts',
    language === 'ua' ? 'Арахіс' : 'Peanuts',
    language === 'ua' ? 'Соя' : 'Soy',
    language === 'ua' ? 'Риба' : 'Fish',
    language === 'ua' ? 'Морепродукти' : 'Seafood',
    language === 'ua' ? 'Кунжут' : 'Sesame',
  ];

  useEffect(() => {
    loadUserData();
  }, [userId]);

  const loadUserData = async () => {
    try {
      // Завантажуємо email
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email) {
        setEmail(user.email);
      }

      // Завантажуємо профіль
      const { data: profileData } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profileData) {
        setProfile({
          age: profileData.age,
          gender: profileData.gender,
          weight: profileData.weight,
          height: profileData.height,
          activity_level: profileData.activity_level,
          goal: profileData.goal,
        });
      }

      // Завантажуємо алергени
      const { data: userAllergensData } = await supabase
        .from('user_allergens')
        .select('allergen_id, allergens(name_ua, name_en)')
        .eq('user_id', userId);

      if (userAllergensData) {
        const allergenNames = userAllergensData.map((item: any) => 
          language === 'ua' 
            ? (item.allergens?.name_ua || item.allergens?.name_en || '')
            : (item.allergens?.name_en || item.allergens?.name_ua || '')
        ).filter(Boolean);
        setAllergens(allergenNames);
      }
    } catch (err) {
      console.error('Error loading user data:', err);
    }
  };

  const updateField = <K extends keyof ProfileData>(field: K, value: ProfileData[K]) => {
    setProfile(prev => ({ ...prev, [field]: value }));
    setError(''); // Очищаємо помилку при зміні поля
  };

  const toggleAllergen = (allergen: string) => {
    setAllergens(prev =>
      prev.includes(allergen)
        ? prev.filter(a => a !== allergen)
        : [...prev, allergen]
    );
  };

  const validateFields = (): boolean => {
    // Перевіряємо обов'язкові поля
    if (!name.trim()) {
      setError(t.nameRequired);
      setActiveTab('basic');
      return false;
    }

    if (!profile.age) {
      setError(t.ageRequired);
      setActiveTab('basic');
      return false;
    }

    if (!profile.gender) {
      setError(t.genderRequired);
      setActiveTab('basic');
      return false;
    }

    if (!profile.weight) {
      setError(t.weightRequired);
      setActiveTab('basic');
      return false;
    }

    if (!profile.height) {
      setError(t.heightRequired);
      setActiveTab('basic');
      return false;
    }

    if (!profile.goal) {
      setError(t.goalRequired);
      setActiveTab('health');
      return false;
    }

    if (!profile.activity_level) {
      setError(t.activityRequired);
      setActiveTab('health');
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    // Валідація полів
    if (!validateFields()) {
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Оновлюємо профіль
      const { error: updateError } = await supabase
        .from('user_profiles')
        .update({
          name,
          age: profile.age,
          gender: profile.gender,
          weight: profile.weight,
          height: profile.height,
          activity_level: profile.activity_level,
          goal: profile.goal,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (updateError) throw updateError;

      // Видаляємо старі алергени
      await supabase
        .from('user_allergens')
        .delete()
        .eq('user_id', userId);

      // Додаємо нові алергени
      if (allergens.length > 0) {
        for (const allergenName of allergens) {
          const { data: allergenData } = await supabase
            .from('allergens')
            .select('id')
            .or(`name_ua.eq.${allergenName},name_en.eq.${allergenName}`)
            .single();

          if (allergenData) {
            await supabase
              .from('user_allergens')
              .insert({
                user_id: userId,
                allergen_id: allergenData.id,
              });
          }
        }
      }

      setSuccess(t.successMessage);
      onSave(name);
      // ВИДАЛЕНО автоматичне закриття - користувач сам закриває вікно
    } catch (err) {
      setError(t.errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-800">{t.title}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b bg-gray-50">
          <button
            onClick={() => setActiveTab('basic')}
            className={`flex-1 px-6 py-3 font-medium transition-colors ${
              activeTab === 'basic'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-white'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            {t.basicTab}
          </button>
          <button
            onClick={() => setActiveTab('health')}
            className={`flex-1 px-6 py-3 font-medium transition-colors ${
              activeTab === 'health'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-white'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            {t.healthTab}
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'basic' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.name} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError('');
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Введіть ім'я"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t.email}</label>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.age} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="120"
                    value={profile.age || ''}
                    onChange={(e) => updateField('age', parseInt(e.target.value) || null)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="25"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.gender} <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => updateField('gender', 'male')}
                      className={`px-4 py-2 rounded-lg border-2 transition-all ${
                        profile.gender === 'male'
                          ? 'border-blue-600 bg-blue-50 text-blue-700 font-semibold'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {t.male}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateField('gender', 'female')}
                      className={`px-4 py-2 rounded-lg border-2 transition-all ${
                        profile.gender === 'female'
                          ? 'border-blue-600 bg-blue-50 text-blue-700 font-semibold'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {t.female}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.weight} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="30"
                    max="300"
                    step="0.1"
                    value={profile.weight || ''}
                    onChange={(e) => updateField('weight', parseFloat(e.target.value) || null)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="70"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.height} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="100"
                    max="250"
                    value={profile.height || ''}
                    onChange={(e) => updateField('height', parseInt(e.target.value) || null)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="175"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'health' && (
            <div className="space-y-6">
              {/* Goal */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  {t.goal} <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: 'lose', label: t.goalLose, icon: '' },
                    { value: 'maintain', label: t.goalMaintain, icon: '' },
                    { value: 'gain', label: t.goalGain, icon: '' },
                  ].map((goal) => (
                    <button
                      key={goal.value}
                      type="button"
                      onClick={() => updateField('goal', goal.value as any)}
                      className={`px-3 py-2 rounded-lg border-2 transition-all text-sm ${
                        profile.goal === goal.value
                          ? 'border-blue-600 bg-blue-50 text-blue-700 font-semibold'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <span className="text-xl mr-1">{goal.icon}</span>
                      {goal.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Activity Level */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  {t.activityLevel} <span className="text-red-500">*</span>
                </label>
                <div className="space-y-2">
                  {[
                    { value: 'sedentary', label: t.sedentary },
                    { value: 'light', label: t.light },
                    { value: 'moderate', label: t.moderate },
                    { value: 'active', label: t.active },
                    { value: 'very_active', label: t.veryActive },
                  ].map((level) => (
                    <button
                      key={level.value}
                      type="button"
                      onClick={() => updateField('activity_level', level.value as any)}
                      className={`w-full px-4 py-2 rounded-lg border-2 transition-all text-left text-sm ${
                        profile.activity_level === level.value
                          ? 'border-blue-600 bg-blue-50 text-blue-700 font-semibold'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {level.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Allergens */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">{t.allergens}</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {commonAllergens.map((allergen) => (
                    <button
                      key={allergen}
                      type="button"
                      onClick={() => toggleAllergen(allergen)}
                      className={`px-3 py-2 rounded-lg border-2 transition-all text-sm ${
                        allergens.includes(allergen)
                          ? 'border-blue-600 bg-blue-50 text-blue-700 font-semibold'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {allergen}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {success && (
            <div className="mt-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
              <span className="text-xl">✓</span>
              {success}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t bg-gray-50">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            {t.cancel}
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            {loading ? t.saving : t.save}
          </button>
        </div>
      </div>
    </div>
  );
}