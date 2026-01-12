'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const questions = [
  {
    field: 'name',
    label: "What should I call you?",
    placeholder: "Your preferred name",
    type: 'text',
  },
  {
    field: 'age',
    label: "What's your age or age range?",
    placeholder: "e.g., 28 or early 30s",
    type: 'text',
  },
  {
    field: 'occupation',
    label: "What do you do?",
    placeholder: "Your profession or main role in life",
    type: 'text',
  },
  {
    field: 'goals',
    label: "What are you currently working towards?",
    placeholder: "Describe your main goals, dreams, or projects you're focused on...",
    type: 'textarea',
  },
  {
    field: 'challenges',
    label: "What's your biggest challenge right now?",
    placeholder: "What keeps you up at night? What obstacles are you facing?",
    type: 'textarea',
  },
  {
    field: 'values',
    label: "What matters most to you in life?",
    placeholder: "Your core values (e.g., family, growth, freedom, creativity, security...)",
    type: 'textarea',
  },
];

export default function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState({
    name: '',
    age: '',
    occupation: '',
    goals: '',
    challenges: '',
    values: '',
  });

  const currentQuestion = questions[step];
  const canContinue = profile[currentQuestion.field].trim().length > 0;
  const isLastStep = step === questions.length - 1;

  const handleNext = async () => {
    if (!canContinue) return;
    
    if (isLastStep) {
      setLoading(true);
      setError('');
      
      try {
        const res = await fetch('/api/user/profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(profile),
        });
        
        const data = await res.json();
        
        if (!res.ok) {
          throw new Error(data.error || 'Failed to save profile');
        }
        
        router.push('/dashboard');
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    } else {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const handleChange = (value) => {
    setProfile({ ...profile, [currentQuestion.field]: value });
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      </div>
      
      <div className="relative w-full max-w-xl">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-500"
              style={{ width: `${((step + 1) / questions.length) * 100}%` }}
            />
          </div>
          <div className="flex justify-between mt-2 text-sm text-slate-500">
            <span>Step {step + 1} of {questions.length}</span>
            <span>{Math.round(((step + 1) / questions.length) * 100)}% complete</span>
          </div>
        </div>
        
        {/* Question Card */}
        <div className="card p-8 animate-fade-in" key={step}>
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-sm font-medium mb-4">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Profile Setup
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">
              {currentQuestion.label}
            </h1>
          </div>
          
          {currentQuestion.type === 'textarea' ? (
            <textarea
              value={profile[currentQuestion.field]}
              onChange={(e) => handleChange(e.target.value)}
              placeholder={currentQuestion.placeholder}
              rows={5}
              className="textarea-field"
              autoFocus
            />
          ) : (
            <input
              type="text"
              value={profile[currentQuestion.field]}
              onChange={(e) => handleChange(e.target.value)}
              placeholder={currentQuestion.placeholder}
              className="input-field"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && canContinue && handleNext()}
            />
          )}
          
          {error && (
            <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}
          
          <div className="flex items-center justify-between mt-8">
            {step > 0 ? (
              <button
                onClick={handleBack}
                className="btn-secondary"
              >
                ← Back
              </button>
            ) : (
              <div />
            )}
            
            <button
              onClick={handleNext}
              disabled={!canContinue || loading}
              className="btn-primary"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Building your profile...
                </span>
              ) : isLastStep ? (
                'Complete Setup ✓'
              ) : (
                'Continue →'
              )}
            </button>
          </div>
        </div>
        
        {/* Encouragement text */}
        <p className="text-center text-slate-500 text-sm mt-6">
          {isLastStep 
            ? "You're almost there! We'll analyze your responses and create personalized insights."
            : "The more detail you provide, the more personalized your experience will be."
          }
        </p>
      </div>
      
      {/* Loading overlay */}
      {loading && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-slate-700 border-t-blue-500 rounded-full animate-spin mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Analyzing Your Profile</h3>
            <p className="text-slate-400">Our AI is generating personalized insights...</p>
          </div>
        </div>
      )}
    </div>
  );
}
