import React from 'react';
import { PRDDocument } from '../types';

export function PRDViewer({ prd }: { prd: PRDDocument }) {
  
  // A simple Notion-style renderer reading from the structured sections
  return (
    <div className="flex w-full bg-white min-h-screen">
      
      {/* Sidebar Navigation */}
      <div className="hidden md:block w-64 border-r border-gray-100 bg-gray-50/50 p-6 sticky top-[73px] h-[calc(100vh-73px)] overflow-y-auto">
        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">Table of Contents</h4>
        <nav className="space-y-1">
          {prd.sections.map((section) => (
            <a 
              key={section.id} 
              href={`#section-${section.section_order}`}
              className="block px-3 py-2 text-sm text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
            >
              {section.section_order}. {section.section_name}
            </a>
          ))}
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 max-w-4xl mx-auto p-8 md:p-12 lg:p-16">
        <h1 className="text-4xl font-black text-gray-900 mb-12 tracking-tight">{prd.title}</h1>
        
        <div className="space-y-16">
          {prd.sections.map((section) => (
            <div key={section.id} id={`section-${section.section_order}`} className="scroll-mt-24 group">
              <h2 className="text-2xl font-bold text-gray-900 border-b border-gray-200 pb-2 mb-6 flex items-center gap-3">
                <span className="text-gray-300 font-light select-none">{section.section_order}.</span>
                {section.section_name}
              </h2>
              
              <div className="space-y-8">
                {Object.entries(section.content).map(([heading, lines], idx) => {
                  if (heading === 'content') return null; // safety check
                  
                  return (
                    <div key={idx}>
                      {heading && (
                        <h3 className="text-lg font-bold text-gray-800 mb-3">{heading}</h3>
                      )}
                      <div className="space-y-3">
                        {lines.map((line, lineIdx) => (
                          <div key={lineIdx} className="flex gap-3">
                            <span className="text-indigo-400 select-none">•</span>
                            <p className="text-gray-700 leading-relaxed text-base">{line}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        
      </div>
      
    </div>
  );
}
