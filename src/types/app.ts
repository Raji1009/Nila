export type NavTab =
  | 'home'
  | 'tasks'
  | 'dsa'
  | 'dev'
  | 'assignments'
  | 'projects'
  | 'health'
  | 'focus'
  | 'analytics'
  | 'settings';

export type TaskCategory =
  | 'DSA'
  | 'Java Full Stack'
  | 'MERN Stack'
  | 'College Assignments'
  | 'Projects'
  | 'Health'
  | 'Personal';

export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent';

export type RecurringRule = 'none' | 'daily' | 'weekdays' | 'weekly';

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: Priority;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:mm or ''
  recurring: RecurringRule;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export type DSADifficulty = 'Easy' | 'Medium' | 'Hard';
export type DSAStatus = 'Not Started' | 'In Progress' | 'Solved' | 'Needs Revision';

export interface DSAProblem {
  id: string;
  name: string;
  topic: string;
  difficulty: DSADifficulty;
  link: string;
  dateStarted: string;
  dateCompleted: string;
  timeSpentMinutes: number;
  solutionNotes: string;
  approach: string;
  revisionDate: string;
  status: DSAStatus;
  createdAt: string;
}

export interface DSADailyLog {
  date: string; // YYYY-MM-DD
  minutes: number;
}

export type DevTrack = 'java' | 'mern';
export type DevModuleStatus = 'Planned' | 'Watching Video' | 'Practicing Code' | 'Completed';

export interface DevModule {
  id: string;
  track: DevTrack;
  videoTitle: string;
  videoLink: string;
  chapter: string;
  topic: string;
  videoPercent: number;
  codingPracticeDone: boolean;
  codingPracticeNotes: string;
  projectImplementation: string;
  notes: string;
  status: DevModuleStatus;
  hoursLogged: number;
  lastStudiedDate: string;
  createdAt: string;
}

export type DayOfWeek =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export type DayFocusOption =
  | 'Java'
  | 'MERN'
  | 'MERN & Project'
  | 'Java & Project'
  | 'Revision & Project'
  | 'College & Rest';

export type WeeklySchedule = Record<DayOfWeek, DayFocusOption>;

export interface DevStudyLog {
  id: string;
  date: string; // YYYY-MM-DD
  track: DevTrack;
  hours: number;
  note: string;
}

export type AssignmentStatus = 'Pending' | 'In Progress' | 'Completed' | 'Submitted';

export interface AssignmentItem {
  id: string;
  name: string;
  subject: string;
  assignedDate: string;
  deadlineDate: string;
  deadlineTime: string;
  priority: Priority;
  estimatedMinutes: number;
  status: AssignmentStatus;
  submissionDate: string;
  notes: string;
  createdAt: string;
}

export interface ProjectChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface ProjectBugItem {
  id: string;
  text: string;
  fixed: boolean;
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  techStack: string[];
  features: ProjectChecklistItem[];
  pendingTasks: ProjectChecklistItem[];
  bugs: ProjectBugItem[];
  githubUrl: string;
  liveUrl: string;
  progress: number; // 0-100
  nextMilestone: string;
  updatedAt: string;
}

export type MoodOption =
  | 'Calm'
  | 'Happy'
  | 'Grateful'
  | 'Motivated'
  | 'Tired'
  | 'Overwhelmed';

export interface DailyHealthLog {
  date: string; // YYYY-MM-DD
  waterMl: number;
  waterGoalMl: number;
  meals: {
    breakfast: boolean;
    lunch: boolean;
    dinner: boolean;
  };
  activities: {
    yogaMins: number;
    walkingMins: number;
    stretchingMins: number;
    exerciseBreaks: number;
  };
  personalCare: {
    skincareAm: boolean;
    skincarePm: boolean;
    relaxation: boolean;
    gratitude: string;
  };
  mood: MoodOption | null;
  moodNote: string;
}

export interface SleepSettings {
  preferredBedtime: string; // HH:mm
  preferredWakeTime: string; // HH:mm
  windDownMinutes: number;
}

export type FocusCategory = 'DSA' | 'Java' | 'MERN' | 'Assignments';

export interface FocusSession {
  id: string;
  date: string; // YYYY-MM-DD
  completedAt: string;
  durationMinutes: number;
  category: FocusCategory;
  label: string;
}

export interface NotificationSettings {
  browserEnabled: boolean;
  waterEnabled: boolean;
  waterIntervalMinutes: number; // e.g., 90 or 120
  mealsEnabled: boolean;
  breakfastTime: string;
  lunchTime: string;
  dinnerTime: string;
  studyEnabled: boolean;
  studyTime: string;
  breaksEnabled: boolean;
  breakIntervalMinutes: number;
  assignmentsEnabled: boolean;
  bedtimeEnabled: boolean;
  weeklyReviewEnabled: boolean;
  weeklyReviewDay: DayOfWeek;
  weeklyReviewTime: string;
}

export interface ReminderAlert {
  id: string;
  key: string;
  category: 'water' | 'meal' | 'study' | 'break' | 'assignment' | 'bedtime' | 'weekly';
  title: string;
  message: string;
  createdAt: string;
  snoozedUntil?: string;
  dismissedForDate?: string;
}

export interface AppDataState {
  version: number;
  tasks: TaskItem[];
  dsaProblems: DSAProblem[];
  dsaDailyLogs: DSADailyLog[];
  dsaDailyTargetMinutes: number;
  devModules: DevModule[];
  devStudyLogs: DevStudyLog[];
  weeklySchedule: WeeklySchedule;
  assignments: AssignmentItem[];
  projects: ProjectItem[];
  healthLogs: Record<string, DailyHealthLog>;
  defaultWaterGoalMl: number;
  sleepSettings: SleepSettings;
  focusSessions: FocusSession[];
  notificationSettings: NotificationSettings;
  reminderAlerts: ReminderAlert[];
}
