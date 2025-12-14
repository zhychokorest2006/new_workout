import { FileText, Download } from 'lucide-react';
import type { MealPlan } from '../lib/supabase';

interface NutritionResultsProps {
  calories: number;
  protein: number;
  fats: number;
  carbs: number;
  mealPlan: MealPlan;
  language: 'ua' | 'en';
  onDownloadPDF: () => void;
  onStartOver: () => void;
}

export default function NutritionResults({
  calories,
  protein,
  fats,
  carbs,
  mealPlan,
  language,
  onDownloadPDF,
  onStartOver,
}: NutritionResultsProps) {
  const text = {
    ua: {
      title: 'Ваш персональний раціон',
      dailyCalories: 'Денна калорійність',
      kcal: 'ккал',
      macros: 'Розподіл макронутрієнтів',
      protein: 'Білки',
      fats: 'Жири',
      carbs: 'Вуглеводи',
      grams: 'г',
      mealPlan: 'План харчування',
      breakfast: 'Сніданок',
      lunch: 'Обід',
      dinner: 'Вечеря',
      snacks: 'Перекуси',
      portion: 'Порція',
      downloadPDF: 'Завантажити PDF',
      startOver: 'Новий розрахунок',
    },
    en: {
      title: 'Your Personal Diet Plan',
      dailyCalories: 'Daily Calories',
      kcal: 'kcal',
      macros: 'Macronutrient Distribution',
      protein: 'Protein',
      fats: 'Fats',
      carbs: 'Carbs',
      grams: 'g',
      mealPlan: 'Meal Plan',
      breakfast: 'Breakfast',
      lunch: 'Lunch',
      dinner: 'Dinner',
      snacks: 'Snacks',
      portion: 'Portion',
      downloadPDF: 'Download PDF',
      startOver: 'New Calculation',
    },
  };

  const t = text[language];

  const mealCategories = [
    { key: 'breakfast', label: t.breakfast, color: 'orange' },
    { key: 'lunch', label: t.lunch, color: 'green' },
    { key: 'dinner', label: t.dinner, color: 'blue' },
    { key: 'snacks', label: t.snacks, color: 'purple' },
  ] as const;

  const colorClasses = {
    orange: 'bg-orange-500',
    green: 'bg-green-500',
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
  };

  return (
    <div className="w-full max-w-6xl space-y-6">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-900">{t.title}</h2>
          <FileText className="w-8 h-8 text-blue-600" />
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl p-6 text-white">
            <p className="text-sm opacity-90 mb-2">{t.dailyCalories}</p>
            <p className="text-4xl font-bold">{calories}</p>
            <p className="text-sm opacity-90 mt-1">{t.kcal}</p>
          </div>

          <div className="bg-gradient-to-br from-red-500 to-pink-500 rounded-xl p-6 text-white">
            <p className="text-sm opacity-90 mb-2">{t.protein}</p>
            <p className="text-4xl font-bold">{protein}</p>
            <p className="text-sm opacity-90 mt-1">{t.grams}</p>
          </div>

          <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl p-6 text-white">
            <p className="text-sm opacity-90 mb-2">{t.fats}</p>
            <p className="text-4xl font-bold">{fats}</p>
            <p className="text-sm opacity-90 mt-1">{t.grams}</p>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl p-6 text-white">
            <p className="text-sm opacity-90 mb-2">{t.carbs}</p>
            <p className="text-4xl font-bold">{carbs}</p>
            <p className="text-sm opacity-90 mt-1">{t.grams}</p>
          </div>
        </div>

        <div className="border-t pt-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">{t.macros}</h3>
          <div className="flex h-4 rounded-full overflow-hidden">
            <div
              style={{ width: `${(protein * 4 * 100) / calories}%` }}
              className="bg-gradient-to-r from-red-500 to-pink-500"
              title={`${t.protein}: ${protein}${t.grams}`}
            />
            <div
              style={{ width: `${(fats * 9 * 100) / calories}%` }}
              className="bg-gradient-to-r from-amber-500 to-orange-500"
              title={`${t.fats}: ${fats}${t.grams}`}
            />
            <div
              style={{ width: `${(carbs * 4 * 100) / calories}%` }}
              className="bg-gradient-to-r from-green-500 to-emerald-500"
              title={`${t.carbs}: ${carbs}${t.grams}`}
            />
          </div>
          <div className="flex justify-between mt-3 text-sm text-gray-600">
            <span>
              {t.protein}: {Math.round((protein * 4 * 100) / calories)}%
            </span>
            <span>
              {t.fats}: {Math.round((fats * 9 * 100) / calories)}%
            </span>
            <span>
              {t.carbs}: {Math.round((carbs * 4 * 100) / calories)}%
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h3 className="text-2xl font-bold text-gray-900 mb-6">{t.mealPlan}</h3>

        <div className="space-y-6">
          {mealCategories.map(({ key, label, color }) => {
            const meals = mealPlan[key];
            const totalMealCalories = meals.reduce((sum, meal) => sum + meal.calories, 0);

            return (
              <div key={key} className="border-l-4 pl-6" style={{ borderColor: `var(--color-${color})` }}>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xl font-bold text-gray-800">{label}</h4>
                  <span className="text-sm font-semibold text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                    {totalMealCalories} {t.kcal}
                  </span>
                </div>

                <div className="space-y-3">
                  {meals.map((meal, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <h5 className="font-semibold text-gray-900">
                          {language === 'ua' ? meal.name_ua : meal.name_en}
                        </h5>
                        <span className="text-sm font-medium text-gray-600">{meal.calories} {t.kcal}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm text-gray-600">
                        <div className="flex gap-4">
                          <span>
                            {t.protein}: <strong>{meal.protein}{t.grams}</strong>
                          </span>
                          <span>
                            {t.fats}: <strong>{meal.fats}{t.grams}</strong>
                          </span>
                          <span>
                            {t.carbs}: <strong>{meal.carbs}{t.grams}</strong>
                          </span>
                        </div>
                        <span className="text-gray-500">
                          {t.portion}: {meal.portion}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex gap-4">
        <button
          onClick={onDownloadPDF}
          className="flex-1 flex items-center justify-center gap-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 px-6 rounded-xl font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
        >
          <Download className="w-5 h-5" />
          {t.downloadPDF}
        </button>

        <button
          onClick={onStartOver}
          className="flex-1 bg-gray-200 text-gray-700 py-4 px-6 rounded-xl font-bold hover:bg-gray-300 transition-all"
        >
          {t.startOver}
        </button>
      </div>
    </div>
  );
}
