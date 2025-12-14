/*
  # Sports Nutrition Database Schema

  ## Overview
  This migration creates the core database structure for the sports nutrition calculator application.
  It enables users to save their training profiles and nutrition plans for future reference.

  ## New Tables
  
  ### 1. `user_profiles`
  Stores basic user information and preferences
  - `id` (uuid, primary key) - Unique identifier
  - `email` (text, unique) - User email address
  - `name` (text) - User's display name
  - `created_at` (timestamptz) - Profile creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `allergens`
  Master list of common allergens and dietary restrictions
  - `id` (uuid, primary key) - Unique identifier
  - `name_ua` (text) - Ukrainian name
  - `name_en` (text) - English name
  - `created_at` (timestamptz) - Record creation timestamp

  ### 3. `nutrition_plans`
  Stores calculated nutrition plans for users
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid, nullable, foreign key) - Reference to user (nullable for anonymous users)
  - `training_type` (text) - Type of training: strength, cardio, mixed
  - `duration_minutes` (integer) - Training duration in minutes
  - `intensity` (text) - Intensity level: low, medium, high
  - `allergens` (text array) - List of excluded allergens/products
  - `calories` (integer) - Calculated daily calorie requirement
  - `protein_g` (integer) - Protein requirement in grams
  - `fats_g` (integer) - Fats requirement in grams
  - `carbs_g` (integer) - Carbohydrates requirement in grams
  - `meal_plan` (jsonb) - Structured meal plan with breakfast, lunch, dinner, snacks
  - `created_at` (timestamptz) - Plan creation timestamp

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Users can read all allergens (public reference data)
  - Users can create nutrition plans (authenticated or anonymous)
  - Users can read their own plans (if authenticated)
  - Users can manage their own profiles

  ## Important Notes
  1. Allergens table is pre-populated with common allergens in Ukrainian and English
  2. Nutrition plans can be created by anonymous users (user_id is nullable)
  3. Authenticated users can view their historical plans
  4. JSONB format allows flexible meal plan storage
*/

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create allergens table
CREATE TABLE IF NOT EXISTS allergens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ua text NOT NULL,
  name_en text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create nutrition_plans table
CREATE TABLE IF NOT EXISTS nutrition_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE,
  training_type text NOT NULL CHECK (training_type IN ('strength', 'cardio', 'mixed')),
  duration_minutes integer NOT NULL CHECK (duration_minutes > 0),
  intensity text NOT NULL CHECK (intensity IN ('low', 'medium', 'high')),
  allergens text[] DEFAULT '{}',
  calories integer NOT NULL,
  protein_g integer NOT NULL,
  fats_g integer NOT NULL,
  carbs_g integer NOT NULL,
  meal_plan jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE allergens ENABLE ROW LEVEL SECURITY;
ALTER TABLE nutrition_plans ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_profiles
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can create own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- RLS Policies for allergens (public read)
CREATE POLICY "Anyone can view allergens"
  ON allergens FOR SELECT
  TO anon, authenticated
  USING (true);

-- RLS Policies for nutrition_plans
CREATE POLICY "Users can create nutrition plans"
  ON nutrition_plans FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Users can view own nutrition plans"
  ON nutrition_plans FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Anonymous users can view their session plans"
  ON nutrition_plans FOR SELECT
  TO anon
  USING (user_id IS NULL);

-- Insert common allergens
INSERT INTO allergens (name_ua, name_en) VALUES
  ('Молоко та молочні продукти', 'Milk and dairy products'),
  ('Яйця', 'Eggs'),
  ('Глютен (пшениця, жито, ячмінь)', 'Gluten (wheat, rye, barley)'),
  ('Горіхи', 'Nuts'),
  ('Соя', 'Soy'),
  ('Морепродукти', 'Seafood'),
  ('Риба', 'Fish'),
  ('Арахіс', 'Peanuts'),
  ('Лактоза', 'Lactose'),
  ('Кунжут', 'Sesame')
ON CONFLICT DO NOTHING;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_nutrition_plans_user_id ON nutrition_plans(user_id);
CREATE INDEX IF NOT EXISTS idx_nutrition_plans_created_at ON nutrition_plans(created_at DESC);