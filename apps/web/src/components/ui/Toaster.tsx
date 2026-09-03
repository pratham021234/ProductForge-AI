'use client';

import { Toaster as Sonner } from 'sonner';

export function Toaster() {
  return (
    <Sonner 
      position="top-right"
      toastOptions={{
        className: 'group toast border border-gray-200 bg-white shadow-lg',
        descriptionClassName: 'text-gray-500',
        style: {
          borderRadius: '8px',
          fontFamily: 'inherit',
        }
      }}
    />
  );
}
