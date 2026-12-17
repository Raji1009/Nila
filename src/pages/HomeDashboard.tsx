import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Code2,
  Droplets,
  FolderGit2,
  Moon,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CloudIllustration,
  CrescentStarMotif,
  FlowerBlossomMotif,
  ProgressBar,
  ProgressRing,
} from '../components/BlueMotifs';
import { MOTIVATIONAL_QUOTES } from '../services/storage';
import {
  formatDisplayDate,
  formatMinutesToHours,
  formatShortDate,
  getBedtimeCountdown,
  getDayOfWeekName,
  getGreeting,
  getLocalDateStr,
  getWeekDates,
  isAssignmentOverdue,
  isTaskOverdue,
} from '../utils/dateUtils';

export function HomeDashboard() {
  const {
    state,
    setActiveTab,
    setQuickActionModal,
    getTodayHealth,
    updateTodayHealth,
    toggleTaskComplete,
    showToast,
  } = useApp();

  const [now, setNow] = useState(() => new Date());
  const [quoteIdx, setQuoteIdx] = useState(() => new Date().getDate() % MOTIVATIONAL_QUOTES.length);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(id);
  }, []);

  const todayStr = getLocalDateStr(now);
  const todayDay = getDayOfWeekName(now);
  const todaySchedule = state.weeklySchedule[todayDay];
  const weekDates = getWeekDates(now);

  // Tasks today
  const todayTasks = state.tasks.filter(
    (t) => t.dueDate === todayStr || isTaskOverdue(t.dueDate, t.dueTime, t.completed)
  );
  const completedTodayCount = todayTasks.filter((t) => t.completed).length;
  const remainingTodayCount = todayTasks.filter((t) => !t.completed).length;
  const taskCompletionPct =
    todayTasks.length > 0 ? Math.round((completedTodayCount / todayTasks.length) * 100) : 0;

  // DSA today
  const todayDSALog = state.dsaDailyLogs.find((l) => l.date === todayStr);
  const dsaMinutesToday = todayDSALog?.minutes || 0;
  const dsaTargetMins = state.dsaDailyTargetMinutes || 210;
  const dsaPctToday = Math.min(100, Math.round((dsaMinutesToday / dsaTargetMins) * 100));
  const dsaSolvedTotal = state.dsaProblems.filter((p) => p.status === 'Solved').length;
  const nextDSAProblems = state.dsaProblems
    .filter((p) => p.status === 'In Progress' || p.status === 'Needs Revision' || p.status === 'Not Started')
    .slice(0, 3);

  // Dev progress
  const javaModules = state.devModules.filter((m) => m.track === 'java');
  const mernModules = state.devModules.filter((m) => m.track === 'mern');
  const avgJavaVideo =
    javaModules.length > 0
      ? Math.round(javaModules.reduce((acc, m) => acc + m.videoPercent, 0) / javaModules.length)
      : 0;
  const avgMernVideo =
    mernModules.length > 0
      ? Math.round(mernModules.reduce((acc, m) => acc + m.videoPercent, 0) / mernModules.length)
      : 0;

  // Assignments
  const openAssignments = state.assignments
    .filter((a) => a.status !== 'Completed' && a.status !== 'Submitted')
    .sort((a, b) => a.deadlineDate.localeCompare(b.deadlineDate));
  const todayAssignments = openAssignments.filter(
    (a) => a.deadlineDate === todayStr || isAssignmentOverdue(a.deadlineDate, a.deadlineTime, a.status)
  );

  // Projects
  const primaryProject = state.projects[0];
  const nextProjectTask = primaryProject?.pendingTasks.find((t) => !t.done);

  // Health & Sleep
  const health = getTodayHealth();
  const waterPct = Math.min(100, Math.round((health.waterMl / health.waterGoalMl) * 100));
  const sleepCountdown = getBedtimeCountdown(
    state.sleepSettings.preferredBedtime,
    state.sleepSettings.windDownMinutes
  );

  // Weekly Productivity Summary (real values)
  const weekDsaMins = state.dsaDailyLogs
    .filter((l) => weekDates.includes(l.date))
    .reduce((sum, l) => sum + l.minutes, 0);
  const weekDevHours = state.devStudyLogs
    .filter((l) => weekDates.includes(l.date))
    .reduce((sum, l) => sum + l.hours, 0);
  const weekFocusSessions = state.focusSessions.filter((s) => weekDates.includes(s.date)).length;
  const weekAssignmentsDone = state.assignments.filter(
    (a) =>
      (a.status === 'Completed' || a.status === 'Submitted') &&
      weekDates.includes(a.submissionDate || a.deadlineDate)
  ).length;

  const quote = MOTIVATIONAL_QUOTES[quoteIdx];

  const handleWaterAdd = (ml: number) => {
    updateTodayHealth((prev) => ({
      ...prev,
      waterMl: Math.max(0, prev.waterMl + ml),
    }));
    showToast(`+${ml} ml water logged`);
  };

  return (
    <div className="space-y-6">
      {/* Hero Sanctuary Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--c-line)] bg-gradient-to-br from-[var(--c-tint)] via-[var(--c-line)] to-[var(--c-wash2)] shadow-[0_8px_30px_rgba(84,122,157,0.08)]">
        {!heroImgFailed && (
          <img
            src="/src/assets/images/hero_blue_era_clouds_1797309398147.jpg"
            alt="Dreamy pastel blue clouds and butterflies"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-85"
          />
        )}
        <div className="relative z-10 bg-gradient-to-r from-[var(--c-bg)]/92 via-[var(--c-bg)]/78 to-[var(--c-bg)]/35 p-6 sm:p-8 lg:p-10">
          <div className="max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--c-mid)]">
              <span>{getGreeting(now)}</span>
              <span aria-hidden="true">·</span>
              <span>{formatDisplayDate(now)}</span>
            </div>

            <div className="space-y-2">
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--c-ink)] tracking-tight text-balance">
                ୨ৎ Raji's Blue Era 🦋
              </h1>
              <p className="text-sm sm:text-base text-[var(--c-ink)] font-medium">
                Building my dream career while enjoying my dream life.
              </p>
            </div>

            <div className="rounded-2xl bg-white/80 backdrop-blur-sm border border-[var(--c-line)] p-4 space-y-1.5 max-w-xl">
              <p className="text-sm text-[var(--c-ink)] leading-relaxed whitespace-pre-line">
                Welcome back, Raji! ☁️{'\n'}
                A new day, a new opportunity to become the person you've always dreamed of being.{'\n'}
                Let's make today count, one little step at a time. 🦋
              </p>
            </div>

            <div className="flex items-start justify-between gap-3 pt-1 max-w-xl">
              <p className="text-xs italic text-[var(--c-ink)] leading-relaxed">
                “{quote.text}” — {quote.author}
              </p>
              <button
                type="button"
                onClick={() => setQuoteIdx((i) => (i + 1) % MOTIVATIONAL_QUOTES.length)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl bg-white/80 border border-[var(--c-line)] text-[var(--c-mid)] hover:bg-white transition-colors shrink-0"
                title="Next motivational quote"
                aria-label="Next motivational quote"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions Strip */}
      <section aria-label="Quick actions" className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setQuickActionModal('task')}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[var(--c-mid)] text-white text-xs sm:text-sm font-medium hover:bg-[var(--c-line)] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Task
        </button>
        <button
          type="button"
          onClick={() => setQuickActionModal('assignment')}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-[var(--c-line)] text-[var(--c-ink)] text-xs sm:text-sm font-medium hover:bg-[var(--c-wash)] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 text-[var(--c-mid)]" />
          Add Assignment
        </button>
        <button
          type="button"
          onClick={() => setQuickActionModal('dsa')}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-[var(--c-line)] text-[var(--c-ink)] text-xs sm:text-sm font-medium hover:bg-[var(--c-wash)] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 text-[var(--c-mid)]" />
          Add DSA Problem
        </button>
        <button
          type="button"
          onClick={() => setQuickActionModal('dev')}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-[var(--c-line)] text-[var(--c-ink)] text-xs sm:text-sm font-medium hover:bg-[var(--c-wash)] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 text-[var(--c-mid)]" />
          Add Learning Session
        </button>
        <button
          type="button"
          onClick={() => setQuickActionModal('project')}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-[var(--c-line)] text-[var(--c-ink)] text-xs sm:text-sm font-medium hover:bg-[var(--c-wash)] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 text-[var(--c-mid)]" />
          Add Project Update
        </button>
      </section>

      {/* Primary KPI Strip: Immediate Answers for Raji */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Today's Tasks */}
        <div className="rounded-2xl bg-white border border-[var(--c-line)] p-5 flex items-center justify-between gap-4 shadow-[0_2px_12px_rgba(84,122,157,0.04)]">
          <div className="space-y-1 min-w-0">
            <p className="text-xs text-[var(--c-muted)]">Today’s Tasks</p>
            <p className="text-2xl font-semibold text-[var(--c-ink)] font-mono tabular-nums">
              {completedTodayCount}/{todayTasks.length}
            </p>
            <p className="text-xs text-[var(--c-mid)]">
              {remainingTodayCount} remaining
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('tasks')}
              className="text-xs font-medium text-[var(--c-mid)] hover:text-[var(--c-ink)] inline-flex items-center gap-1 pt-1"
            >
              Open tasks <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <ProgressRing percentage={taskCompletionPct} label={`${taskCompletionPct}%`} sublabel="done" />
        </div>

        {/* Today's DSA Progress */}
        <div className="rounded-2xl bg-white border border-[var(--c-line)] p-5 flex flex-col justify-between space-y-3 shadow-[0_2px_12px_rgba(84,122,157,0.04)]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs text-[var(--c-muted)]">Today’s DSA Study</p>
              <p className="text-2xl font-semibold text-[var(--c-ink)] font-mono tabular-nums mt-1">
                {formatMinutesToHours(dsaMinutesToday)}
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-[var(--c-muted)]">
              Goal {(dsaTargetMins / 60).toFixed(1)}h
            </span>
          </div>
          <ProgressBar value={dsaMinutesToday} max={dsaTargetMins} color="sky" />
          <div className="flex items-center justify-between text-xs text-[var(--c-mid)]">
            <span className="font-mono tabular-nums">{dsaSolvedTotal} solved total</span>
            <button
              type="button"
              onClick={() => setActiveTab('dsa')}
              className="font-medium hover:text-[var(--c-ink)] inline-flex items-center gap-1"
            >
              DSA Sheet <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Today's Dev Track */}
        <div className="rounded-2xl bg-white border border-[var(--c-line)] p-5 flex flex-col justify-between space-y-3 shadow-[0_2px_12px_rgba(84,122,157,0.04)]">
          <div>
            <p className="text-xs text-[var(--c-muted)]">Today’s Dev Track ({todayDay})</p>
            <p className="text-lg font-display font-semibold text-[var(--c-ink)] mt-1">
              {todaySchedule}
            </p>
          </div>
          <div className="space-y-1.5 text-xs text-[var(--c-mid)]">
            <div className="flex justify-between font-mono tabular-nums">
              <span>Java (Coder Army)</span>
              <span>{avgJavaVideo}% video</span>
            </div>
            <div className="flex justify-between font-mono tabular-nums">
              <span>MERN (Apna College)</span>
              <span>{avgMernVideo}% video</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('dev')}
            className="text-xs font-medium text-[var(--c-mid)] hover:text-[var(--c-ink)] inline-flex items-center gap-1"
          >
            Open Dev Studio <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Hydration & Sleep */}
        <div className="rounded-2xl bg-white border border-[var(--c-line)] p-5 flex flex-col justify-between space-y-3 shadow-[0_2px_12px_rgba(84,122,157,0.04)]">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-[var(--c-muted)]">Water Intake</p>
              <p className="text-xl font-semibold text-[var(--c-ink)] font-mono tabular-nums mt-0.5">
                {health.waterMl} / {health.waterGoalMl} ml
              </p>
            </div>
            <Droplets className="w-5 h-5 text-[var(--c-line)]" />
          </div>
          <ProgressBar value={waterPct} max={100} color="mint" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => handleWaterAdd(250)}
                className="px-2.5 py-1 rounded-lg bg-[var(--c-tint)] hover:bg-[var(--c-pop)] text-xs font-medium text-[var(--c-ink)] font-mono tabular-nums transition-colors"
              >
                +250ml
              </button>
              <button
                type="button"
                onClick={() => handleWaterAdd(500)}
                className="px-2.5 py-1 rounded-lg bg-[var(--c-wash2)] hover:bg-[var(--c-pop2)] text-xs font-medium text-[var(--c-ink)] font-mono tabular-nums transition-colors"
              >
                +500ml
              </button>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('health')}
              className="text-xs font-medium text-[var(--c-mid)] hover:text-[var(--c-ink)]"
            >
              Wellness
            </button>
          </div>
        </div>
      </section>

      {/* Main 2-Column Assistant Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 cols: Study Plan, Tasks, DSA & Assignments */}
        <div className="lg:col-span-7 space-y-6">
          {/* Assignment Priority Reminder + Today's Tasks */}
          <div className="rounded-2xl bg-white border border-[var(--c-line)] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[var(--c-ink)]">
                  What to Focus on Today
                </h2>
                <p className="text-xs text-[var(--c-muted)]">
                  {todayAssignments.length > 0
                    ? 'Tip: Finish your pending class assignments before starting development learning.'
                    : 'Your class assignment queue is clear for today.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('tasks')}
                className="text-xs font-medium text-[var(--c-mid)] hover:text-[var(--c-ink)] whitespace-nowrap"
              >
                View all tasks
              </button>
            </div>

            {todayTasks.length === 0 ? (
              <div className="rounded-xl bg-[var(--c-bg)] border border-[var(--c-line)] p-5 text-center space-y-2">
                <p className="text-sm text-[var(--c-mid)]">No tasks scheduled for today yet.</p>
                <button
                  type="button"
                  onClick={() => setQuickActionModal('task')}
                  className="px-3.5 py-1.5 rounded-xl bg-[var(--c-tint)] text-xs font-medium text-[var(--c-ink)] hover:bg-[var(--c-pop)]"
                >
                  Add Today’s First Task
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[var(--c-line)]">
                {todayTasks.slice(0, 5).map((task) => {
                  const overdue = isTaskOverdue(task.dueDate, task.dueTime, task.completed);
                  return (
                    <div key={task.id} className="py-3 flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleTaskComplete(task.id)}
                        className="mt-1 w-4 h-4 rounded accent-[var(--c-mid)] cursor-pointer"
                        aria-label={`Mark "${task.title}" complete`}
                      />
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-medium ${
                            task.completed ? 'line-through text-[var(--c-muted)]' : 'text-[var(--c-ink)]'
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--c-muted)] mt-0.5">
                          <span>{task.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{task.priority}</span>
                          {task.dueTime && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{task.dueTime}</span>
                            </>
                          )}
                          {overdue && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-rose-700 font-medium">Overdue</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Which DSA problems should I solve? */}
          <div className="rounded-2xl bg-white border border-[var(--c-line)] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Code2 className="w-4 h-4 text-[var(--c-mid)]" />
                <div>
                  <h2 className="font-display text-lg font-semibold text-[var(--c-ink)]">
                    Next DSA Problems to Solve
                  </h2>
                  <p className="text-xs text-[var(--c-muted)]">Apna College DSA Sheet · Target 3.5h/day</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('dsa')}
                className="text-xs font-medium text-[var(--c-mid)] hover:text-[var(--c-ink)] whitespace-nowrap"
              >
                Open DSA Tracker
              </button>
            </div>

            {nextDSAProblems.length === 0 ? (
              <p className="text-xs text-[var(--c-muted)]">
                All queued problems are solved! Add your next Apna College DSA problems.
              </p>
            ) : (
              <div className="divide-y divide-[var(--c-line)]">
                {nextDSAProblems.map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--c-ink)] truncate">{p.name}</p>
                      <p className="text-xs text-[var(--c-muted)] mt-0.5">
                        {p.topic} · {p.difficulty} · {p.status}
                      </p>
                    </div>
                    {p.link && (
                      <a
                        href={p.link}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-[var(--c-wash)] text-xs font-medium text-[var(--c-mid)] hover:bg-[var(--c-tint)] whitespace-nowrap shrink-0"
                      >
                        Solve Link
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending Assignments & Upcoming Deadlines */}
          <div className="rounded-2xl bg-white border border-[var(--c-line)] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-[var(--c-mid)]" />
                <div>
                  <h2 className="font-display text-lg font-semibold text-[var(--c-ink)]">
                    College Assignments & Deadlines
                  </h2>
                  <p className="text-xs text-[var(--c-muted)]">
                    {openAssignments.length} pending across subjects
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('assignments')}
                className="text-xs font-medium text-[var(--c-mid)] hover:text-[var(--c-ink)] whitespace-nowrap"
              >
                Manage Assignments
              </button>
            </div>

            {openAssignments.length === 0 ? (
              <div className="rounded-xl bg-[var(--c-bg)] border border-[var(--c-line)] p-4 flex items-center justify-between gap-3">
                <p className="text-xs text-[var(--c-mid)]">
                  No pending college assignments right now. Log new ones right after class!
                </p>
                <button
                  type="button"
                  onClick={() => setQuickActionModal('assignment')}
                  className="px-3 py-1.5 rounded-lg bg-[var(--c-tint)] text-xs font-medium text-[var(--c-ink)] whitespace-nowrap"
                >
                  + Add
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[var(--c-line)]">
                {openAssignments.slice(0, 4).map((a) => {
                  const overdue = isAssignmentOverdue(a.deadlineDate, a.deadlineTime, a.status);
                  return (
                    <div key={a.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[var(--c-ink)] truncate">{a.name}</p>
                        <p className="text-xs text-[var(--c-muted)] mt-0.5">
                          {a.subject} · {a.status} · {a.priority} priority
                        </p>
                      </div>
                      <span
                        className={`text-xs font-mono tabular-nums whitespace-nowrap ${
                          overdue ? 'text-rose-700 font-semibold' : 'text-[var(--c-mid)]'
                        }`}
                      >
                        {overdue ? 'Overdue · ' : 'Due '}
                        {formatShortDate(a.deadlineDate)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right 5 cols: Project Milestone, Sleep & Self-Care, Weekly Summary */}
        <div className="lg:col-span-5 space-y-6">
          {/* Next Project Task */}
          <div className="rounded-2xl bg-white border border-[var(--c-line)] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-[var(--c-mid)]" />
                <h2 className="font-display text-lg font-semibold text-[var(--c-ink)]">
                  Next Project Milestone
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('projects')}
                className="text-xs font-medium text-[var(--c-mid)] hover:text-[var(--c-ink)]"
              >
                Projects
              </button>
            </div>

            {primaryProject ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[var(--c-ink)]">{primaryProject.name}</p>
                  <span className="text-xs font-mono tabular-nums text-[var(--c-mid)]">
                    {primaryProject.progress}%
                  </span>
                </div>
                <ProgressBar value={primaryProject.progress} max={100} color="periwinkle" />
                <div className="text-xs text-[var(--c-ink)] space-y-1 pt-1">
                  <p>
                    <span className="font-medium text-[var(--c-ink)]">Milestone:</span>{' '}
                    {primaryProject.nextMilestone || 'Set next milestone'}
                  </p>
                  {nextProjectTask && (
                    <p>
                      <span className="font-medium text-[var(--c-ink)]">Next task:</span>{' '}
                      {nextProjectTask.text}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-[var(--c-muted)]">Add your first project to track milestones and bugs.</p>
            )}
          </div>

          {/* Sleep & Self-Care Status */}
          <div className="rounded-2xl bg-gradient-to-br from-[var(--c-wash)] to-[var(--c-wash2)] border border-[var(--c-line)] p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CrescentStarMotif className="w-7 h-7" />
                <div>
                  <h2 className="font-display text-lg font-semibold text-[var(--c-ink)]">
                    Rest & Self-Care Check
                  </h2>
                  <p className="text-xs text-[var(--c-muted)]">
                    Bedtime {state.sleepSettings.preferredBedtime} · Wake {state.sleepSettings.preferredWakeTime}
                  </p>
                </div>
              </div>
              <Moon className="w-4 h-4 text-[var(--c-mid)]" />
            </div>

            <div className="rounded-xl bg-white/80 border border-[var(--c-tint)] p-3.5 flex items-center justify-between">
              <div>
                <p className="text-xs text-[var(--c-muted)]">
                  {sleepCountdown.isWindDownWindow ? 'Wind-down window active' : 'Time until bedtime'}
                </p>
                <p className="text-base font-semibold text-[var(--c-ink)] font-mono tabular-nums mt-0.5">
                  {sleepCountdown.formatted}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('health')}
                className="px-3 py-1.5 rounded-lg bg-[var(--c-wash2)] text-xs font-medium text-[var(--c-ink)] hover:bg-[var(--c-pop2)]"
              >
                Self-Care Log
              </button>
            </div>

            <div className="flex items-center justify-between text-xs text-[var(--c-ink)]">
              <span>
                Meals: {[health.meals.breakfast, health.meals.lunch, health.meals.dinner].filter(Boolean).length}/3 logged
              </span>
              <span aria-hidden="true">·</span>
              <span>Mood: {health.mood || 'Not logged yet'}</span>
            </div>
          </div>

          {/* Weekly Productivity Summary */}
          <div className="rounded-2xl bg-white border border-[var(--c-line)] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FlowerBlossomMotif className="w-5 h-5" />
                <h2 className="font-display text-lg font-semibold text-[var(--c-ink)]">
                  This Week’s Summary
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('analytics')}
                className="text-xs font-medium text-[var(--c-mid)] hover:text-[var(--c-ink)]"
              >
                Full Analytics
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--c-bg)] border border-[var(--c-line)] p-3">
                <p className="text-xs text-[var(--c-muted)]">DSA Study</p>
                <p className="text-lg font-semibold text-[var(--c-ink)] font-mono tabular-nums mt-0.5">
                  {formatMinutesToHours(weekDsaMins)}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--c-bg)] border border-[var(--c-line)] p-3">
                <p className="text-xs text-[var(--c-muted)]">Dev Hours</p>
                <p className="text-lg font-semibold text-[var(--c-ink)] font-mono tabular-nums mt-0.5">
                  {weekDevHours.toFixed(1)}h
                </p>
              </div>
              <div className="rounded-xl bg-[var(--c-bg)] border border-[var(--c-line)] p-3">
                <p className="text-xs text-[var(--c-muted)]">Assignments Done</p>
                <p className="text-lg font-semibold text-[var(--c-ink)] font-mono tabular-nums mt-0.5">
                  {weekAssignmentsDone}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--c-bg)] border border-[var(--c-line)] p-3">
                <p className="text-xs text-[var(--c-muted)]">Focus Sessions</p>
                <p className="text-lg font-semibold text-[var(--c-ink)] font-mono tabular-nums mt-0.5">
                  {weekFocusSessions}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <CloudIllustration className="w-12 h-7 opacity-80" />
              <button
                type="button"
                onClick={() => setActiveTab('focus')}
                className="px-4 py-2 rounded-xl bg-[var(--c-tint)] text-xs font-semibold text-[var(--c-ink)] hover:bg-[var(--c-pop)] transition-colors"
              >
                Enter Focus Room
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
