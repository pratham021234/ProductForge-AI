import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import mermaid from 'mermaid';
import { ArchitectureReport } from '../../types';
import { ReportSidebar } from './ReportSidebar';

interface Props {
  report: ArchitectureReport;
}

export function ReportViewer({ report }: Props) {
    const [activeSection, setActiveSection] = useState('executive-summary');

    useEffect(() => {
        mermaid.initialize({ startOnLoad: true, theme: 'neutral' });
        mermaid.contentLoaded();
    }, [report.markdown_content]);

    // A very simple scroll spy implementation
    useEffect(() => {
        const handleScroll = () => {
            const headings = Array.from(document.querySelectorAll('h2[id]'));
            let current = 'executive-summary';
            
            headings.forEach(heading => {
                const rect = heading.getBoundingClientRect();
                if (rect.top <= 100) {
                    current = heading.id;
                }
            });
            setActiveSection(current);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Helper to generate IDs for headings
    const renderMarkdown = (content: string) => {
        return (
            <ReactMarkdown 
                remarkPlugins={[remarkGfm]}
                components={{
                    h1: ({node, ...props}) => <h1 className="text-4xl font-black text-gray-900 mb-8 pb-4 border-b border-gray-200" {...props} />,
                    h2: ({node, children, ...props}) => {
                        const id = children?.toString().toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '') || '';
                        // Special override for headers that start with a number like "1. Executive Summary"
                        const cleanId = id.replace(/^\d+-/, '');
                        return <h2 id={cleanId} className="text-2xl font-bold text-gray-900 mt-16 mb-6 pb-2 border-b border-gray-100 scroll-mt-24" {...props}>{children}</h2>;
                    },
                    h3: ({node, ...props}) => <h3 className="text-lg font-bold text-gray-800 mt-8 mb-4" {...props} />,
                    p: ({node, ...props}) => <p className="text-gray-600 leading-relaxed mb-6" {...props} />,
                    ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-6 space-y-2 text-gray-600" {...props} />,
                    li: ({node, ...props}) => <li className="" {...props} />,
                    code({node, inline, className, children, ...props}: any) {
                        const match = /language-(\w+)/.exec(className || '')
                        
                        if (!inline && match && match[1] === 'mermaid') {
                            return (
                                <div className="mermaid my-8 bg-white border border-gray-200 rounded-xl p-8 shadow-sm overflow-x-auto flex justify-center">
                                    {String(children).replace(/\n$/, '')}
                                </div>
                            )
                        }
                        if (!inline && match && match[1] === 'sql') {
                            return (
                                <pre className="bg-gray-900 text-gray-100 p-6 rounded-xl overflow-x-auto text-sm my-6 shadow-md">
                                    <code className={className} {...props}>
                                        {children}
                                    </code>
                                </pre>
                            )
                        }
                        return inline ? 
                            <code className="bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded text-sm font-mono" {...props}>{children}</code> :
                            <pre className="bg-gray-50 text-gray-800 p-6 rounded-xl overflow-x-auto text-sm my-6 border border-gray-200">
                                <code className={className} {...props}>{children}</code>
                            </pre>
                    }
                }}
            >
                {content}
            </ReactMarkdown>
        );
    };

    return (
        <div className="flex items-start">
            <ReportSidebar activeSection={activeSection} />
            
            <div className="flex-1 min-w-0">
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 max-w-4xl mx-auto prose-container">
                    {renderMarkdown(report.markdown_content)}
                </div>
            </div>
        </div>
    );
}
