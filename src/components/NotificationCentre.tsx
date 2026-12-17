import React from 'react';
import { Bell, Clock, Check, Info, Settings, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function NotificationCentre() {
  const {
    state,
    notificationCentreOpen,
    setNotificationCentreOpen,
    activeReminders,
    snoozeReminder,
    dismissReminder,
    setActiveTab,
    requestBrowserNotificationPermission,
    showToast,
  } = useApp();

  if (!notificationCentreOpen) return null;

  const browserSupported = typeof window !== 'undefined' && 'Notification' in window;
  const browserPerm = browserSupported ? window.Notification.permission : 'unsupported';

  const handleEnableBrowser = async () => {
    const res = await requestBrowserNotificationPermission();
    if (res === 'granted') {
      showToast('Browser notifications enabled while this app is open');
    } else if (res === 'denied') {
      showToast('Browser notification permission was blocked in browser settings');
    } else if (res === 'unsupported') {
      showToast('This browser does not support desktop notifications');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[var(--c-ink)]/25 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Notification Centre"
      onClick={(e) => {
        if (e.target === e.currentTarget) setNotificationCentreOpen(false);
      }}
    >
      <div className="w-full max-w-md bg-[var(--c-bg)] h-full border-l border-[var(--c-line)] shadow-2xl flex flex-col">
        <div className="px-6 py-4 bg-white/90 border-b border-[var(--c-tint)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Bell className="w-4 h-4 text-[var(--c-mid)]" />
            <h2 className="font-display font-semibold text-lg text-[var(--c-ink)]">
              Notification Centre
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setNotificationCentreOpen(false)}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[var(--c-mid)] hover:bg-[var(--c-tint)]/70"
            aria-label="Close Notification Centre"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Honest capability notice */}
          <div className="rounded-2xl bg-[var(--c-wash)] border border-[var(--c-line)] p-4 text-xs text-[var(--c-ink)] space-y-2">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-[var(--c-mid)] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Reminders work while this app or browser tab remains open. Background push delivery when your browser is closed is not active in this local-only version.
              </p>
            </div>
            {!state.notificationSettings.browserEnabled && browserSupported && browserPerm !== 'granted' && (
              <button
                type="button"
                onClick={handleEnableBrowser}
                className="w-full py-2 px-3 rounded-xl bg-white border border-[var(--c-pop)] text-[var(--c-ink)] font-medium hover:bg-[var(--c-tint)]/50 transition-colors"
              >
                Enable Browser Notifications
              </button>
            )}
            {browserPerm === 'granted' && state.notificationSettings.browserEnabled && (
              <p className="text-[var(--c-line)] font-medium">
                Browser alerts are enabled for open sessions.
              </p>
            )}
          </div>

          {activeReminders.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[var(--c-tint)] p-8 text-center space-y-2">
              <p className="font-display text-base font-semibold text-[var(--c-ink)]">
                All caught up, Raji
              </p>
              <p className="text-xs text-[var(--c-muted)]">
                No pending reminders right now. Hydration, meal, study, assignment, and bedtime reminders appear here when due.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeReminders.map((rem) => (
                <div
                  key={rem.id}
                  className="rounded-2xl bg-white border border-[var(--c-line)] p-4 space-y-3 shadow-[0_2px_10px_rgba(84,122,157,0.05)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-[var(--c-muted)] capitalize">{rem.category} reminder</p>
                      <h3 className="text-sm font-semibold text-[var(--c-ink)] mt-0.5">{rem.title}</h3>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--c-line)] leading-relaxed">{rem.message}</p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => snoozeReminder(rem.id, 15)}
                      className="px-3 py-1.5 rounded-lg border border-[var(--c-tint)] bg-[var(--c-bg)] text-xs font-medium text-[var(--c-mid)] hover:bg-[var(--c-tint)]/60 flex items-center gap-1.5"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      Snooze 15m
                    </button>
                    <button
                      type="button"
                      onClick={() => snoozeReminder(rem.id, 30)}
                      className="px-3 py-1.5 rounded-lg border border-[var(--c-tint)] bg-[var(--c-bg)] text-xs font-medium text-[var(--c-mid)] hover:bg-[var(--c-tint)]/60"
                    >
                      Snooze 30m
                    </button>
                    <button
                      type="button"
                      onClick={() => dismissReminder(rem.id)}
                      className="ml-auto px-3 py-1.5 rounded-lg bg-[var(--c-tint)] text-xs font-medium text-[var(--c-ink)] hover:bg-[var(--c-pop)] flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Dismiss
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[var(--c-tint)] bg-white/80">
          <button
            type="button"
            onClick={() => {
              setNotificationCentreOpen(false);
              setActiveTab('settings');
            }}
            className="w-full py-2.5 px-4 rounded-xl border border-[var(--c-line)] bg-white hover:bg-[var(--c-wash)] text-sm font-medium text-[var(--c-ink)] flex items-center justify-center gap-2 transition-colors"
          >
            <Settings className="w-4 h-4 text-[var(--c-mid)]" />
            Configure Reminder Schedule
          </button>
        </div>
      </div>
    </div>
  );
}
