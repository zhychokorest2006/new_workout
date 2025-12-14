import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type TrainingType = 'strength' | 'cardio' | 'mixed';
export type Intensity = 'low' | 'medium' | 'high';

export interface NutritionPlan {
  id: string;
  user_id?: string;
  training_type: TrainingType;
  duration_minutes: number;
  intensity: Intensity;
  allergens: string[];
  calories: number;
  protein_g: number;
  fats_g: number;
  carbs_g: number;
  meal_plan: MealPlan;
  created_at: string;
}

export interface MealPlan {
  breakfast: Meal[];
  lunch: Meal[];
  dinner: Meal[];
  snacks: Meal[];
}

export interface Meal {
  name_ua: string;
  name_en: string;
  calories: number;
  protein: number;
  fats: number;
  carbs: number;
  portion: string;
}

export interface Allergen {
  id: string;
  name_ua: string;
  name_en: string;
}
