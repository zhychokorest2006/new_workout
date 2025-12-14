import type { TrainingType, Intensity, MealPlan, Meal } from './supabase';

interface UserProfile {
  age: number;
  gender: 'male' | 'female';
  weight: number;
  height: number;
  activity_level: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  goal: 'lose' | 'maintain' | 'gain';
}

interface CalculationParams {
  trainingType: TrainingType;
  durationMinutes: number;
  intensity: Intensity;
  allergens?: string[];
  userProfile: UserProfile;
}

interface NutritionResults {
  calories: number;
  protein_g: number;
  fats_g: number;
  carbs_g: number;
}

const TRAINING_MULTIPLIERS: Record<TrainingType, number> = {
  strength: 1.3,
  cardio: 1.4,
  mixed: 1.35,
};

const INTENSITY_MULTIPLIERS: Record<Intensity, number> = {
  low: 1.1,
  medium: 1.2,
  high: 1.3,
};

const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const GOAL_MULTIPLIERS = {
  lose: 0.85,    // -15% калорій для схуднення
  maintain: 1.0,  // базовий рівень для підтримки
  gain: 1.15,     // +15% калорій для набору маси
};

const MACRO_RATIOS: Record<TrainingType, { protein: number; fats: number; carbs: number }> = {
  strength: { protein: 0.30, fats: 0.25, carbs: 0.45 },
  cardio: { protein: 0.20, fats: 0.25, carbs: 0.55 },
  mixed: { protein: 0.25, fats: 0.25, carbs: 0.50 },
};

// Формула Харріса-Бенедикта для розрахунку BMR
function calculateBMR(profile: UserProfile): number {
  const { age, gender, weight, height } = profile;
  
  if (gender === 'male') {
    return 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
  } else {
    return 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
  }
}

export function calculateNutrition(params: CalculationParams): NutritionResults & { meal_plan: MealPlan } {
  const { trainingType, durationMinutes, intensity, allergens = [], userProfile } = params;

  // Розраховуємо базовий метаболізм
  const bmr = calculateBMR(userProfile);
  
  // Враховуємо рівень активності
  const tdee = bmr * ACTIVITY_MULTIPLIERS[userProfile.activity_level];
  
  // Враховуємо мету (схуднення/підтримка/набір)
  const goalCalories = tdee * GOAL_MULTIPLIERS[userProfile.goal];
  
  // Додаємо калорії від тренування
  const durationMultiplier = 1 + (durationMinutes / 60) * 0.15;
  const totalCalories = Math.round(
    goalCalories * TRAINING_MULTIPLIERS[trainingType] * INTENSITY_MULTIPLIERS[intensity] * durationMultiplier
  );

  const macros = MACRO_RATIOS[trainingType];

  const proteinCalories = totalCalories * macros.protein;
  const fatsCalories = totalCalories * macros.fats;
  const carbsCalories = totalCalories * macros.carbs;

  const proteinGrams = Math.round(proteinCalories / 4);
  const fatsGrams = Math.round(fatsCalories / 9);
  const carbsGrams = Math.round(carbsCalories / 4);

  const mealPlan = generateMealPlan(trainingType, totalCalories, proteinGrams, fatsGrams, carbsGrams, allergens);

  return {
    calories: totalCalories,
    protein_g: proteinGrams,
    fats_g: fatsGrams,
    carbs_g: carbsGrams,
    meal_plan: mealPlan,
  };
}

function generateMealPlan(
  trainingType: TrainingType,
  totalCalories: number,
  totalProtein: number,
  totalFats: number,
  totalCarbs: number,
  allergens: string[]
): MealPlan {
  const excludeDairy = allergens.some(a => a.includes('молок') || a.toLowerCase().includes('milk') || a.toLowerCase().includes('lactose') || a.includes('лактоз'));
  const excludeEggs = allergens.some(a => a.includes('яйця') || a.toLowerCase().includes('egg'));
  const excludeGluten = allergens.some(a => a.includes('глютен') || a.toLowerCase().includes('gluten'));
  const excludeNuts = allergens.some(a => a.includes('горіх') || a.toLowerCase().includes('nut') || a.includes('арахіс') || a.toLowerCase().includes('peanut'));
  const excludeSoy = allergens.some(a => a.includes('соя') || a.toLowerCase().includes('soy'));
  const excludeSeafood = allergens.some(a => a.includes('морепродукт') || a.toLowerCase().includes('seafood') || a.includes('риба') || a.toLowerCase().includes('fish'));

  const breakfastCalories = Math.round(totalCalories * 0.30);
  const lunchCalories = Math.round(totalCalories * 0.35);
  const dinnerCalories = Math.round(totalCalories * 0.25);
  const snacksCalories = totalCalories - breakfastCalories - lunchCalories - dinnerCalories;

  const breakfast: Meal[] = [];
  const lunch: Meal[] = [];
  const dinner: Meal[] = [];
  const snacks: Meal[] = [];

  if (trainingType === 'strength') {
    if (!excludeEggs) {
      breakfast.push({
        name_ua: 'Омлет з 3 яєць з овочами',
        name_en: 'Omelet with 3 eggs and vegetables',
        calories: 280,
        protein: 21,
        fats: 18,
        carbs: 8,
        portion: '250г',
      });
    } else {
      breakfast.push({
        name_ua: 'Тофу скрембл з овочами',
        name_en: 'Tofu scramble with vegetables',
        calories: 250,
        protein: 18,
        fats: 15,
        carbs: 12,
        portion: '250г',
      });
    }

    if (!excludeGluten) {
      breakfast.push({
        name_ua: 'Вівсяна каша з бананом',
        name_en: 'Oatmeal with banana',
        calories: 320,
        protein: 12,
        fats: 8,
        carbs: 52,
        portion: '200г',
      });
    } else {
      breakfast.push({
        name_ua: 'Гречана каша з ягодами',
        name_en: 'Buckwheat porridge with berries',
        calories: 300,
        protein: 10,
        fats: 6,
        carbs: 55,
        portion: '200г',
      });
    }

    lunch.push({
      name_ua: 'Куряча грудка на грилі',
      name_en: 'Grilled chicken breast',
      calories: 280,
      protein: 48,
      fats: 8,
      carbs: 0,
      portion: '200г',
    });

    if (!excludeGluten) {
      lunch.push({
        name_ua: 'Бурий рис',
        name_en: 'Brown rice',
        calories: 220,
        protein: 5,
        fats: 2,
        carbs: 46,
        portion: '150г',
      });
    } else {
      lunch.push({
        name_ua: 'Киноа',
        name_en: 'Quinoa',
        calories: 210,
        protein: 8,
        fats: 4,
        carbs: 39,
        portion: '150г',
      });
    }

    lunch.push({
      name_ua: 'Овочевий салат з оливковою олією',
      name_en: 'Vegetable salad with olive oil',
      calories: 180,
      protein: 3,
      fats: 14,
      carbs: 12,
      portion: '200г',
    });

    if (!excludeSeafood) {
      dinner.push({
        name_ua: 'Запечений лосось',
        name_en: 'Baked salmon',
        calories: 340,
        protein: 40,
        fats: 20,
        carbs: 0,
        portion: '180г',
      });
    } else {
      dinner.push({
        name_ua: 'Яловичий стейк',
        name_en: 'Beef steak',
        calories: 350,
        protein: 42,
        fats: 20,
        carbs: 0,
        portion: '180г',
      });
    }

    dinner.push({
      name_ua: 'Батат запечений',
      name_en: 'Baked sweet potato',
      calories: 180,
      protein: 3,
      fats: 0,
      carbs: 41,
      portion: '150г',
    });

    dinner.push({
      name_ua: 'Броколі на парі',
      name_en: 'Steamed broccoli',
      calories: 55,
      protein: 4,
      fats: 1,
      carbs: 11,
      portion: '150г',
    });

    if (!excludeDairy) {
      snacks.push({
        name_ua: 'Грецький йогурт з протеїном',
        name_en: 'Greek yogurt with protein',
        calories: 180,
        protein: 20,
        fats: 5,
        carbs: 15,
        portion: '200г',
      });
    } else {
      snacks.push({
        name_ua: 'Протеїновий коктейль на рослинній основі',
        name_en: 'Plant-based protein shake',
        calories: 200,
        protein: 25,
        fats: 6,
        carbs: 15,
        portion: '250мл',
      });
    }

    if (!excludeNuts) {
      snacks.push({
        name_ua: 'Мигдаль',
        name_en: 'Almonds',
        calories: 160,
        protein: 6,
        fats: 14,
        carbs: 6,
        portion: '30г',
      });
    } else {
      snacks.push({
        name_ua: 'Насіння гарбуза',
        name_en: 'Pumpkin seeds',
        calories: 150,
        protein: 7,
        fats: 13,
        carbs: 5,
        portion: '30г',
      });
    }
  } else if (trainingType === 'cardio') {
    if (!excludeGluten) {
      breakfast.push({
        name_ua: 'Цільнозерновий хліб з авокадо',
        name_en: 'Whole grain bread with avocado',
        calories: 320,
        protein: 10,
        fats: 18,
        carbs: 35,
        portion: '150г',
      });
    } else {
      breakfast.push({
        name_ua: 'Гречані млинці з авокадо',
        name_en: 'Buckwheat pancakes with avocado',
        calories: 300,
        protein: 9,
        fats: 16,
        carbs: 35,
        portion: '150г',
      });
    }

    breakfast.push({
      name_ua: 'Банан та ягоди',
      name_en: 'Banana and berries',
      calories: 180,
      protein: 2,
      fats: 1,
      carbs: 44,
      portion: '200г',
    });

    if (!excludeGluten) {
      lunch.push({
        name_ua: 'Паста з індичкою та овочами',
        name_en: 'Pasta with turkey and vegetables',
        calories: 520,
        protein: 35,
        fats: 12,
        carbs: 68,
        portion: '350г',
      });
    } else {
      lunch.push({
        name_ua: 'Рисова локшина з індичкою',
        name_en: 'Rice noodles with turkey',
        calories: 500,
        protein: 33,
        fats: 11,
        carbs: 70,
        portion: '350г',
      });
    }

    lunch.push({
      name_ua: 'Овочевий салат',
      name_en: 'Vegetable salad',
      calories: 120,
      protein: 3,
      fats: 8,
      carbs: 10,
      portion: '150г',
    });

    dinner.push({
      name_ua: 'Куряче філе запечене',
      name_en: 'Baked chicken fillet',
      calories: 260,
      protein: 42,
      fats: 9,
      carbs: 0,
      portion: '180г',
    });

    dinner.push({
      name_ua: 'Кускус з овочами',
      name_en: 'Couscous with vegetables',
      calories: 280,
      protein: 8,
      fats: 6,
      carbs: 50,
      portion: '200г',
    });

    snacks.push({
      name_ua: 'Енергетичний батончик',
      name_en: 'Energy bar',
      calories: 220,
      protein: 8,
      fats: 8,
      carbs: 32,
      portion: '50г',
    });

    if (!excludeNuts) {
      snacks.push({
        name_ua: 'Яблуко з арахісовою пастою',
        name_en: 'Apple with peanut butter',
        calories: 200,
        protein: 5,
        fats: 10,
        carbs: 26,
        portion: '150г',
      });
    } else {
      snacks.push({
        name_ua: 'Яблуко з соняшниковою пастою',
        name_en: 'Apple with sunflower butter',
        calories: 190,
        protein: 4,
        fats: 9,
        carbs: 27,
        portion: '150г',
      });
    }
  } else {
    if (!excludeEggs && !excludeDairy) {
      breakfast.push({
        name_ua: 'Омлет з сиром і шпинатом',
        name_en: 'Omelet with cheese and spinach',
        calories: 310,
        protein: 24,
        fats: 20,
        carbs: 6,
        portion: '250г',
      });
    } else if (!excludeEggs) {
      breakfast.push({
        name_ua: 'Омлет зі шпинатом',
        name_en: 'Omelet with spinach',
        calories: 250,
        protein: 20,
        fats: 16,
        carbs: 6,
        portion: '250г',
      });
    } else {
      breakfast.push({
        name_ua: 'Тофу з овочами',
        name_en: 'Tofu with vegetables',
        calories: 240,
        protein: 18,
        fats: 14,
        carbs: 10,
        portion: '250г',
      });
    }

    if (!excludeGluten) {
      breakfast.push({
        name_ua: 'Цільнозерновий тост з медом',
        name_en: 'Whole grain toast with honey',
        calories: 200,
        protein: 6,
        fats: 3,
        carbs: 38,
        portion: '80г',
      });
    } else {
      breakfast.push({
        name_ua: 'Рисові хлібці з медом',
        name_en: 'Rice cakes with honey',
        calories: 180,
        protein: 4,
        fats: 2,
        carbs: 38,
        portion: '60г',
      });
    }

    lunch.push({
      name_ua: 'Індича грудка з соусом',
      name_en: 'Turkey breast with sauce',
      calories: 300,
      protein: 45,
      fats: 11,
      carbs: 5,
      portion: '200г',
    });

    lunch.push({
      name_ua: 'Бульгур з овочами',
      name_en: 'Bulgur with vegetables',
      calories: 260,
      protein: 7,
      fats: 5,
      carbs: 48,
      portion: '200г',
    });

    lunch.push({
      name_ua: 'Салат з рукколою',
      name_en: 'Arugula salad',
      calories: 140,
      protein: 4,
      fats: 10,
      carbs: 10,
      portion: '150г',
    });

    if (!excludeSeafood) {
      dinner.push({
        name_ua: 'Тунець на грилі',
        name_en: 'Grilled tuna',
        calories: 300,
        protein: 42,
        fats: 14,
        carbs: 0,
        portion: '180г',
      });
    } else {
      dinner.push({
        name_ua: 'Свинина нежирна',
        name_en: 'Lean pork',
        calories: 310,
        protein: 40,
        fats: 16,
        carbs: 0,
        portion: '180г',
      });
    }

    dinner.push({
      name_ua: 'Печена картопля',
      name_en: 'Baked potato',
      calories: 220,
      protein: 5,
      fats: 0,
      carbs: 50,
      portion: '200г',
    });

    dinner.push({
      name_ua: 'Спаржа на грилі',
      name_en: 'Grilled asparagus',
      calories: 60,
      protein: 4,
      fats: 2,
      carbs: 8,
      portion: '150г',
    });

    if (!excludeDairy) {
      snacks.push({
        name_ua: 'Протеїновий йогурт',
        name_en: 'Protein yogurt',
        calories: 150,
        protein: 15,
        fats: 4,
        carbs: 14,
        portion: '180г',
      });
    } else {
      snacks.push({
        name_ua: 'Хумус з овочами',
        name_en: 'Hummus with vegetables',
        calories: 180,
        protein: 8,
        fats: 10,
        carbs: 16,
        portion: '150г',
      });
    }

    if (!excludeNuts) {
      snacks.push({
        name_ua: 'Суміш горіхів та сухофруктів',
        name_en: 'Mixed nuts and dried fruits',
        calories: 240,
        protein: 7,
        fats: 16,
        carbs: 20,
        portion: '50г',
      });
    } else {
      snacks.push({
        name_ua: 'Суміш насіння та сухофруктів',
        name_en: 'Mixed seeds and dried fruits',
        calories: 230,
        protein: 8,
        fats: 14,
        carbs: 22,
        portion: '50г',
      });
    }
  }

  return { breakfast, lunch, dinner, snacks };
}