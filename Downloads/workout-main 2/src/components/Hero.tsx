import { Activity, Target, TrendingUp } from 'lucide-react';

interface HeroProps {
  onGetStarted: () => void;
  language: 'ua' | 'en';
}

export default function Hero({ onGetStarted, language }: HeroProps) {
  const text = {
    ua: {
      title: 'Оптимізуй своє харчування',
      subtitle: 'під кожне тренування',
      description:
        'Отримай персональний раціон спортивного харчування на основі типу тренування, інтенсивності та індивідуальних потреб',
      cta: 'Почати розрахунок',
      feature1Title: 'Точний розрахунок',
      feature1Desc: 'Калорії та макронутрієнти для ваших цілей',
      feature2Title: 'Індивідуальний підхід',
      feature2Desc: 'Враховуємо алергени та обмеження',
      feature3Title: 'Професійний план',
      feature3Desc: 'Готове меню на кожен прийом їжі',
    },
    en: {
      title: 'Optimize Your Nutrition',
      subtitle: 'for Every Workout',
      description:
        'Get a personalized sports nutrition plan based on your training type, intensity, and individual needs',
      cta: 'Start Calculation',
      feature1Title: 'Precise Calculation',
      feature1Desc: 'Calories and macros for your goals',
      feature2Title: 'Individual Approach',
      feature2Desc: 'We account for allergens and restrictions',
      feature3Title: 'Professional Plan',
      feature3Desc: 'Ready-made menu for each meal',
    },
  };

  const t = text[language];

  return (
    <div className="text-center mb-16">
      <div className="mb-12">
        <h1 className="text-5xl md:text-7xl font-bold mb-4">
          <span className="bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-500 bg-clip-text text-transparent">
            {t.title}
          </span>
        </h1>
        <h2 className="text-3xl md:text-5xl font-bold text-gray-800 mb-6">{t.subtitle}</h2>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">{t.description}</p>

        <button
          onClick={onGetStarted}
          className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-4 px-10 rounded-full font-bold text-lg shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all"
        >
          {t.cta}
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto mt-16">
        <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Target className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-3">{t.feature1Title}</h3>
          <p className="text-gray-600">{t.feature1Desc}</p>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
          <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-green-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Activity className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-3">{t.feature2Title}</h3>
          <p className="text-gray-600">{t.feature2Desc}</p>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
          <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-3">{t.feature3Title}</h3>
          <p className="text-gray-600">{t.feature3Desc}</p>
        </div>
      </div>
    </div>
  );
}
