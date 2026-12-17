import React, { useRef, useState } from 'react';
import { Bell, Download, Info, RotateCcw, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import { DayOfWeek } from '../types/app';
import { getLocalDateStr } from '../utils/dateUtils';

const DAYS: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export function SettingsDataPage() {
  const {
    state,
    updateNotificationSettings,
    requestBrowserNotificationPermission,
    setDSADailyTarget,
    exportAppData,
    importAppData,
    resetAllData,
    showToast,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState('');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const ns = state.notificationSettings;
  const browserSupported = typeof window !== 'undefined' && 'Notification' in window;
  const browserPerm = browserSupported ? window.Notification.permission : 'unsupported';

  const handleEnableBrowser = async () => {
    const res = await requestBrowserNotificationPermission();
    if (res === 'granted') {
      showToast('Browser notifications enabled while app is open');
    } else if (res === 'denied') {
      showToast('Notification permission denied in browser settings');
    } else {
      showToast('Browser notifications are unavailable here');
    }
  };

  const handleExport = () => {
    const json = exportAppData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rajis-blue-era-backup-${getLocalDateStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    try {
      const text = await file.text();
      const result = importAppData(text);
      if (result.ok === false) {
        setImportError(result.error);
      }
    } catch {
      setImportError('Failed to read the selected file.');
    } finally {
      e.target.value = '';
    }
  };

  const inputCls =
    'rounded-xl border border-[var(--c-line)] bg-white px-3 py-2 text-sm text-[var(--c-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--c-pop)]';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--c-ink)]">
          Reminders & Data Backup
        </h1>
        <p className="text-sm text-[var(--c-mid)] mt-0.5">
          Configure gentle study, hydration, meal, and bedtime reminders, or back up your universe with JSON.
        </p>
      </div>

      {/* Browser Notification Opt-in & Honest Explanation */}
      <section className="rounded-2xl bg-white border border-[var(--c-line)] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Bell className="w-5 h-5 text-[var(--c-mid)] mt-0.5 shrink-0" />
            <div>
              <h2 className="font-display text-lg font-semibold text-[var(--c-ink)]">
                Notification Preferences
              </h2>
              <p className="text-xs text-[var(--c-mid)] mt-0.5">
                Browser notification status:{' '}
                <strong className="text-[var(--c-ink)]">
                  {!browserSupported
                    ? 'Not supported in this browser'
                    : browserPerm === 'granted' && ns.browserEnabled
                      ? 'Enabled'
                      : browserPerm === 'denied'
                        ? 'Blocked by browser'
                        : 'Not enabled yet'}
                </strong>
              </p>
            </div>
          </div>

          {browserSupported && (
            <button
              type="button"
              onClick={
                browserPerm === 'granted'
                  ? () => updateNotificationSettings({ browserEnabled: !ns.browserEnabled })
                  : handleEnableBrowser
              }
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[var(--c-mid)] text-white text-xs font-semibold hover:bg-[var(--c-strong)] whitespace-nowrap self-start"
            >
              {browserPerm === 'granted'
                ? ns.browserEnabled
                  ? 'Pause Browser Alerts'
                  : 'Resume Browser Alerts'
                : 'Enable Browser Notifications'}
            </button>
          )}
        </div>

        <div className="rounded-xl bg-[var(--c-wash)] border border-[var(--c-line)] p-3.5 flex items-start gap-2.5 text-xs text-[var(--c-ink)]">
          <Info className="w-4 h-4 text-[var(--c-mid)] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            In-app reminders and browser notifications check your schedule every minute while this app or browser tab remains open. If the browser is closed, background push notifications will not fire.
          </p>
        </div>

        {/* Configurable Reminder Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* Water */}
          <div className="rounded-xl bg-[var(--c-bg)] border border-[var(--c-line)] p-4 space-y-2.5">
            <label className="flex items-center justify-between text-sm font-semibold text-[var(--c-ink)] cursor-pointer">
              <span>Hydration Reminders</span>
              <input
                type="checkbox"
                checked={ns.waterEnabled}
                onChange={(e) => updateNotificationSettings({ waterEnabled: e.target.checked })}
                className="w-4 h-4 accent-[var(--c-mid)]"
              />
            </label>
            <div className="flex items-center gap-2 text-xs text-[var(--c-mid)]">
              <span>Remind every</span>
              <select
                value={ns.waterIntervalMinutes}
                onChange={(e) =>
                  updateNotificationSettings({ waterIntervalMinutes: Number(e.target.value) })
                }
                className={inputCls}
              >
                <option value={90}>1.5 hours (90m)</option>
                <option value={120}>2 hours (120m)</option>
              </select>
            </div>
          </div>

          {/* Meals */}
          <div className="rounded-xl bg-[var(--c-bg)] border border-[var(--c-line)] p-4 space-y-2.5">
            <label className="flex items-center justify-between text-sm font-semibold text-[var(--c-ink)] cursor-pointer">
              <span>Meal Reminders</span>
              <input
                type="checkbox"
                checked={ns.mealsEnabled}
                onChange={(e) => updateNotificationSettings({ mealsEnabled: e.target.checked })}
                className="w-4 h-4 accent-[var(--c-mid)]"
              />
            </label>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <span className="text-[var(--c-muted)] block mb-1">Breakfast</span>
                <input
                  type="time"
                  value={ns.breakfastTime}
                  onChange={(e) => updateNotificationSettings({ breakfastTime: e.target.value })}
                  className="w-full rounded-lg border border-[var(--c-line)] bg-white px-2 py-1 text-xs text-[var(--c-ink)]"
                />
              </div>
              <div>
                <span className="text-[var(--c-muted)] block mb-1">Lunch</span>
                <input
                  type="time"
                  value={ns.lunchTime}
                  onChange={(e) => updateNotificationSettings({ lunchTime: e.target.value })}
                  className="w-full rounded-lg border border-[var(--c-line)] bg-white px-2 py-1 text-xs text-[var(--c-ink)]"
                />
              </div>
              <div>
                <span className="text-[var(--c-muted)] block mb-1">Dinner</span>
                <input
                  type="time"
                  value={ns.dinnerTime}
                  onChange={(e) => updateNotificationSettings({ dinnerTime: e.target.value })}
                  className="w-full rounded-lg border border-[var(--c-line)] bg-white px-2 py-1 text-xs text-[var(--c-ink)]"
                />
              </div>
            </div>
          </div>

          {/* Study & Breaks */}
          <div className="rounded-xl bg-[var(--c-bg)] border border-[var(--c-line)] p-4 space-y-2.5">
            <label className="flex items-center justify-between text-sm font-semibold text-[var(--c-ink)] cursor-pointer">
              <span>Daily Study Session Reminder</span>
              <input
                type="checkbox"
                checked={ns.studyEnabled}
                onChange={(e) => updateNotificationSettings({ studyEnabled: e.target.checked })}
                className="w-4 h-4 accent-[var(--c-mid)]"
              />
            </label>
            <div className="flex items-center gap-3 text-xs text-[var(--c-mid)]">
              <span>Study prompt at</span>
              <input
                type="time"
                value={ns.studyTime}
                onChange={(e) => updateNotificationSettings({ studyTime: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          {/* Weekly Review */}
          <div className="rounded-xl bg-[var(--c-bg)] border border-[var(--c-line)] p-4 space-y-2.5">
            <label className="flex items-center justify-between text-sm font-semibold text-[var(--c-ink)] cursor-pointer">
              <span>Weekly Review Reminder</span>
              <input
                type="checkbox"
                checked={ns.weeklyReviewEnabled}
                onChange={(e) =>
                  updateNotificationSettings({ weeklyReviewEnabled: e.target.checked })
                }
                className="w-4 h-4 accent-[var(--c-mid)]"
              />
            </label>
            <div className="flex items-center gap-2 text-xs">
              <select
                value={ns.weeklyReviewDay}
                onChange={(e) =>
                  updateNotificationSettings({ weeklyReviewDay: e.target.value as DayOfWeek })
                }
                className={inputCls}
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <input
                type="time"
                value={ns.weeklyReviewTime}
                onChange={(e) => updateNotificationSettings({ weeklyReviewTime: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          {/* Assignments & Bedtime */}
          <div className="rounded-xl bg-[var(--c-bg)] border border-[var(--c-line)] p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-[var(--c-ink)]">Assignment Due Alerts</p>
              <p className="text-xs text-[var(--c-muted)]">Surface assignments due today or overdue</p>
            </div>
            <input
              type="checkbox"
              checked={ns.assignmentsEnabled}
              onChange={(e) =>
                updateNotificationSettings({ assignmentsEnabled: e.target.checked })
              }
              className="w-4 h-4 accent-[var(--c-mid)]"
            />
          </div>

          <div className="rounded-xl bg-[var(--c-bg)] border border-[var(--c-line)] p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-[var(--c-ink)]">Bedtime Wind-Down Alert</p>
              <p className="text-xs text-[var(--c-muted)]">Notify before preferred bedtime</p>
            </div>
            <input
              type="checkbox"
              checked={ns.bedtimeEnabled}
              onChange={(e) => updateNotificationSettings({ bedtimeEnabled: e.target.checked })}
              className="w-4 h-4 accent-[var(--c-mid)]"
            />
          </div>
        </div>
      </section>

      {/* Study Target Configuration */}
      <section className="rounded-2xl bg-white border border-[var(--c-line)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[var(--c-ink)]">
            Daily DSA Goal
          </h2>
          <p className="text-xs text-[var(--c-muted)]">
            Default is 210 minutes (3.5 hours) per day for Apna College DSA Sheet.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={30}
            max={600}
            step={15}
            value={state.dsaDailyTargetMinutes}
            onChange={(e) => setDSADailyTarget(Number(e.target.value) || 210)}
            className="w-24 rounded-xl border border-[var(--c-line)] px-3 py-2 text-sm font-mono tabular-nums text-[var(--c-ink)]"
            aria-label="Daily DSA target in minutes"
          />
          <span className="text-xs text-[var(--c-mid)]">minutes/day</span>
        </div>
      </section>

      {/* JSON Backup & Import */}
      <section className="rounded-2xl bg-white border border-[var(--c-line)] p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[var(--c-ink)]">
            Data Backup & Portability (JSON)
          </h2>
          <p className="text-xs text-[var(--c-mid)] mt-0.5">
            All data is saved automatically in your browser’s local storage. Export a JSON backup anytime or import one to restore your workspace.
          </p>
        </div>

        {importError && (
          <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3.5 py-2.5 rounded-xl">
            {importError}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[var(--c-tint)] hover:bg-[var(--c-pop)] text-xs font-semibold text-[var(--c-ink)] inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export JSON Backup
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-[var(--c-line)] bg-white hover:bg-[var(--c-wash)] text-xs font-semibold text-[var(--c-ink)] inline-flex items-center gap-2"
          >
            <Upload className="w-4 h-4 text-[var(--c-mid)]" />
            Import JSON Backup
          </button>

          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-xs font-semibold text-rose-700 inline-flex items-center gap-2 ml-auto"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Workspace
          </button>
        </div>
      </section>

      <Modal
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        title="Reset All Workspace Data?"
        subtitle="Consider exporting a JSON backup first."
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--c-ink)]">
            This clears all logged tasks, DSA problems, dev sessions, assignments, projects, focus sessions, and health logs back to a clean starting slate.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setResetConfirmOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-medium text-[var(--c-mid)] hover:bg-[var(--c-tint)]/60"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                resetAllData();
                setResetConfirmOpen(false);
              }}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-rose-600 text-white hover:bg-rose-700"
            >
              Yes, Reset Everything
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
