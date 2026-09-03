import React, { useState, useEffect } from 'react';
import { Layers, Loader2, CheckCircle2, Circle } from 'lucide-react';

const steps = [
  "Analyzing project requirements...",
  "Evaluating team constraints & budget...",
  "Selecting frontend architecture...",
  "Evaluating backend frameworks...",
  "Designing database and caching layers...",
  "Finalizing AI infrastructure...",
];

export function TechStackLoading() {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep(prev => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 flex flex-col items-center justify-center text-center">
      
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-indigo-200 rounded-full blur-xl animate-pulse opacity-50"></div>
        <div className="relative bg-indigo-100 text-indigo-600 p-4 rounded-2xl">
          <Layers className="w-10 h-10 animate-bounce" />
        </div>
      </div>

      <h3 className="text-xl font-bold text-gray-900 mb-6">Generating Architecture...</h3>

      <div className="space-y-3 text-left w-full max-w-sm">
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;
          
          return (
            <div key={index} className={`flex items-center gap-3 text-sm font-medium transition-all duration-500 ${isCompleted ? 'text-gray-900' : isCurrent ? 'text-indigo-600' : 'text-gray-300'}`}>
              {isCompleted ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              ) : isCurrent ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Circle className="w-5 h-5" />
              )}
              {step}
            </div>
          );
        })}
      </div>

    </div>
  );
}
