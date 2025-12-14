import { useEffect, useState } from 'react';
import { Trash2, Eye, ArrowLeft, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { NutritionPlan } from '../lib/supabase';

interface HistoryViewProps {
  userId: string;
  onPlanSelect: (plan: NutritionPlan) => void;
  onBack: () => void;
  language: 'ua' | 'en';
}

export default function HistoryView({ userId, onPlanSelect, onBack, language }: HistoryViewProps) {
  const [plans, setPlans] = useState<NutritionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [planToDelete, setPlanToDelete] = useState<string | null>(null);

  const text = {
    ua: {
      title: 'Моя історія розрахунків',
      back: 'Назад',
      empty: 'У вас ще немає збережених розрахунків',
      view: 'Переглянути',
      delete: 'Видалити',
      trainingType: 'Тип тренування',
      intensity: 'Інтенсивність',
      duration: 'Тривалість',
      calories: 'Калорії',
      date: 'Дата',
      strength: 'Силове',
      cardio: 'Кардіо',
      mixed: 'Змішане',
      low: 'Низька',
      medium: 'Середня',
      high: 'Висока',
      minutes: 'хв',
      kcal: 'ккал',
      confirmDeleteTitle: 'Видалити розрахунок?',
      confirmDeleteMessage: 'Ви впевнені, що хочете видалити цей розрахунок? Цю дію не можна скасувати.',
      cancel: 'Скасувати',
      confirmDelete: 'Видалити',
      error: 'Помилка завантаження історії',
      actions: 'Дії',
    },
    en: {
      title: 'My Calculation History',
      back: 'Back',
      empty: 'You have no saved calculations yet',
      view: 'View',
      delete: 'Delete',
      trainingType: 'Training Type',
      intensity: 'Intensity',
      duration: 'Duration',
      calories: 'Calories',
      date: 'Date',
      strength: 'Strength',
      cardio: 'Cardio',
      mixed: 'Mixed',
      low: 'Low',
      medium: 'Medium',
      high: 'High',
      minutes: 'min',
      kcal: 'kcal',
      confirmDeleteTitle: 'Delete Calculation?',
      confirmDeleteMessage: 'Are you sure you want to delete this calculation? This action cannot be undone.',
      cancel: 'Cancel',
      confirmDelete: 'Delete',
      error: 'Error loading history',
      actions: 'Actions',
    },
  };

  const t = text[language];

  const trainingTypeNames = {
    ua: { strength: t.strength, cardio: t.cardio, mixed: t.mixed },
    en: { strength: t.strength, cardio: t.cardio, mixed: t.mixed },
  };

  const intensityNames = {
    ua: { low: t.low, medium: t.medium, high: t.high },
    en: { low: t.low, medium: t.medium, high: t.high },
  };

  useEffect(() => {
    loadPlans();
  }, [userId]);

  async function loadPlans() {
    try {
      const { data, error: err } = await supabase
        .from('nutrition_plans')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (err) {
        setError(t.error);
        return;
      }

      setPlans(data || []);
    } catch (err) {
      setError(t.error);
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmDelete() {
    if (!planToDelete) return;

    const { error } = await supabase.from('nutrition_plans').delete().eq('id', planToDelete);

    if (!error) {
      setPlans(plans.filter((p) => p.id !== planToDelete));
    }
    
    setPlanToDelete(null);
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'ua' ? 'uk-UA' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <>
      <div className="w-full max-w-4xl">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900">{t.title}</h2>
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              {t.back}
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            </div>
          ) : plans.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">{t.empty}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">{t.date}</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">{t.trainingType}</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">{t.duration}</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">{t.intensity}</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">{t.calories}</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">{t.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {plans.map((plan) => (
                    <tr key={plan.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-4 text-gray-700">{formatDate(plan.created_at)}</td>
                      <td className="py-4 px-4 text-gray-700">
                        {trainingTypeNames[language][plan.training_type]}
                      </td>
                      <td className="py-4 px-4 text-gray-700">
                        {plan.duration_minutes} {t.minutes}
                      </td>
                      <td className="py-4 px-4 text-gray-700">{intensityNames[language][plan.intensity]}</td>
                      <td className="py-4 px-4 text-gray-700 font-semibold">
                        {plan.calories} {t.kcal}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onPlanSelect(plan)}
                            className="flex items-center gap-2 bg-blue-100 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-200 transition-colors text-sm"
                          >
                            <Eye className="w-4 h-4" />
                            {t.view}
                          </button>
                          <button
                            onClick={() => setPlanToDelete(plan.id)}
                            className="flex items-center gap-2 bg-red-100 text-red-600 px-3 py-2 rounded-lg hover:bg-red-200 transition-colors text-sm"
                          >
                            <Trash2 className="w-4 h-4" />
                            {t.delete}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Діалог підтвердження видалення */}
      {planToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                  <Trash2 className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">{t.confirmDeleteTitle}</h3>
              </div>
              <button
                onClick={() => setPlanToDelete(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <p className="text-gray-600 mb-6 ml-15">{t.confirmDeleteMessage}</p>
            
            <div className="flex gap-3">
              <button
                onClick={() => setPlanToDelete(null)}
                className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
              >
                {t.cancel}
              </button>
              <button
                onClick={handleConfirmDelete}
                className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
              >
                {t.confirmDelete}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}