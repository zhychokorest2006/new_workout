import { useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import OnboardingFlow from './OnboardingFlow';

interface AuthWrapperProps {
  children: ReactNode;
  userId: string;
}

export default function AuthWrapper({ children, userId }: AuthWrapperProps) {
  const [loading, setLoading] = useState(true);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  useEffect(() => {
    checkUserProfile();
  }, [userId]);

  const checkUserProfile = async () => {
    try {
      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('age, gender, weight, height, activity_level, goal')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        setNeedsOnboarding(true);
      } else {
        const isProfileComplete = profile && 
          profile.age !== null && 
          profile.gender !== null && 
          profile.weight !== null && 
          profile.height !== null && 
          profile.activity_level !== null && 
          profile.goal !== null;

        setNeedsOnboarding(!isProfileComplete);
      }
    } catch (error) {
      console.error('Error checking profile:', error);
      setNeedsOnboarding(true);
    } finally {
      setLoading(false);
    }
  };

  const handleOnboardingComplete = () => {
    setNeedsOnboarding(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600"></div>
          <p className="mt-4 text-xl text-gray-600">Завантаження...</p>
        </div>
      </div>
    );
  }

  if (needsOnboarding) {
    return (
      <OnboardingFlow 
        userId={userId} 
        onComplete={handleOnboardingComplete}
      />
    );
  }

  return <>{children}</>;
}