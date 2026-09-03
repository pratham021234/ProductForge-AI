import React from 'react';
import { UseFormRegisterReturn } from 'react-hook-form';

interface CounterProps {
  label: string;
  error?: string;
  currentLength: number;
  maxLength: number;
  registration: UseFormRegisterReturn;
  placeholder?: string;
  required?: boolean;
}

export function TextareaWithCounter({ label, error, currentLength, maxLength, registration, placeholder, required }: CounterProps) {
  const isNearLimit = currentLength > maxLength * 0.9;
  const isOverLimit = currentLength > maxLength;

  return (
    <div>
      <div className="flex justify-between">
        <label className="block text-sm font-medium leading-6 text-gray-900">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        <span className={`text-xs ${isOverLimit ? 'text-red-500 font-bold' : isNearLimit ? 'text-yellow-600' : 'text-gray-500'}`}>
          {currentLength} / {maxLength}
        </span>
      </div>
      <div className="mt-2">
        <textarea
          rows={4}
          placeholder={placeholder}
          className={`block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ${
            error ? 'ring-red-300 focus:ring-red-500' : 'ring-gray-300 focus:ring-indigo-600'
          } placeholder:text-gray-400 focus:ring-2 focus:ring-inset sm:text-sm sm:leading-6`}
          {...registration}
        />
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}

export function InputWithCounter({ label, error, currentLength, maxLength, registration, placeholder, required }: CounterProps) {
  const isNearLimit = currentLength > maxLength * 0.9;
  const isOverLimit = currentLength > maxLength;

  return (
    <div>
      <div className="flex justify-between">
        <label className="block text-sm font-medium leading-6 text-gray-900">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        <span className={`text-xs ${isOverLimit ? 'text-red-500 font-bold' : isNearLimit ? 'text-yellow-600' : 'text-gray-500'}`}>
          {currentLength} / {maxLength}
        </span>
      </div>
      <div className="mt-2">
        <input
          type="text"
          placeholder={placeholder}
          className={`block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ${
            error ? 'ring-red-300 focus:ring-red-500' : 'ring-gray-300 focus:ring-indigo-600'
          } placeholder:text-gray-400 focus:ring-2 focus:ring-inset sm:text-sm sm:leading-6`}
          {...registration}
        />
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
