import { useState, useEffect } from 'react';
import { Globe } from 'lucide-react';
import { supabase } from './lib/supabase';
import type { Session, User } from '@supabase/supabase-js';
import type { MealPlan, NutritionPlan } from './lib/supabase';
import AuthContainer from './components/Auth/AuthContainer';
import AuthWrapper from './components/AuthWrapper';
import Hero from './components/Hero';
import TrainingForm, { FormData } from './components/TrainingForm';
import NutritionResults from './components/NutritionResults';
import UserMenu from './components/UserMenu';
import HistoryView from './components/HistoryView';
import ProfileEdit from './components/ProfileEdit';
import { calculateNutrition } from './lib/nutritionCalculator';
import { generatePDF } from './lib/pdfExport';

type AppView = 'hero' | 'form' | 'results' | 'history';

interface CalculationResults {
  calories: number;
  protein: number;
  fats: number;
  carbs: number;
  mealPlan: MealPlan;
}

function App() {
  const [view, setView] = useState<AppView>('hero');
  const [language, setLanguage] = useState<'ua' | 'en'>('ua');
  const [results, setResults] = useState<CalculationResults | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [userName, setUserName] = useState('');
  const [userAllergens, setUserAllergens] = useState<string[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showProfileEdit, setShowProfileEdit] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user || null);
      if (session?.user) {
        loadUserName(session.user.id);
        loadUserAllergens(session.user.id);
        loadUserProfile(session.user.id);
        setView('form'); // Одразу показуємо форму для залогінених користувачів
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user || null);
      if (session?.user) {
        loadUserName(session.user.id);
        loadUserAllergens(session.user.id);
        loadUserProfile(session.user.id);
        setView('form'); // Переходимо на форму після логіну
      } else {
        setUserName('');
        setUserAllergens([]);
        setUserProfile(null);
        setView('hero'); // Повертаємось на hero після logout
      }
    });

    return () => subscription?.unsubscribe();
  }, []);

  async function loadUserName(userId: string) {
    const { data } = await supabase.from('user_profiles').select('name').eq('id', userId).single();

    if (data?.name) {
      setUserName(data.name);
    }
  }

  async function loadUserAllergens(userId: string) {
    // Завантажуємо алергени користувача з бази даних
    const { data: userAllergensData } = await supabase
      .from('user_allergens')
      .select('allergen_id')
      .eq('user_id', userId);

    if (userAllergensData && userAllergensData.length > 0) {
      // Отримуємо ID алергенів
      const allergenIds = userAllergensData.map(ua => ua.allergen_id);
      
      // Завантажуємо назви алергенів
      const { data: allergensData } = await supabase
        .from('allergens')
        .select('name_ua, name_en')
        .in('id', allergenIds);

      if (allergensData) {
        // Зберігаємо ОБІ назви алергенів (українська та англійська)
        const allergenNames = allergensData.flatMap(a => [a.name_ua, a.name_en]);
        console.log('Завантажені алергени:', allergenNames); // Для дебагу
        setUserAllergens(allergenNames);
      }
    }
  }

  async function loadUserProfile(userId: string) {
    const { data } = await supabase
      .from('user_profiles')
      .select('age, gender, weight, height, activity_level, goal')
      .eq('id', userId)
      .single();

    if (data) {
      setUserProfile(data);
    }
  }

  const handleFormSubmit = async (formData: FormData) => {
    if (!user || !userProfile) return;

    console.log('Алергени при розрахунку:', userAllergens); // Для дебагу

    // Використовуємо алергени з профілю користувача та дані профілю
    const calculation = calculateNutrition({
      trainingType: formData.trainingType,
      durationMinutes: formData.durationMinutes,
      intensity: formData.intensity,
      allergens: userAllergens, // Автоматично передаємо алергени з профілю
      userProfile: userProfile, // Передаємо дані профілю для точних розрахунків
    });

    setResults({
      calories: calculation.calories,
      protein: calculation.protein_g,
      fats: calculation.fats_g,
      carbs: calculation.carbs_g,
      mealPlan: calculation.meal_plan,
    });

    await supabase.from('nutrition_plans').insert({
      user_id: user.id,
      training_type: formData.trainingType,
      duration_minutes: formData.durationMinutes,
      intensity: formData.intensity,
      allergens: userAllergens, // Зберігаємо алергени з профілю
      calories: calculation.calories,
      protein_g: calculation.protein_g,
      fats_g: calculation.fats_g,
      carbs_g: calculation.carbs_g,
      meal_plan: calculation.meal_plan,
    });

    setView('results');
  };

  const handleDownloadPDF = () => {
    if (results) {
      generatePDF({
        calories: results.calories,
        protein: results.protein,
        fats: results.fats,
        carbs: results.carbs,
        mealPlan: results.mealPlan,
        language,
      });
    }
  };

  const handleStartOver = () => {
    setResults(null);
    setView('form');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setUserName('');
    setUserAllergens([]);
    setResults(null);
    setView('hero');
  };

  const handleViewHistory = () => {
    setView('history');
  };

  const handlePlanSelect = (plan: NutritionPlan) => {
    setResults({
      calories: plan.calories,
      protein: plan.protein_g,
      fats: plan.fats_g,
      carbs: plan.carbs_g,
      mealPlan: plan.meal_plan,
    });
    setView('results');
  };

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'ua' ? 'en' : 'ua'));
  };

  // Оновлюємо алергени при зміні профілю
  const handleProfileSave = (newName: string) => {
    setUserName(newName);
    if (user) {
      loadUserAllergens(user.id); // Перезавантажуємо алергени після збереження профілю
      loadUserProfile(user.id); // Перезавантажуємо дані профілю
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!session) {
    return <AuthContainer onAuthSuccess={() => setView('form')} language={language} />;
  }

  return (
    <AuthWrapper userId={user!.id}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50">
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-between items-center mb-8">
            <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => setView('form')}>
              Nutrition Calculator
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={toggleLanguage}
                className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-md hover:shadow-lg transition-all"
              >
                <Globe className="w-5 h-5 text-gray-600" />
                <span className="font-semibold text-gray-700">{language === 'ua' ? 'UA' : 'EN'}</span>
              </button>
              {userName && <UserMenu userName={userName} onLogout={handleLogout} onViewHistory={handleViewHistory} onEditProfile={() => setShowProfileEdit(true)} language={language} />}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center min-h-[calc(100vh-120px)]">
            {view === 'form' && <TrainingForm onSubmit={handleFormSubmit} language={language} />}

            {view === 'results' && results && (
              <NutritionResults
                calories={results.calories}
                protein={results.protein}
                fats={results.fats}
                carbs={results.carbs}
                mealPlan={results.mealPlan}
                language={language}
                onDownloadPDF={handleDownloadPDF}
                onStartOver={handleStartOver}
              />
            )}

            {view === 'history' && user && (
              <HistoryView userId={user.id} onPlanSelect={handlePlanSelect} onBack={() => setView('form')} language={language} />
            )}
          </div>

          {showProfileEdit && user && (
            <ProfileEdit
              userId={user.id}
              userName={userName}
              onClose={() => setShowProfileEdit(false)}
              onSave={handleProfileSave}
              language={language}
            />
          )}
        </div>
      </div>
    </AuthWrapper>
  );
}

export default App;