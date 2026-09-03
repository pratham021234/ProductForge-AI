'use client';

import React from 'react';
import { useTheme } from '@/providers/ThemeProvider';
import { Sun, Moon, Laptop } from 'lucide-react';

export const ThemeSwitcher: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { theme, setTheme } = useTheme();

  return (
    <div
      className={`inline-flex items-center rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700 shadow-2xs ${className}`}
      role="group"
      aria-label="Theme mode switcher"
    >
      <button
        onClick={() => setTheme('light')}
        className={`p-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
          theme === 'light'
            ? 'bg-white dark:bg-slate-700 text-amber-600 shadow-2xs'
            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
        }`}
        title="Light Mode"
        aria-pressed={theme === 'light'}
        aria-label="Switch to light mode"
      >
        <Sun className="w-3.5 h-3.5" />
      </button>

      <button
        onClick={() => setTheme('dark')}
        className={`p-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
          theme === 'dark'
            ? 'bg-white dark:bg-slate-700 text-indigo-400 shadow-2xs'
            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
        }`}
        title="Dark Mode"
        aria-pressed={theme === 'dark'}
        aria-label="Switch to dark mode"
      >
        <Moon className="w-3.5 h-3.5" />
      </button>

      <button
        onClick={() => setTheme('system')}
        className={`p-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
          theme === 'system'
            ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-2xs'
            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
        }`}
        title="System Auto Mode"
        aria-pressed={theme === 'system'}
        aria-label="Follow system theme"
      >
        <Laptop className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
