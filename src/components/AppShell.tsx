import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarCheck,
  Code2,
  FolderGit2,
  Heart,
  Home,
  LayoutGrid,
  Settings,
  Timer,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NavTab } from '../types/app';
import { ButterflyIcon } from './BlueMotifs';
import { getDayOfWeekName, getLocalDateStr } from '../utils/dateUtils';

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'tasks', label: 'Daily Tasks', icon: CalendarCheck },
  { id: 'dsa', label: 'DSA Sheet', icon: Code2 },
  { id: 'dev', label: 'Java & MERN', icon: BookOpen },
  { id: 'assignments', label: 'Assignments', icon: LayoutGrid },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'health', label: 'Self-Care', icon: Heart },
  { id: 'focus', label: 'Focus Mode', icon: Timer },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Reminders & Data', icon: Settings },
];

const MOBILE_PRIMARY_TABS: NavTab[] = ['home', 'tasks', 'dsa', 'focus'];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    state,
    activeTab,
    setActiveTab,
    activeReminders,
    setNotificationCentreOpen,
    toastMessage,
  } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const todayDay = getDayOfWeekName();
  const todayFocus = state.weeklySchedule[todayDay];
  const todayStr = getLocalDateStr();
  const pendingTasksCount = state.tasks.filter(
    (t) => !t.completed && t.dueDate <= todayStr
  ).length;

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Home';

  return (
    <div className="min-h-screen bg-[var(--c-bg)] text-[var(--c-ink)] flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-gradient-to-b from-[var(--c-wash)] via-[var(--c-wash)] to-[var(--c-wash2)] border-r border-[var(--c-line)] z-30">
        <div className="px-5 pt-6 pb-4 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl overflow-hidden border border-[var(--c-pop)] bg-[var(--c-tint)] shrink-0 flex items-center justify-center">
            {!avatarFailed ? (
              <img
                src="/src/assets/images/raji_avatar_dreamy_1797309398705.jpg"
                alt="Raji profile illustration"
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <ButterflyIcon className="w-6 h-6" />
            )}
          </div>
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="text-left font-display font-semibold text-base text-[var(--c-ink)] truncate block hover:text-[var(--c-mid)] transition-colors"
            >
              Raji’s Blue Era
            </button>
            <p className="text-xs text-[var(--c-muted)] truncate">My Little Universe</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-[var(--c-ink)] shadow-[0_2px_10px_rgba(84,122,157,0.08)] border border-[var(--c-line)]'
                    : 'text-[var(--c-mid)] hover:bg-white/60 hover:text-[var(--c-ink)]'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[var(--c-mid)]' : 'text-[var(--c-muted)]'}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'tasks' && pendingTasksCount > 0 && (
                  <span className="text-xs font-mono tabular-nums text-[var(--c-muted)]">
                    {pendingTasksCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[var(--c-tint)]">
          <div className="rounded-xl bg-white/80 border border-[var(--c-line)] px-3.5 py-3">
            <p className="text-xs text-[var(--c-muted)]">Today’s Dev Track</p>
            <p className="text-sm font-semibold text-[var(--c-ink)] mt-0.5 truncate">
              {todayDay} · {todayFocus}
            </p>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        {/* Top Bar: 3-zone clean contract */}
        <header className="sticky top-0 z-20 h-14 bg-[var(--c-bg)]/90 backdrop-blur-md border-b border-[var(--c-tint)] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <ButterflyIcon className="w-5 h-5 shrink-0 md:hidden" />
            <span className="font-display font-semibold text-base text-[var(--c-ink)] whitespace-nowrap truncate">
              {activeNavLabel}
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs text-[var(--c-muted)] whitespace-nowrap">
            <span>{todayDay}</span>
            <span aria-hidden="true">·</span>
            <span>Track: {todayFocus}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              DSA Target {(state.dsaDailyTargetMinutes / 60).toFixed(1)}h
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setNotificationCentreOpen(true)}
              className="relative min-h-[40px] px-3.5 py-2 rounded-xl border border-[var(--c-line)] bg-white hover:bg-[var(--c-wash)] text-xs font-medium text-[var(--c-ink)] flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              aria-label="Open Notification Centre"
            >
              <Bell className="w-4 h-4 text-[var(--c-mid)]" />
              <span className="hidden sm:inline">Reminders</span>
              {activeReminders.length > 0 && (
                <span className="font-mono tabular-nums text-xs font-semibold text-[var(--c-mid)]">
                  ({activeReminders.length})
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation (within 15% mobile sticky cap) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-[var(--c-bg)]/95 backdrop-blur-md border-t border-[var(--c-tint)] grid grid-cols-5 items-center px-1"
        aria-label="Mobile navigation"
      >
        {MOBILE_PRIMARY_TABS.map((tabId) => {
          const item = NAV_ITEMS.find((n) => n.id === tabId)!;
          const Icon = item.icon;
          const isActive = activeTab === tabId;
          return (
            <button
              key={tabId}
              type="button"
              onClick={() => {
                setActiveTab(tabId);
                setMobileMenuOpen(false);
              }}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                isActive ? 'text-[var(--c-ink)]' : 'text-[var(--c-muted)]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-[64px]">{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            mobileMenuOpen ? 'text-[var(--c-ink)]' : 'text-[var(--c-muted)]'
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-[var(--c-ink)]/25 backdrop-blur-xs flex items-end"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-full bg-[var(--c-bg)] rounded-t-3xl border-t border-[var(--c-line)] p-5 pb-8 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="font-display font-semibold text-base text-[var(--c-ink)]">
                Raji’s Universe
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[var(--c-mid)]"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`min-h-[44px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium border text-left ${
                      isActive
                        ? 'bg-[var(--c-tint)] border-[var(--c-pop)] text-[var(--c-ink)]'
                        : 'bg-white border-[var(--c-line)] text-[var(--c-mid)]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Gentle Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 bg-[var(--c-ink)] text-[var(--c-bg)] text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
