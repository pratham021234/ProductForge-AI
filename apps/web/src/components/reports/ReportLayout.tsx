'use client';

import React, { useState, useEffect } from 'react';
import ReportSidebar from './ReportSidebar';
import ReportHeader from './ReportHeader';
import { ExecutiveAnalysis } from '@/lib/api/reports';

interface ReportLayoutProps {
  project: any;
  report: any;
  executiveAnalysis?: ExecutiveAnalysis;
  children: React.ReactNode;
  onRegenerate: () => void;
  isGenerating: boolean;
}

export default function ReportLayout({ project, report, executiveAnalysis, children, onRegenerate, isGenerating }: ReportLayoutProps) {
  const [activeSection, setActiveSection] = useState('overview');

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['overview', 'validation', 'competitors', 'customers', 'mvp', 'roadmap', 'architecture', 'costs', 'prediction'];
      const scrollPosition = window.scrollY + 150; // offset for header

      for (const section of sections.slice().reverse()) {
        const element = document.getElementById(section);
        if (element && element.offsetTop <= scrollPosition) {
          setActiveSection(section);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <ReportHeader 
        project={project} 
        report={report} 
        onRegenerate={onRegenerate} 
        isGenerating={isGenerating} 
      />
      
      <div className="flex-1 max-w-screen-2xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex gap-8 relative items-start">
        <aside className="hidden lg:block w-64 shrink-0 sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto">
          <ReportSidebar 
            report={report} 
            activeSection={activeSection} 
            onNavigate={(id) => {
              const el = document.getElementById(id);
              if (el) {
                window.scrollTo({ top: el.offsetTop - 100, behavior: 'smooth' });
              }
            }} 
          />
        </aside>
        
        <main className="flex-1 min-w-0 pb-32">
          {children}
        </main>
      </div>
    </div>
  );
}
