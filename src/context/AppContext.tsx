import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AppDataState,
  AssignmentItem,
  DailyHealthLog,
  DayOfWeek,
  DayFocusOption,
  DevModule,
  DevTrack,
  DSAProblem,
  FocusCategory,
  FocusSession,
  NavTab,
  NotificationSettings,
  ProjectItem,
  ReminderAlert,
  SleepSettings,
  TaskItem,
} from '../types/app';
import {
  createEmptyHealthLog,
  createInitialAppState,
  localStorageAdapter,
} from '../services/storage';
import {
  addDays,
  getBedtimeCountdown,
  getDayOfWeekName,
  getLocalDateStr,
  isAssignmentOverdue,
} from '../utils/dateUtils';

export type QuickActionModalType =
  | null
  | 'task'
  | 'assignment'
  | 'dsa'
  | 'dev'
  | 'project';

interface AppContextValue {
  state: AppDataState;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  quickActionModal: QuickActionModalType;
  setQuickActionModal: (modal: QuickActionModalType) => void;
  notificationCentreOpen: boolean;
  setNotificationCentreOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // Tasks
  addTask: (task: Omit<TaskItem, 'id' | 'createdAt' | 'completed'>) => void;
  updateTask: (id: string, patch: Partial<TaskItem>) => void;
  toggleTaskComplete: (id: string) => void;
  deleteTask: (id: string) => void;

  // DSA
  addDSAProblem: (problem: Omit<DSAProblem, 'id' | 'createdAt'>) => void;
  updateDSAProblem: (id: string, patch: Partial<DSAProblem>) => void;
  deleteDSAProblem: (id: string) => void;
  logDSATime: (minutes: number, problemId?: string) => void;
  setDSADailyTarget: (minutes: number) => void;

  // Development
  addDevModule: (module: Omit<DevModule, 'id' | 'createdAt'>) => void;
  updateDevModule: (id: string, patch: Partial<DevModule>) => void;
  deleteDevModule: (id: string) => void;
  logDevHours: (track: DevTrack, hours: number, note: string, moduleId?: string) => void;
  updateWeeklyScheduleDay: (day: DayOfWeek, focus: DayFocusOption) => void;

  // Assignments
  addAssignment: (assignment: Omit<AssignmentItem, 'id' | 'createdAt'>) => void;
  updateAssignment: (id: string, patch: Partial<AssignmentItem>) => void;
  deleteAssignment: (id: string) => void;

  // Projects
  addProject: (project: Omit<ProjectItem, 'id' | 'updatedAt'>) => void;
  updateProject: (id: string, patch: Partial<ProjectItem>) => void;
  deleteProject: (id: string) => void;

  // Health & Sleep
  getTodayHealth: () => DailyHealthLog;
  updateTodayHealth: (updater: (prev: DailyHealthLog) => DailyHealthLog) => void;
  setDefaultWaterGoal: (goalMl: number) => void;
  updateSleepSettings: (settings: SleepSettings) => void;

  // Focus
  recordFocusSession: (durationMinutes: number, category: FocusCategory, label: string, autoLogStudy: boolean) => void;

  // Notifications
  updateNotificationSettings: (patch: Partial<NotificationSettings>) => void;
  requestBrowserNotificationPermission: () => Promise<string>;
  snoozeReminder: (id: string, minutes: number) => void;
  dismissReminder: (id: string) => void;
  activeReminders: ReminderAlert[];

  // Backup / Reset
  importAppData: (rawJson: string) => { ok: true } | { ok: false; error: string };
  exportAppData: () => string;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppDataState>(() => localStorageAdapter.load());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [quickActionModal, setQuickActionModal] = useState<QuickActionModalType>(null);
  const [notificationCentreOpen, setNotificationCentreOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    localStorageAdapter.save(state);
  }, [state]);

  // Tasks
  const addTask = (task: Omit<TaskItem, 'id' | 'createdAt' | 'completed'>) => {
    const newTask: TaskItem = {
      ...task,
      id: makeId('task'),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
    showToast('Task added to your planner');
  };

  const updateTask = (id: string, patch: Partial<TaskItem>) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  };

  const toggleTaskComplete = (id: string) => {
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === id);
      if (!target) return prev;
      const nowCompleted = !target.completed;
      let updatedTasks = prev.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: nowCompleted,
              completedAt: nowCompleted ? new Date().toISOString() : undefined,
            }
          : t
      );

      // If completing a recurring task, automatically schedule the next occurrence if not already created
      if (nowCompleted && target.recurring !== 'none') {
        const baseDate = target.dueDate || getLocalDateStr();
        let nextDate = addDays(baseDate, 1);
        if (target.recurring === 'weekly') {
          nextDate = addDays(baseDate, 7);
        } else if (target.recurring === 'weekdays') {
          const [y, m, d] = baseDate.split('-').map(Number);
          const dt = new Date(y, m - 1, d);
          const day = dt.getDay();
          if (day === 5) nextDate = addDays(baseDate, 3); // Fri -> Mon
          else if (day === 6) nextDate = addDays(baseDate, 2); // Sat -> Mon
        }

        const duplicateExists = updatedTasks.some(
          (t) =>
            !t.completed &&
            t.title === target.title &&
            t.dueDate === nextDate &&
            t.category === target.category
        );

        if (!duplicateExists) {
          updatedTasks = [
            {
              ...target,
              id: makeId('task'),
              dueDate: nextDate,
              completed: false,
              completedAt: undefined,
              createdAt: new Date().toISOString(),
            },
            ...updatedTasks,
          ];
        }
      }

      return { ...prev, tasks: updatedTasks };
    });
  };

  const deleteTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
    showToast('Task removed');
  };

  // DSA
  const addDSAProblem = (problem: Omit<DSAProblem, 'id' | 'createdAt'>) => {
    const newProblem: DSAProblem = {
      ...problem,
      id: makeId('dsa'),
      createdAt: getLocalDateStr(),
    };
    setState((prev) => ({
      ...prev,
      dsaProblems: [newProblem, ...prev.dsaProblems],
    }));
    showToast('DSA problem saved');
  };

  const updateDSAProblem = (id: string, patch: Partial<DSAProblem>) => {
    setState((prev) => ({
      ...prev,
      dsaProblems: prev.dsaProblems.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const deleteDSAProblem = (id: string) => {
    setState((prev) => ({
      ...prev,
      dsaProblems: prev.dsaProblems.filter((p) => p.id !== id),
    }));
    showToast('DSA problem deleted');
  };

  const logDSATime = (minutes: number, problemId?: string) => {
    if (minutes <= 0) return;
    const today = getLocalDateStr();
    setState((prev) => {
      const existingLog = prev.dsaDailyLogs.find((l) => l.date === today);
      const nextDailyLogs = existingLog
        ? prev.dsaDailyLogs.map((l) =>
            l.date === today ? { ...l, minutes: l.minutes + minutes } : l
          )
        : [...prev.dsaDailyLogs, { date: today, minutes }];

      const nextProblems = problemId
        ? prev.dsaProblems.map((p) =>
            p.id === problemId
              ? {
                  ...p,
                  timeSpentMinutes: p.timeSpentMinutes + minutes,
                  dateStarted: p.dateStarted || today,
                  status: p.status === 'Not Started' ? 'In Progress' : p.status,
                }
              : p
          )
        : prev.dsaProblems;

      return {
        ...prev,
        dsaDailyLogs: nextDailyLogs,
        dsaProblems: nextProblems,
      };
    });
    showToast(`Logged ${minutes}m of DSA practice`);
  };

  const setDSADailyTarget = (minutes: number) => {
    setState((prev) => ({ ...prev, dsaDailyTargetMinutes: Math.max(30, minutes) }));
  };

  // Development
  const addDevModule = (module: Omit<DevModule, 'id' | 'createdAt'>) => {
    const newMod: DevModule = {
      ...module,
      id: makeId('dev'),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      devModules: [newMod, ...prev.devModules],
    }));
    showToast(`${module.track === 'java' ? 'Java' : 'MERN'} learning module added`);
  };

  const updateDevModule = (id: string, patch: Partial<DevModule>) => {
    setState((prev) => ({
      ...prev,
      devModules: prev.devModules.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const deleteDevModule = (id: string) => {
    setState((prev) => ({
      ...prev,
      devModules: prev.devModules.filter((m) => m.id !== id),
    }));
    showToast('Learning module removed');
  };

  const logDevHours = (track: DevTrack, hours: number, note: string, moduleId?: string) => {
    if (hours <= 0) return;
    const today = getLocalDateStr();
    setState((prev) => ({
      ...prev,
      devStudyLogs: [
        {
          id: makeId('devlog'),
          date: today,
          track,
          hours,
          note,
        },
        ...prev.devStudyLogs,
      ],
      devModules: moduleId
        ? prev.devModules.map((m) =>
            m.id === moduleId
              ? { ...m, hoursLogged: Number((m.hoursLogged + hours).toFixed(2)), lastStudiedDate: today }
              : m
          )
        : prev.devModules,
    }));
    showToast(`Logged ${hours}h for ${track === 'java' ? 'Java Full Stack' : 'MERN Stack'}`);
  };

  const updateWeeklyScheduleDay = (day: DayOfWeek, focus: DayFocusOption) => {
    setState((prev) => ({
      ...prev,
      weeklySchedule: {
        ...prev.weeklySchedule,
        [day]: focus,
      },
    }));
    showToast(`${day} schedule updated to ${focus}`);
  };

  // Assignments
  const addAssignment = (assignment: Omit<AssignmentItem, 'id' | 'createdAt'>) => {
    const newA: AssignmentItem = {
      ...assignment,
      id: makeId('assign'),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      assignments: [newA, ...prev.assignments],
    }));
    showToast('Assignment added');
  };

  const updateAssignment = (id: string, patch: Partial<AssignmentItem>) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  };

  const deleteAssignment = (id: string) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.filter((a) => a.id !== id),
    }));
    showToast('Assignment deleted');
  };

  // Projects
  const addProject = (project: Omit<ProjectItem, 'id' | 'updatedAt'>) => {
    const newP: ProjectItem = {
      ...project,
      id: makeId('proj'),
      updatedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      projects: [newP, ...prev.projects],
    }));
    showToast('Project created');
  };

  const updateProject = (id: string, patch: Partial<ProjectItem>) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
      ),
    }));
  };

  const deleteProject = (id: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
    showToast('Project removed');
  };

  // Health & Sleep
  const getTodayHealth = useCallback((): DailyHealthLog => {
    const today = getLocalDateStr();
    return (
      state.healthLogs[today] || createEmptyHealthLog(today, state.defaultWaterGoalMl || 2500)
    );
  }, [state.healthLogs, state.defaultWaterGoalMl]);

  const updateTodayHealth = (updater: (prev: DailyHealthLog) => DailyHealthLog) => {
    const today = getLocalDateStr();
    setState((prev) => {
      const current =
        prev.healthLogs[today] || createEmptyHealthLog(today, prev.defaultWaterGoalMl || 2500);
      return {
        ...prev,
        healthLogs: {
          ...prev.healthLogs,
          [today]: updater(current),
        },
      };
    });
  };

  const setDefaultWaterGoal = (goalMl: number) => {
    const clamped = Math.max(500, Math.min(6000, goalMl));
    const today = getLocalDateStr();
    setState((prev) => {
      const current = prev.healthLogs[today] || createEmptyHealthLog(today, clamped);
      return {
        ...prev,
        defaultWaterGoalMl: clamped,
        healthLogs: {
          ...prev.healthLogs,
          [today]: { ...current, waterGoalMl: clamped },
        },
      };
    });
  };

  const updateSleepSettings = (settings: SleepSettings) => {
    setState((prev) => ({ ...prev, sleepSettings: settings }));
    showToast('Sleep schedule saved');
  };

  // Focus
  const recordFocusSession = (
    durationMinutes: number,
    category: FocusCategory,
    label: string,
    autoLogStudy: boolean
  ) => {
    const today = getLocalDateStr();
    const session: FocusSession = {
      id: makeId('focus'),
      date: today,
      completedAt: new Date().toISOString(),
      durationMinutes,
      category,
      label,
    };

    setState((prev) => {
      let nextDsaLogs = prev.dsaDailyLogs;
      let nextDevLogs = prev.devStudyLogs;

      if (autoLogStudy) {
        if (category === 'DSA') {
          const existing = prev.dsaDailyLogs.find((l) => l.date === today);
          nextDsaLogs = existing
            ? prev.dsaDailyLogs.map((l) =>
                l.date === today ? { ...l, minutes: l.minutes + durationMinutes } : l
              )
            : [...prev.dsaDailyLogs, { date: today, minutes: durationMinutes }];
        } else if (category === 'Java' || category === 'MERN') {
          nextDevLogs = [
            {
              id: makeId('devlog'),
              date: today,
              track: category === 'Java' ? 'java' : 'mern',
              hours: Number((durationMinutes / 60).toFixed(2)),
              note: label || 'Focus Room session',
            },
            ...prev.devStudyLogs,
          ];
        }
      }

      return {
        ...prev,
        focusSessions: [session, ...prev.focusSessions],
        dsaDailyLogs: nextDsaLogs,
        devStudyLogs: nextDevLogs,
      };
    });

    showToast(`Completed ${durationMinutes}m ${category} focus session`);
  };

  // Notifications
  const updateNotificationSettings = (patch: Partial<NotificationSettings>) => {
    setState((prev) => ({
      ...prev,
      notificationSettings: { ...prev.notificationSettings, ...patch },
    }));
  };

  const requestBrowserNotificationPermission = async (): Promise<string> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    const result = await window.Notification.requestPermission();
    updateNotificationSettings({ browserEnabled: result === 'granted' });
    return result;
  };

  const snoozeReminder = (id: string, minutes: number) => {
    const until = new Date(Date.now() + minutes * 60000).toISOString();
    setState((prev) => ({
      ...prev,
      reminderAlerts: prev.reminderAlerts.map((r) =>
        r.id === id ? { ...r, snoozedUntil: until } : r
      ),
    }));
    showToast(`Reminder snoozed for ${minutes} minutes`);
  };

  const dismissReminder = (id: string) => {
    const today = getLocalDateStr();
    setState((prev) => ({
      ...prev,
      reminderAlerts: prev.reminderAlerts.map((r) =>
        r.id === id ? { ...r, dismissedForDate: today } : r
      ),
    }));
  };

  // Periodic reminder evaluator (runs every 60s when app is open; never requests browser permission automatically)
  useEffect(() => {
    const evaluateReminders = () => {
      const now = new Date();
      const today = getLocalDateStr(now);
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const ns = state.notificationSettings;
      const health = state.healthLogs[today] || createEmptyHealthLog(today, state.defaultWaterGoalMl);

      const candidates: Omit<ReminderAlert, 'id' | 'createdAt'>[] = [];

      // 1. Water reminder if below goal
      if (ns.waterEnabled && health.waterMl < health.waterGoalMl && now.getHours() >= 8 && now.getHours() <= 22) {
        const slot = Math.floor((now.getHours() * 60 + now.getMinutes()) / ns.waterIntervalMinutes);
        candidates.push({
          key: `water-${today}-${slot}`,
          category: 'water',
          title: 'Hydration check-in',
          message: `You have had ${health.waterMl} ml of your ${health.waterGoalMl} ml water goal today. Take a gentle sip.`,
        });
      }

      // 2. Meal reminders
      if (ns.mealsEnabled) {
        if (!health.meals.breakfast && hhmm >= ns.breakfastTime && hhmm < '11:30') {
          candidates.push({
            key: `meal-breakfast-${today}`,
            category: 'meal',
            title: 'Breakfast reminder',
            message: 'Nourish yourself with a calm breakfast before diving into placement prep.',
          });
        }
        if (!health.meals.lunch && hhmm >= ns.lunchTime && hhmm < '15:30') {
          candidates.push({
            key: `meal-lunch-${today}`,
            category: 'meal',
            title: 'Lunch break reminder',
            message: 'Step away from your screen and enjoy lunch.',
          });
        }
        if (!health.meals.dinner && hhmm >= ns.dinnerTime && hhmm < '22:30') {
          candidates.push({
            key: `meal-dinner-${today}`,
            category: 'meal',
            title: 'Dinner reminder',
            message: 'Time for dinner and unwinding from heavy study.',
          });
        }
      }

      // 3. Study reminder
      if (ns.studyEnabled && hhmm >= ns.studyTime && hhmm < '22:00') {
        const dayFocus = state.weeklySchedule[getDayOfWeekName(now)];
        candidates.push({
          key: `study-${today}`,
          category: 'study',
          title: `Today's study track: ${dayFocus}`,
          message: 'Ready for your DSA & development block? Check assignments first, then start your Focus timer.',
        });
      }

      // 4. Assignments due today or overdue
      if (ns.assignmentsEnabled) {
        const dueOrOverdue = state.assignments.filter(
          (a) =>
            a.status !== 'Completed' &&
            a.status !== 'Submitted' &&
            (a.deadlineDate === today || isAssignmentOverdue(a.deadlineDate, a.deadlineTime, a.status))
        );
        if (dueOrOverdue.length > 0) {
          candidates.push({
            key: `assign-${today}-${dueOrOverdue.length}`,
            category: 'assignment',
            title: `${dueOrOverdue.length} assignment${dueOrOverdue.length > 1 ? 's' : ''} need attention`,
            message: `${dueOrOverdue[0].name} (${dueOrOverdue[0].subject}) is due ${dueOrOverdue[0].deadlineDate === today ? 'today' : dueOrOverdue[0].deadlineDate}.`,
          });
        }
      }

      // 5. Bedtime wind-down
      if (ns.bedtimeEnabled) {
        const sleepInfo = getBedtimeCountdown(state.sleepSettings.preferredBedtime, state.sleepSettings.windDownMinutes);
        if (sleepInfo.isWindDownWindow) {
          candidates.push({
            key: `bedtime-${today}`,
            category: 'bedtime',
            title: sleepInfo.isPastBedtime ? 'Past preferred bedtime' : 'Time to wind down',
            message: sleepInfo.isPastBedtime
              ? `It is ${sleepInfo.formatted}. Wrap up your notes and rest well tonight.`
              : `Bedtime is in ${sleepInfo.formatted}. Begin skincare, stretching, and screen wind-down.`,
          });
        }
      }

      // 6. Weekly review
      if (ns.weeklyReviewEnabled && getDayOfWeekName(now) === ns.weeklyReviewDay && hhmm >= ns.weeklyReviewTime) {
        candidates.push({
          key: `weekly-${today}`,
          category: 'weekly',
          title: 'Weekly reflection & review',
          message: 'Open Weekly Analytics to review your DSA, Java/MERN hours, and habits for this week.',
        });
      }

      if (candidates.length === 0) return;

      setState((prev) => {
        const existingKeys = new Set(prev.reminderAlerts.map((a) => a.key));
        const newAlerts: ReminderAlert[] = [];
        for (const c of candidates) {
          if (!existingKeys.has(c.key)) {
            const alert: ReminderAlert = {
              ...c,
              id: makeId('rem'),
              createdAt: new Date().toISOString(),
            };
            newAlerts.push(alert);

            if (
              prev.notificationSettings.browserEnabled &&
              typeof window !== 'undefined' &&
              'Notification' in window &&
              window.Notification.permission === 'granted'
            ) {
              try {
                new window.Notification(alert.title, { body: alert.message });
              } catch {
                // Ignore Notification constructor errors in restricted iframes
              }
            }
          }
        }
        if (newAlerts.length === 0) return prev;
        return {
          ...prev,
          reminderAlerts: [...newAlerts, ...prev.reminderAlerts].slice(0, 30),
        };
      });
    };

    evaluateReminders();
    const interval = setInterval(evaluateReminders, 60000);
    return () => clearInterval(interval);
  }, [
    state.notificationSettings,
    state.healthLogs,
    state.defaultWaterGoalMl,
    state.assignments,
    state.sleepSettings,
    state.weeklySchedule,
  ]);

  const todayStr = getLocalDateStr();
  const nowIso = new Date().toISOString();
  const activeReminders = state.reminderAlerts.filter(
    (r) =>
      r.dismissedForDate !== todayStr &&
      (!r.snoozedUntil || r.snoozedUntil <= nowIso)
  );

  // Backup / Import / Reset
  const importAppData = (rawJson: string): { ok: true } | { ok: false; error: string } => {
    const res = localStorageAdapter.validateAndParseImport(rawJson);
    if (!res.ok) return res;
    setState(res.data);
    showToast('Backup restored successfully');
    return { ok: true };
  };

  const exportAppData = (): string => {
    return localStorageAdapter.exportJson(state);
  };

  const resetAllData = () => {
    const fresh = createInitialAppState();
    setState(fresh);
    showToast('Workspace reset to clean defaults');
  };

  return (
    <AppContext.Provider
      value={{
        state,
        activeTab,
        setActiveTab,
        quickActionModal,
        setQuickActionModal,
        notificationCentreOpen,
        setNotificationCentreOpen,
        toastMessage,
        showToast,
        addTask,
        updateTask,
        toggleTaskComplete,
        deleteTask,
        addDSAProblem,
        updateDSAProblem,
        deleteDSAProblem,
        logDSATime,
        setDSADailyTarget,
        addDevModule,
        updateDevModule,
        deleteDevModule,
        logDevHours,
        updateWeeklyScheduleDay,
        addAssignment,
        updateAssignment,
        deleteAssignment,
        addProject,
        updateProject,
        deleteProject,
        getTodayHealth,
        updateTodayHealth,
        setDefaultWaterGoal,
        updateSleepSettings,
        recordFocusSession,
        updateNotificationSettings,
        requestBrowserNotificationPermission,
        snoozeReminder,
        dismissReminder,
        activeReminders,
        importAppData,
        exportAppData,
        resetAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
