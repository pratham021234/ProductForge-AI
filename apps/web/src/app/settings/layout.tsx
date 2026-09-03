'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserCircle, Shield, Bell, HardDrive } from 'lucide-react';
import { Header } from '@/components/layout/Header';

const navigation = [
  { name: 'Profile', href: '/settings/profile', icon: UserCircle },
  { name: 'Account', href: '/settings/account', icon: HardDrive },
  { name: 'Security', href: '/settings/security', icon: Shield },
  { name: 'Notifications', href: '/settings/notifications', icon: Bell },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-8">Settings</h1>
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="lg:w-64 flex-shrink-0">
            <nav className="flex space-x-4 lg:flex-col lg:space-x-0 lg:space-y-1 overflow-x-auto pb-4 lg:pb-0">
              {navigation.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`
                      group flex gap-x-3 rounded-md px-3 py-2 text-sm font-medium
                      ${isActive ? 'bg-white text-indigo-600 shadow-sm border border-gray-200' : 'text-gray-700 hover:text-indigo-600 hover:bg-white'}
                    `}
                  >
                    <item.icon
                      className={`h-5 w-5 shrink-0 ${isActive ? 'text-indigo-600' : 'text-gray-400 group-hover:text-indigo-600'}`}
                      aria-hidden="true"
                    />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
