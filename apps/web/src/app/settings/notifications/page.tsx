'use client';

import { useState, useEffect } from 'react';
import { useProfile, useUpdateNotifications } from '@/hooks/useUser';

export default function NotificationsPage() {
  const { data: profile } = useProfile();
  const updatePrefs = useUpdateNotifications();
  
  const [prefs, setPrefs] = useState({
    email_notifications: true, marketing_emails: false, product_updates: true,
    security_alerts: true, project_updates: true, weekly_reports: true
  });

  useEffect(() => {
    if (profile?.preferences) setPrefs(profile.preferences);
  }, [profile]);

  const toggle = (key: keyof typeof prefs) => {
    const newPrefs = { ...prefs, [key]: !prefs[key] };
    setPrefs(newPrefs);
    updatePrefs.mutate(newPrefs);
  };

  const ToggleSwitch = ({ id, label, desc }: { id: keyof typeof prefs, label: string, desc: string }) => (
    <div className="flex items-center justify-between py-4">
      <div className="flex flex-col">
        <span className="text-sm font-medium leading-6 text-gray-900" id={`${id}-label`}>{label}</span>
        <span className="text-sm text-gray-500" id={`${id}-description`}>{desc}</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={prefs[id]}
        onClick={() => toggle(id)}
        className={`${prefs[id] ? 'bg-indigo-600' : 'bg-gray-200'} relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2`}
      >
        <span aria-hidden="true" className={`${prefs[id] ? 'translate-x-5' : 'translate-x-0'} pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`} />
      </button>
    </div>
  );

  return (
    <div className="space-y-10 max-w-3xl">
      <div>
        <h2 className="text-xl font-semibold leading-7 text-gray-900">Notification Preferences</h2>
        <p className="mt-1 text-sm leading-6 text-gray-500">Decide what updates you want to receive to your inbox.</p>
      </div>

      <div className="divide-y divide-gray-200 border-t border-gray-200">
        <ToggleSwitch id="email_notifications" label="Global Email Notifications" desc="Enable or disable all email communications." />
        <ToggleSwitch id="security_alerts" label="Security Alerts" desc="Critical notifications about unusual logins or password changes." />
        <ToggleSwitch id="project_updates" label="Project Updates" desc="Get notified when AI finishes generating reports or roadmaps." />
        <ToggleSwitch id="weekly_reports" label="Weekly Summary" desc="A weekly digest of your workspace activity." />
        <ToggleSwitch id="product_updates" label="Product Updates" desc="News about new features and AI models available in ProductForge." />
        <ToggleSwitch id="marketing_emails" label="Marketing & Offers" desc="Receive promotional offers and startup advice." />
      </div>
    </div>
  );
}
