import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { ProgressBar } from '../components/BlueMotifs';
import {
  formatMinutesToHours,
  formatShortDate,
  getPreviousWeekDates,
  getWeekDates,
} from '../utils/dateUtils';

export function WeeklyAnalyticsPage() {
  const { state } = useApp();

  const thisWeek = useMemo(() => getWeekDates(new Date()), []);
  const prevWeek = useMemo(() => getPreviousWeekDates(new Date()), []);

  // 1. DSA metrics
  const thisWeekDsaMins = state.dsaDailyLogs
    .filter((l) => thisWeek.includes(l.date))
    .reduce((s, l) => s + l.minutes, 0);
  const prevWeekDsaMins = state.dsaDailyLogs
    .filter((l) => prevWeek.includes(l.date))
    .reduce((s, l) => s + l.minutes, 0);
  const solvedTotal = state.dsaProblems.filter((p) => p.status === 'Solved').length;
  const solvedThisWeek = state.dsaProblems.filter(
    (p) => p.status === 'Solved' && thisWeek.includes(p.dateCompleted)
  ).length;

  // 2. Java & MERN learning hours
  const javaThisWeek = state.devStudyLogs
    .filter((l) => l.track === 'java' && thisWeek.includes(l.date))
    .reduce((s, l) => s + l.hours, 0);
  const javaPrevWeek = state.devStudyLogs
    .filter((l) => l.track === 'java' && prevWeek.includes(l.date))
    .reduce((s, l) => s + l.hours, 0);

  const mernThisWeek = state.devStudyLogs
    .filter((l) => l.track === 'mern' && thisWeek.includes(l.date))
    .reduce((s, l) => s + l.hours, 0);
  const mernPrevWeek = state.devStudyLogs
    .filter((l) => l.track === 'mern' && prevWeek.includes(l.date))
    .reduce((s, l) => s + l.hours, 0);

  // 3. Assignments
  const assignmentsDoneWeek = state.assignments.filter(
    (a) =>
      (a.status === 'Completed' || a.status === 'Submitted') &&
      thisWeek.includes(a.submissionDate || a.deadlineDate)
  ).length;
  const assignmentsDoneTotal = state.assignments.filter(
    (a) => a.status === 'Completed' || a.status === 'Submitted'
  ).length;

  // 4. Focus sessions
  const focusWeek = state.focusSessions.filter((f) => thisWeek.includes(f.date));
  const focusPrevWeek = state.focusSessions.filter((f) => prevWeek.includes(f.date));
  const focusWeekMins = focusWeek.reduce((s, f) => s + f.durationMinutes, 0);

  const focusByCat = (['DSA', 'Java', 'MERN', 'Assignments'] as const).map((cat) => ({
    cat,
    mins: focusWeek.filter((f) => f.category === cat).reduce((s, f) => s + f.durationMinutes, 0),
  }));

  // 5. Daily study breakdown across 7 days (DSA hours + Dev hours)
  const dailySeries = thisWeek.map((d) => {
    const [y, m, day] = d.split('-').map(Number);
    const label = new Date(y, m - 1, day).toLocaleDateString('en-US', { weekday: 'short' });
    const dsaHrs = (state.dsaDailyLogs.find((l) => l.date === d)?.minutes || 0) / 60;
    const javaHrs = state.devStudyLogs
      .filter((l) => l.date === d && l.track === 'java')
      .reduce((s, l) => s + l.hours, 0);
    const mernHrs = state.devStudyLogs
      .filter((l) => l.date === d && l.track === 'mern')
      .reduce((s, l) => s + l.hours, 0);
    return {
      date: d,
      label,
      dsaHrs,
      javaHrs,
      mernHrs,
      total: dsaHrs + javaHrs + mernHrs,
    };
  });

  const maxDailyHrs = Math.max(4, ...dailySeries.map((d) => d.total));

  // 6. Habit consistency across 7 days
  const habitRows = thisWeek.map((d) => {
    const log = state.healthLogs[d];
    const [y, m, day] = d.split('-').map(Number);
    const label = new Date(y, m - 1, day).toLocaleDateString('en-US', { weekday: 'short' });
    const waterMet = log ? log.waterMl >= log.waterGoalMl : false;
    const mealsCount = log
      ? [log.meals.breakfast, log.meals.lunch, log.meals.dinner].filter(Boolean).length
      : 0;
    const moved = log
      ? log.activities.yogaMins + log.activities.walkingMins + log.activities.stretchingMins > 0
      : false;
    const selfCare = log
      ? log.personalCare.skincareAm || log.personalCare.skincarePm || log.personalCare.relaxation
      : false;
    return { date: d, label, waterMet, mealsCount, moved, selfCare, mood: log?.mood || null };
  });

  const waterDaysMet = habitRows.filter((h) => h.waterMet).length;
  const movementDays = habitRows.filter((h) => h.moved).length;

  const deltaLabel = (curr: number, prev: number, unit: string) => {
    const diff = curr - prev;
    if (prev === 0 && curr === 0) return 'No data from last week';
    if (diff === 0) return `Same as last week`;
    return `${diff > 0 ? '+' : ''}${diff.toFixed(1)}${unit} vs last week`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--c-ink)]">
          Weekly Analytics
        </h1>
        <p className="text-sm text-[var(--c-mid)] mt-0.5">
          Real progress computed strictly from your logged study blocks, solved problems, projects, and wellness check-ins ({formatShortDate(thisWeek[0])} – {formatShortDate(thisWeek[6])}).
        </p>
      </div>

      {/* Top Comparison Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-[var(--c-line)] p-5 space-y-1">
          <p className="text-xs text-[var(--c-muted)]">DSA Hours This Week</p>
          <p className="text-2xl font-semibold text-[var(--c-ink)] font-mono tabular-nums">
            {(thisWeekDsaMins / 60).toFixed(1)}h
          </p>
          <p className="text-xs text-[var(--c-mid)]">
            {deltaLabel(thisWeekDsaMins / 60, prevWeekDsaMins / 60, 'h')} · {solvedThisWeek} solved this week ({solvedTotal} total)
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[var(--c-line)] p-5 space-y-1">
          <p className="text-xs text-[var(--c-muted)]">Java Learning Hours</p>
          <p className="text-2xl font-semibold text-[var(--c-ink)] font-mono tabular-nums">
            {javaThisWeek.toFixed(1)}h
          </p>
          <p className="text-xs text-[var(--c-mid)]">{deltaLabel(javaThisWeek, javaPrevWeek, 'h')}</p>
        </div>

        <div className="rounded-2xl bg-white border border-[var(--c-line)] p-5 space-y-1">
          <p className="text-xs text-[var(--c-muted)]">MERN Learning Hours</p>
          <p className="text-2xl font-semibold text-[var(--c-ink)] font-mono tabular-nums">
            {mernThisWeek.toFixed(1)}h
          </p>
          <p className="text-xs text-[var(--c-mid)]">{deltaLabel(mernThisWeek, mernPrevWeek, 'h')}</p>
        </div>

        <div className="rounded-2xl bg-white border border-[var(--c-line)] p-5 space-y-1">
          <p className="text-xs text-[var(--c-muted)]">Focus & Assignments</p>
          <p className="text-2xl font-semibold text-[var(--c-ink)] font-mono tabular-nums">
            {focusWeek.length} sessions
          </p>
          <p className="text-xs text-[var(--c-mid)]">
            {formatMinutesToHours(focusWeekMins)} focus ({focusWeek.length - focusPrevWeek.length >= 0 ? '+' : ''}{focusWeek.length - focusPrevWeek.length} vs last wk) · {assignmentsDoneWeek} assignments done ({assignmentsDoneTotal} total)
          </p>
        </div>
      </div>

      {/* Stacked Daily Study Chart + Focus Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-2xl bg-white border border-[var(--c-line)] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[var(--c-ink)]">
              Daily Study Mix (DSA · Java · MERN)
            </h2>
            <div className="flex items-center gap-3 text-xs text-[var(--c-mid)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[var(--c-mid)]" /> DSA
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[var(--c-pop)]" /> Java
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[var(--c-pop2)]" /> MERN
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-52 pt-4">
            {dailySeries.map((day) => {
              const dsaH = Math.round((day.dsaHrs / maxDailyHrs) * 140);
              const javaH = Math.round((day.javaHrs / maxDailyHrs) * 140);
              const mernH = Math.round((day.mernHrs / maxDailyHrs) * 140);

              return (
                <div key={day.date} className="flex flex-col items-center justify-end h-full gap-1.5">
                  <span className="text-[11px] font-mono tabular-nums text-[var(--c-mid)]">
                    {day.total > 0 ? `${day.total.toFixed(1)}h` : '0'}
                  </span>
                  <div className="w-full max-w-[36px] h-[140px] bg-[var(--c-line)] rounded-xl flex flex-col justify-end overflow-hidden p-0.5">
                    {mernH > 0 && (
                      <div style={{ height: `${mernH}px` }} className="w-full bg-[var(--c-pop2)] rounded-t-sm" title={`MERN: ${day.mernHrs.toFixed(1)}h`} />
                    )}
                    {javaH > 0 && (
                      <div style={{ height: `${javaH}px` }} className="w-full bg-[var(--c-pop)]" title={`Java: ${day.javaHrs.toFixed(1)}h`} />
                    )}
                    {dsaH > 0 && (
                      <div style={{ height: `${dsaH}px` }} className="w-full bg-[var(--c-mid)] rounded-b-sm" title={`DSA: ${day.dsaHrs.toFixed(1)}h`} />
                    )}
                  </div>
                  <span className="text-xs text-[var(--c-muted)]">{day.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 rounded-2xl bg-white border border-[var(--c-line)] p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-[var(--c-ink)]">
            Focus & Project Progress
          </h2>

          <div className="space-y-3">
            <p className="text-xs font-medium text-[var(--c-mid)]">Focus Minutes by Category (This Week)</p>
            {focusByCat.map((item) => (
              <div key={item.cat} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--c-ink)] font-medium">{item.cat}</span>
                  <span className="font-mono tabular-nums text-[var(--c-mid)]">
                    {formatMinutesToHours(item.mins)}
                  </span>
                </div>
                <ProgressBar value={item.mins} max={Math.max(60, focusWeekMins)} color="sky" height="h-2" />
              </div>
            ))}
          </div>

          <div className="space-y-3 pt-3 border-t border-[var(--c-line)]">
            <p className="text-xs font-medium text-[var(--c-mid)]">Active Projects</p>
            {state.projects.length === 0 ? (
              <p className="text-xs text-[var(--c-muted)]">No projects tracked yet.</p>
            ) : (
              state.projects.map((p) => (
                <div key={p.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--c-ink)] font-medium truncate">{p.name}</span>
                    <span className="font-mono tabular-nums text-[var(--c-mid)]">{p.progress}%</span>
                  </div>
                  <ProgressBar value={p.progress} color="periwinkle" height="h-2" />
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Habit Consistency Grid */}
      <section className="rounded-2xl bg-white border border-[var(--c-line)] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--c-ink)]">
              Weekly Habit & Wellness Consistency
            </h2>
            <p className="text-xs text-[var(--c-muted)]">
              Water goal met: <span className="font-mono tabular-nums">{waterDaysMet}/7</span> days · Movement logged: <span className="font-mono tabular-nums">{movementDays}/7</span> days
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--c-tint)] text-[var(--c-muted)]">
                <th className="py-2 pr-4 font-medium">Habit</th>
                {habitRows.map((h) => (
                  <th key={h.date} className="py-2 px-3 font-medium text-center">
                    {h.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--c-line)] text-[var(--c-ink)]">
              <tr>
                <td className="py-3 pr-4 font-medium">Water Goal Met</td>
                {habitRows.map((h) => (
                  <td key={h.date} className="py-3 px-3 text-center font-mono">
                    {h.waterMet ? '✓' : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Meals Logged</td>
                {habitRows.map((h) => (
                  <td key={h.date} className="py-3 px-3 text-center font-mono tabular-nums">
                    {h.mealsCount}/3
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Movement / Yoga</td>
                {habitRows.map((h) => (
                  <td key={h.date} className="py-3 px-3 text-center font-mono">
                    {h.moved ? '✓' : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Personal Care</td>
                {habitRows.map((h) => (
                  <td key={h.date} className="py-3 px-3 text-center font-mono">
                    {h.selfCare ? '✓' : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Mood</td>
                {habitRows.map((h) => (
                  <td key={h.date} className="py-3 px-3 text-center text-[var(--c-mid)]">
                    {h.mood || '—'}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
