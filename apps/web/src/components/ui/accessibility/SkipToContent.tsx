'use client';

import React from 'react';

export const SkipToContent: React.FC<{ targetId?: string }> = ({
  targetId = 'main-content',
}) => {
  return (
    <a
      href={`#${targetId}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-indigo-600 focus:text-white focus:font-bold focus:text-xs focus:rounded-xl focus:shadow-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 transition-all"
    >
      Skip to main content
    </a>
  );
};
