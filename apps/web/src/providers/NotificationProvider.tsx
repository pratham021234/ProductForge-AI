'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
  Sparkles,
} from 'lucide-react';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message?: string;
  duration?: number;
  actionLabel?: string;
  onAction?: () => void;
}

interface NotificationContextType {
  notifications: NotificationItem[];
  notify: (notification: Omit<NotificationItem, 'id'>) => string;
  dismiss: (id: string) => void;
  success: (title: string, message?: string) => string;
  error: (title: string, message?: string) => string;
  warning: (title: string, message?: string) => string;
  info: (title: string, message?: string) => string;
}

const NotificationContext = createContext<NotificationContextType>({
  notifications: [],
  notify: () => '',
  dismiss: () => {},
  success: () => '',
  error: () => '',
  warning: () => '',
  info: () => '',
});

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const notify = useCallback(
    (item: Omit<NotificationItem, 'id'>) => {
      const id = Math.random().toString(36).substring(2, 9);
      const duration = item.duration ?? 5000;

      const newNotification: NotificationItem = {
        ...item,
        id,
      };

      setNotifications((prev) => [...prev, newNotification]);

      if (duration > 0) {
        setTimeout(() => {
          dismiss(id);
        }, duration);
      }

      return id;
    },
    [dismiss]
  );

  const success = useCallback((title: string, message?: string) => notify({ type: 'success', title, message }), [notify]);
  const error = useCallback((title: string, message?: string) => notify({ type: 'error', title, message }), [notify]);
  const warning = useCallback((title: string, message?: string) => notify({ type: 'warning', title, message }), [notify]);
  const info = useCallback((title: string, message?: string) => notify({ type: 'info', title, message }), [notify]);

  return (
    <NotificationContext.Provider
      value={{ notifications, notify, dismiss, success, error, warning, info }}
    >
      {children}

      {/* Floating Toast Stack */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none p-2">
        {notifications.map((n) => {
          const isSuccess = n.type === 'success';
          const isError = n.type === 'error';
          const isWarning = n.type === 'warning';

          const Icon = isSuccess
            ? CheckCircle2
            : isError
            ? AlertCircle
            : isWarning
            ? AlertTriangle
            : Info;

          return (
            <div
              key={n.id}
              className={`pointer-events-auto rounded-2xl p-4 shadow-xl border backdrop-blur-md flex items-start gap-3 transition-all animate-in slide-in-from-bottom-5 duration-200 ${
                isSuccess
                  ? 'bg-emerald-950/90 text-emerald-100 border-emerald-800'
                  : isError
                  ? 'bg-rose-950/90 text-rose-100 border-rose-800'
                  : isWarning
                  ? 'bg-amber-950/90 text-amber-100 border-amber-800'
                  : 'bg-slate-900/90 text-slate-100 border-slate-800'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 mt-0.5 ${
                  isSuccess
                    ? 'text-emerald-400'
                    : isError
                    ? 'text-rose-400'
                    : isWarning
                    ? 'text-amber-400'
                    : 'text-indigo-400'
                }`}
              />

              <div className="space-y-0.5 flex-1">
                <h4 className="text-xs font-black leading-snug">{n.title}</h4>
                {n.message && (
                  <p className="text-[11px] opacity-80 leading-relaxed">{n.message}</p>
                )}
                {n.actionLabel && n.onAction && (
                  <button
                    onClick={() => {
                      n.onAction?.();
                      dismiss(n.id);
                    }}
                    className="text-[10px] font-black underline mt-1.5 inline-block text-white"
                  >
                    {n.actionLabel}
                  </button>
                )}
              </div>

              <button
                onClick={() => dismiss(n.id)}
                className="opacity-60 hover:opacity-100 p-0.5 rounded-md transition-opacity"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
