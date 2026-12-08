'use client';

import { useState, useEffect } from 'react';
import { useProfile, useUpdateNotifications } from '@/hooks/useUser';
import { getApiErrorMessage } from '@/lib/api';
import { toast } from 'sonner';

export default function NotificationsPage() {
  const { data: profile } = useProfile();
  const updatePrefs = useUpdateNotifications();

  const [prefs, setPrefs] = useState({
    email_notifications: true,
    marketing_emails: false,
    product_updates: true,
    security_alerts: true,
    project_updates: true,
    weekly_reports: true,
  });

  useEffect(() => {
    if (profile?.preferences) setPrefs(profile.preferences);
  }, [profile]);

  const toggle = (key: keyof typeof prefs) => {
    const newPrefs = { ...prefs, [key]: !prefs[key] };
    setPrefs(newPrefs);
    updatePrefs.mutate(newPrefs, {
      onSuccess: () => toast.success('Notification preferences saved'),
      onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to save preferences')),
    });
  };

  const ToggleSwitch = ({ id, label, desc }: { id: keyof typeof prefs; label: string; desc: string }) => (
    <div className="flex items-center justify-between py-4 gap-4">
      <div className="flex flex-col">
        <span className="text-sm font-medium text-slate-900 dark:text-white" id={`${id}-label`}>
          {label}
        </span>
        <span className="text-xs text-slate-500 dark:text-slate-400" id={`${id}-description`}>
          {desc}
        </span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={prefs[id]}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-description`}
        onClick={() => toggle(id)}
        className={`${
          prefs[id] ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-700'
        } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2`}
      >
        <span
          aria-hidden="true"
          className={`${
            prefs[id] ? 'translate-x-5' : 'translate-x-0'
          } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ease-in-out`}
        />
      </button>
    </div>
  );

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Notification Preferences</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Choose which email updates you want to receive for your account.
        </p>
      </div>

      <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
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
