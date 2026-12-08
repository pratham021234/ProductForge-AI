'use client';

import React, { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './ThemeProvider';
import { NotificationProvider } from './NotificationProvider';
import { AriaLiveRegion } from '@/components/ui/accessibility/AriaLiveRegion';
import { SkipToContent } from '@/components/ui/accessibility/SkipToContent';
import { Toaster } from '@/components/ui/Toaster';
import { registerQueryClient } from '@/lib/api';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useEffect(() => {
    registerQueryClient(queryClient);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AriaLiveRegion>
          <NotificationProvider>
            <SkipToContent targetId="main-content" />
            {children}
            <Toaster />
          </NotificationProvider>
        </AriaLiveRegion>
      </ThemeProvider>
    </QueryClientProvider>
  );
};
