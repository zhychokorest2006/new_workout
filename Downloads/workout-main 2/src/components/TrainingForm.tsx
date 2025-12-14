import { useState } from 'react';
import { Dumbbell, Heart, Zap } from 'lucide-react';
import type { TrainingType, Intensity } from '../lib/supabase';

interface TrainingFormProps {
  onSubmit: (data: FormData) => void;
  language: 'ua' | 'en';
}

export interface FormData {
  trainingType: TrainingType;
  durationMinutes: number;
  intensity: Intensity;
}

export default function TrainingForm({ onSubmit, language }: TrainingFormProps) {
  const [formData, setFormData] = useState<FormData>({
    trainingType: 'mixed',
    durationMinutes: 60,
    intensity: 'medium',
  });

  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    onSubmit(formData);
    setLoading(false);
  };

  const text = {
    ua: {
      title: 'Розрахувати харчування',
      trainingTypeLabel: 'Тип тренування',
      strength: 'Силове',
      cardio: 'Кардіо',
      mixed: 'Змішане',
      durationLabel: 'Тривалість тренування (хвилини)',
      intensityLabel: 'Інтенсивність',
      low: 'Низька',
      medium: 'Середня',
      high: 'Висока',
      calculate: 'Розрахувати раціон',
      calculating: 'Розрахунок...',
    },
    en: {
      title: 'Calculate Nutrition',
      trainingTypeLabel: 'Training Type',
      strength: 'Strength',
      cardio: 'Cardio',
      mixed: 'Mixed',
      durationLabel: 'Training Duration (minutes)',
      intensityLabel: 'Intensity',
      low: 'Low',
      medium: 'Medium',
      high: 'High',
      calculate: 'Calculate Diet',
      calculating: 'Calculating...',
    },
  };

  const t = text[language];

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl w-full">
      <h2 className="text-3xl font-bold text-gray-900 mb-8">{t.title}</h2>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-4">{t.trainingTypeLabel}</label>
          <div className="grid grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, trainingType: 'strength' })}
              className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all ${
                formData.trainingType === 'strength'
                  ? 'border-orange-500 bg-orange-50 text-orange-700'
                  : 'border-gray-200 hover:border-gray-300 text-gray-600'
              }`}
            >
              <Dumbbell className="w-10 h-10 mb-3" />
              <span className="font-semibold">{t.strength}</span>
            </button>

            <button
              type="button"
              onClick={() => setFormData({ ...formData, trainingType: 'cardio' })}
              className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all ${
                formData.trainingType === 'cardio'
                  ? 'border-red-500 bg-red-50 text-red-700'
                  : 'border-gray-200 hover:border-gray-300 text-gray-600'
              }`}
            >
              <Heart className="w-10 h-10 mb-3" />
              <span className="font-semibold">{t.cardio}</span>
            </button>

            <button
              type="button"
              onClick={() => setFormData({ ...formData, trainingType: 'mixed' })}
              className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all ${
                formData.trainingType === 'mixed'
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300 text-gray-600'
              }`}
            >
              <Zap className="w-10 h-10 mb-3" />
              <span className="font-semibold">{t.mixed}</span>
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="duration" className="block text-sm font-semibold text-gray-700 mb-2">
            {t.durationLabel}
          </label>
          <input
            type="number"
            id="duration"
            min="15"
            max="240"
            value={formData.durationMinutes}
            onChange={(e) => setFormData({ ...formData, durationMinutes: parseInt(e.target.value) })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
          <input
            type="range"
            min="15"
            max="240"
            step="15"
            value={formData.durationMinutes}
            onChange={(e) => setFormData({ ...formData, durationMinutes: parseInt(e.target.value) })}
            className="w-full mt-2"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">{t.intensityLabel}</label>
          <div className="flex gap-4">
            {(['low', 'medium', 'high'] as Intensity[]).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setFormData({ ...formData, intensity: level })}
                className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                  formData.intensity === level
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {t[level]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full mt-8 bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-4 px-6 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
      >
        {loading ? t.calculating : t.calculate}
      </button>
    </form>
  );
}