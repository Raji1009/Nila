import {
  AppDataState,
  DailyHealthLog,
  DSAProblem,
  WeeklySchedule,
} from '../types/app';
import { getLocalDateStr } from '../utils/dateUtils';

const STORAGE_KEY = 'rajis_blue_era_universe_v1';

export const MOTIVATIONAL_QUOTES: { text: string; author: string }[] = [
  {
    text: 'Small, steady steps in quiet mornings build the dream career you once only imagined.',
    author: 'Blue Era Note',
  },
  {
    text: 'Consistency beats intensity when you are building both skills and peace of mind.',
    author: 'Placement Prep Journal',
  },
  {
    text: 'Drink water, unclench your jaw, solve one problem cleanly, and trust your timeline.',
    author: 'Self-Care Reminder',
  },
  {
    text: 'Every bug you debug and every DSA pattern you master is a brick in your confidence.',
    author: 'Engineering Diary',
  },
  {
    text: 'You do not have to finish the whole mountain today—just take the next gentle step upward.',
    author: 'Morning Sky',
  },
  {
    text: 'Protect your sleep like your career depends on it—because clarity is your superpower.',
    author: 'Moonlight Note',
  },
];

export const DSA_TOPICS = [
  'Arrays',
  '2D Arrays & Strings',
  'Bit Manipulation',
  'Recursion & Backtracking',
  'Divide & Conquer',
  'Linked List',
  'Stacks & Queues',
  'Greedy Algorithms',
  'Binary Trees',
  'Binary Search Trees',
  'Heaps & Priority Queues',
  'Hashing',
  'Tries',
  'Graphs',
  'Dynamic Programming',
  'Segment Trees',
];

export const DEFAULT_WEEKLY_SCHEDULE: WeeklySchedule = {
  Monday: 'Java',
  Tuesday: 'MERN',
  Wednesday: 'Java',
  Thursday: 'MERN',
  Friday: 'Java',
  Saturday: 'MERN & Project',
  Sunday: 'Revision & Project',
};

export function createEmptyHealthLog(date: string, waterGoalMl = 2500): DailyHealthLog {
  return {
    date,
    waterMl: 0,
    waterGoalMl,
    meals: {
      breakfast: false,
      lunch: false,
      dinner: false,
    },
    activities: {
      yogaMins: 0,
      walkingMins: 0,
      stretchingMins: 0,
      exerciseBreaks: 0,
    },
    personalCare: {
      skincareAm: false,
      skincarePm: false,
      relaxation: false,
      gratitude: '',
    },
    mood: null,
    moodNote: '',
  };
}

export function createStarterDSAProblems(): DSAProblem[] {
  const today = getLocalDateStr();
  return [
    {
      id: 'dsa-starter-1',
      name: 'Maximum Subarray (Kadane’s Algorithm)',
      topic: 'Arrays',
      difficulty: 'Medium',
      link: 'https://leetcode.com/problems/maximum-subarray/',
      dateStarted: '',
      dateCompleted: '',
      timeSpentMinutes: 0,
      solutionNotes: '',
      approach: 'Running prefix sum reset to 0 when negative; track global max.',
      revisionDate: '',
      status: 'Not Started',
      createdAt: today,
    },
    {
      id: 'dsa-starter-2',
      name: 'Trapping Rain Water',
      topic: 'Arrays',
      difficulty: 'Hard',
      link: 'https://leetcode.com/problems/trapping-rain-water/',
      dateStarted: '',
      dateCompleted: '',
      timeSpentMinutes: 0,
      solutionNotes: '',
      approach: 'Two-pointer leftMax / rightMax or auxiliary prefix/suffix max arrays.',
      revisionDate: '',
      status: 'Not Started',
      createdAt: today,
    },
    {
      id: 'dsa-starter-3',
      name: 'Valid Anagram & Palindrome Check',
      topic: '2D Arrays & Strings',
      difficulty: 'Easy',
      link: 'https://leetcode.com/problems/valid-anagram/',
      dateStarted: '',
      dateCompleted: '',
      timeSpentMinutes: 0,
      solutionNotes: '',
      approach: 'Frequency array of size 26.',
      revisionDate: '',
      status: 'Not Started',
      createdAt: today,
    },
    {
      id: 'dsa-starter-4',
      name: 'N-Queens Problem',
      topic: 'Recursion & Backtracking',
      difficulty: 'Hard',
      link: 'https://leetcode.com/problems/n-queens/',
      dateStarted: '',
      dateCompleted: '',
      timeSpentMinutes: 0,
      solutionNotes: '',
      approach: 'Row-by-row placement with safe column/diagonal checks.',
      revisionDate: '',
      status: 'Not Started',
      createdAt: today,
    },
  ];
}

export function createInitialAppState(): AppDataState {
  const today = getLocalDateStr();

  return {
    version: 1,
    tasks: [
      {
        id: 'task-welcome-1',
        title: 'Check today’s college assignments before dev session',
        description: 'Review class notes and log any new deadlines in Assignments.',
        category: 'College Assignments',
        priority: 'High',
        dueDate: today,
        dueTime: '18:00',
        recurring: 'weekdays',
        completed: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'task-welcome-2',
        title: 'Apna College DSA Sheet practice block',
        description: 'Aim for focused problem solving and dry-run notes (3.5h daily goal).',
        category: 'DSA',
        priority: 'High',
        dueDate: today,
        dueTime: '20:30',
        recurring: 'daily',
        completed: false,
        createdAt: new Date().toISOString(),
      },
    ],
    dsaProblems: createStarterDSAProblems(),
    dsaDailyLogs: [],
    dsaDailyTargetMinutes: 210, // 3.5 hours
    devModules: [
      {
        id: 'dev-java-1',
        track: 'java',
        videoTitle: 'Coder Army Java Full Stack – Core Java & OOP Foundations',
        videoLink: 'https://www.youtube.com/@CoderArmy9',
        chapter: 'Module 01',
        topic: 'Object-Oriented Programming & Collections',
        videoPercent: 0,
        codingPracticeDone: false,
        codingPracticeNotes: '',
        projectImplementation: 'Build clean OOP service classes in Java.',
        notes: '',
        status: 'Planned',
        hoursLogged: 0,
        lastStudiedDate: '',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'dev-mern-1',
        track: 'mern',
        videoTitle: 'Apna College MERN Stack – React State, Routing & REST APIs',
        videoLink: 'https://www.youtube.com/@ApnaCollegeOfficial',
        chapter: 'Module 01',
        topic: 'Express Routes & React Component Architecture',
        videoPercent: 0,
        codingPracticeDone: false,
        codingPracticeNotes: '',
        projectImplementation: 'Implement CRUD endpoints and connect React state.',
        notes: '',
        status: 'Planned',
        hoursLogged: 0,
        lastStudiedDate: '',
        createdAt: new Date().toISOString(),
      },
    ],
    devStudyLogs: [],
    weeklySchedule: { ...DEFAULT_WEEKLY_SCHEDULE },
    assignments: [],
    projects: [
      {
        id: 'proj-starter-1',
        name: 'Placement Portfolio & Full-Stack Capstone',
        description: 'Flagship final-year project showcasing Java/MERN architecture and clean UI.',
        techStack: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB'],
        features: [
          { id: 'feat-1', text: 'Define core problem statement & schema', done: false },
          { id: 'feat-2', text: 'Build responsive frontend & API integration', done: false },
        ],
        pendingTasks: [
          { id: 'pt-1', text: 'Draft system architecture & database models', done: false },
        ],
        bugs: [],
        githubUrl: '',
        liveUrl: '',
        progress: 0,
        nextMilestone: 'Finalize architecture & repository setup',
        updatedAt: new Date().toISOString(),
      },
    ],
    healthLogs: {
      [today]: createEmptyHealthLog(today, 2500),
    },
    defaultWaterGoalMl: 2500,
    sleepSettings: {
      preferredBedtime: '23:00',
      preferredWakeTime: '06:30',
      windDownMinutes: 45,
    },
    focusSessions: [],
    notificationSettings: {
      browserEnabled: false,
      waterEnabled: true,
      waterIntervalMinutes: 90,
      mealsEnabled: true,
      breakfastTime: '08:30',
      lunchTime: '13:15',
      dinnerTime: '20:00',
      studyEnabled: true,
      studyTime: '17:30',
      breaksEnabled: true,
      breakIntervalMinutes: 50,
      assignmentsEnabled: true,
      bedtimeEnabled: true,
      weeklyReviewEnabled: true,
      weeklyReviewDay: 'Sunday',
      weeklyReviewTime: '19:00',
    },
    reminderAlerts: [],
  };
}

/**
 * Storage Adapter designed cleanly so Firebase Auth + Firestore
 * sync can replace or augment localStorage in a future version.
 */
export interface PersistenceAdapter {
  load(): AppDataState;
  save(state: AppDataState): void;
  exportJson(state: AppDataState): string;
  validateAndParseImport(rawJson: string): { ok: true; data: AppDataState } | { ok: false; error: string };
}

export const localStorageAdapter: PersistenceAdapter = {
  load(): AppDataState {
    const fallback = createInitialAppState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as Partial<AppDataState>;
      if (!parsed || typeof parsed !== 'object') return fallback;

      const today = getLocalDateStr();
      const mergedHealthLogs = parsed.healthLogs && typeof parsed.healthLogs === 'object' ? parsed.healthLogs : {};
      if (!mergedHealthLogs[today]) {
        mergedHealthLogs[today] = createEmptyHealthLog(today, parsed.defaultWaterGoalMl || 2500);
      }

      return {
        ...fallback,
        ...parsed,
        weeklySchedule: {
          ...fallback.weeklySchedule,
          ...(parsed.weeklySchedule || {}),
        },
        sleepSettings: {
          ...fallback.sleepSettings,
          ...(parsed.sleepSettings || {}),
        },
        notificationSettings: {
          ...fallback.notificationSettings,
          ...(parsed.notificationSettings || {}),
        },
        healthLogs: mergedHealthLogs,
      };
    } catch {
      return fallback;
    }
  },

  save(state: AppDataState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Failed to persist state to localStorage:', err);
    }
  },

  exportJson(state: AppDataState): string {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: "Raji's Blue Era – My Little Universe",
        data: state,
      },
      null,
      2
    );
  },

  validateAndParseImport(
    rawJson: string
  ): { ok: true; data: AppDataState } | { ok: false; error: string } {
    try {
      const parsed = JSON.parse(rawJson);
      const candidate = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;

      if (!candidate || typeof candidate !== 'object') {
        return { ok: false, error: 'Invalid JSON structure. Expected an object backup.' };
      }

      const requiredArrays = ['tasks', 'dsaProblems', 'devModules', 'assignments', 'projects'];
      for (const key of requiredArrays) {
        if (!Array.isArray(candidate[key])) {
          return {
            ok: false,
            error: `Backup file is missing a valid "${key}" list.`,
          };
        }
      }

      const fallback = createInitialAppState();
      const today = getLocalDateStr();
      const healthLogs = candidate.healthLogs && typeof candidate.healthLogs === 'object' ? candidate.healthLogs : {};
      if (!healthLogs[today]) {
        healthLogs[today] = createEmptyHealthLog(today, candidate.defaultWaterGoalMl || 2500);
      }

      return {
        ok: true,
        data: {
          ...fallback,
          ...candidate,
          weeklySchedule: {
            ...fallback.weeklySchedule,
            ...(candidate.weeklySchedule || {}),
          },
          sleepSettings: {
            ...fallback.sleepSettings,
            ...(candidate.sleepSettings || {}),
          },
          notificationSettings: {
            ...fallback.notificationSettings,
            ...(candidate.notificationSettings || {}),
          },
          healthLogs,
        },
      };
    } catch {
      return { ok: false, error: 'Could not parse JSON file. Please check the file format.' };
    }
  },
};
