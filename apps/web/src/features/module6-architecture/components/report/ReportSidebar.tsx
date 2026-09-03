import React from 'react';
import { LayoutDashboard, Database, Network, ShieldCheck, Server, Coins } from 'lucide-react';

interface Props {
  activeSection: string;
}

export function ReportSidebar({ activeSection }: Props) {
    const navItems = [
        { id: 'executive-summary', label: 'Executive Summary', icon: <LayoutDashboard className="w-4 h-4" /> },
        { id: 'technology-stack', label: 'Technology Stack', icon: <Server className="w-4 h-4" /> },
        { id: 'system-architecture', label: 'System Architecture', icon: <Network className="w-4 h-4" /> },
        { id: 'database-schema', label: 'Database Schema', icon: <Database className="w-4 h-4" /> },
        { id: 'api-specification', label: 'API Specification', icon: <Network className="w-4 h-4" /> },
        { id: 'infrastructure', label: 'Infrastructure', icon: <Server className="w-4 h-4" /> },
        { id: 'scalability-security', label: 'Scalability & Security', icon: <ShieldCheck className="w-4 h-4" /> }
    ];

    const scrollTo = (id: string) => {
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    return (
        <div className="w-64 shrink-0 pr-8 hidden lg:block">
            <div className="sticky top-24">
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider mb-4 px-3">Table of Contents</h4>
                <nav className="space-y-1">
                    {navItems.map(item => (
                        <button
                            key={item.id}
                            onClick={() => scrollTo(item.id)}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                                activeSection === item.id 
                                    ? 'bg-indigo-50 text-indigo-700' 
                                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                            }`}
                        >
                            {item.icon} {item.label}
                        </button>
                    ))}
                </nav>
            </div>
        </div>
    );
}
