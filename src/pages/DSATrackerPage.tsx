import React, { useMemo, useState } from 'react';
import { Clock, Edit3, ExternalLink, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import { ProgressBar } from '../components/BlueMotifs';
import { DSA_TOPICS } from '../services/storage';
import { DSADifficulty, DSAProblem, DSAStatus } from '../types/app';
import { formatMinutesToHours, formatShortDate, getLocalDateStr, getWeekDates } from '../utils/dateUtils';

const STATUSES: DSAStatus[] = ['Not Started', 'In Progress', 'Solved', 'Needs Revision'];
const DIFFICULTIES: DSADifficulty[] = ['Easy', 'Medium', 'Hard'];

export function DSATrackerPage() {
  const {
    state,
    addDSAProblem,
    updateDSAProblem,
    deleteDSAProblem,
    logDSATime,
    showToast,
  } = useApp();

  const today = getLocalDateStr();
  const weekDates = useMemo(() => getWeekDates(new Date()), []);

  const [topicFilter, setTopicFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  // Problem modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DSAProblem | null>(null);
  const [name, setName] = useState('');
  const [topic, setTopic] = useState(DSA_TOPICS[0]);
  const [difficulty, setDifficulty] = useState<DSADifficulty>('Medium');
  const [link, setLink] = useState('');
  const [dateStarted, setDateStarted] = useState('');
  const [dateCompleted, setDateCompleted] = useState('');
  const [timeSpentMinutes, setTimeSpentMinutes] = useState('0');
  const [approach, setApproach] = useState('');
  const [solutionNotes, setSolutionNotes] = useState('');
  const [revisionDate, setRevisionDate] = useState('');
  const [status, setStatus] = useState<DSAStatus>('Not Started');
  const [formError, setFormError] = useState('');

  // Quick time log state
  const [customMins, setCustomMins] = useState('30');
  const [selectedLogProblemId, setSelectedLogProblemId] = useState('');

  const todayMinutes = state.dsaDailyLogs.find((l) => l.date === today)?.minutes || 0;
  const weekMinutes = state.dsaDailyLogs
    .filter((l) => weekDates.includes(l.date))
    .reduce((sum, l) => sum + l.minutes, 0);
  const targetMins = state.dsaDailyTargetMinutes || 210;

  const solvedCount = state.dsaProblems.filter((p) => p.status === 'Solved').length;
  const revisionCount = state.dsaProblems.filter((p) => p.status === 'Needs Revision').length;
  const inProgressCount = state.dsaProblems.filter((p) => p.status === 'In Progress').length;

  const openCreate = () => {
    setEditing(null);
    setName('');
    setTopic(DSA_TOPICS[0]);
    setDifficulty('Medium');
    setLink('');
    setDateStarted('');
    setDateCompleted('');
    setTimeSpentMinutes('0');
    setApproach('');
    setSolutionNotes('');
    setRevisionDate('');
    setStatus('Not Started');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (p: DSAProblem) => {
    setEditing(p);
    setName(p.name);
    setTopic(p.topic);
    setDifficulty(p.difficulty);
    setLink(p.link);
    setDateStarted(p.dateStarted);
    setDateCompleted(p.dateCompleted);
    setTimeSpentMinutes(String(p.timeSpentMinutes));
    setApproach(p.approach);
    setSolutionNotes(p.solutionNotes);
    setRevisionDate(p.revisionDate);
    setStatus(p.status);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Please enter the problem name.');
      return;
    }
    const payload = {
      name: name.trim(),
      topic,
      difficulty,
      link: link.trim(),
      dateStarted: dateStarted || (status !== 'Not Started' ? today : ''),
      dateCompleted: status === 'Solved' ? dateCompleted || today : dateCompleted,
      timeSpentMinutes: Math.max(0, Number(timeSpentMinutes) || 0),
      approach: approach.trim(),
      solutionNotes: solutionNotes.trim(),
      revisionDate,
      status,
    };

    if (editing) {
      updateDSAProblem(editing.id, payload);
      showToast('DSA problem updated');
    } else {
      addDSAProblem(payload);
    }
    setModalOpen(false);
  };

  const handleStatusChange = (problem: DSAProblem, nextStatus: DSAStatus) => {
    updateDSAProblem(problem.id, {
      status: nextStatus,
      dateStarted: problem.dateStarted || (nextStatus !== 'Not Started' ? today : ''),
      dateCompleted: nextStatus === 'Solved' ? problem.dateCompleted || today : problem.dateCompleted,
    });
  };

  const filteredProblems = useMemo(() => {
    return state.dsaProblems.filter((p) => {
      if (topicFilter !== 'All' && p.topic !== topicFilter) return false;
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (
        search.trim() &&
        !p.name.toLowerCase().includes(search.toLowerCase()) &&
        !p.topic.toLowerCase().includes(search.toLowerCase()) &&
        !p.approach.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [state.dsaProblems, topicFilter, statusFilter, search]);

  // Topic-wise statistics
  const topicStats = useMemo(() => {
    const map = new Map<string, { topic: string; total: number; solved: number }>();
    for (const p of state.dsaProblems) {
      const entry = map.get(p.topic) || { topic: p.topic, total: 0, solved: 0 };
      entry.total += 1;
      if (p.status === 'Solved') entry.solved += 1;
      map.set(p.topic, entry);
    }
    return Array.from(map.values());
  }, [state.dsaProblems]);

  // Daily 7-day study bars
  const weeklyBars = useMemo(() => {
    return weekDates.map((d) => {
      const mins = state.dsaDailyLogs.find((l) => l.date === d)?.minutes || 0;
      const [y, m, day] = d.split('-').map(Number);
      const dt = new Date(y, m - 1, day);
      return {
        date: d,
        label: dt.toLocaleDateString('en-US', { weekday: 'short' }),
        minutes: mins,
      };
    });
  }, [weekDates, state.dsaDailyLogs]);

  const inputCls =
    'w-full rounded-xl border border-[var(--c-line)] bg-white px-3.5 py-2 text-sm text-[var(--c-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--c-pop)]';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--c-ink)]">
            DSA Tracker – Apna College
          </h1>
          <p className="text-sm text-[var(--c-mid)] mt-0.5">
            Daily target: <span className="font-mono tabular-nums font-medium">3.5 hours</span> · Track problems, approaches, revision dates, and genuine study time.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[var(--c-mid)] text-white text-sm font-medium hover:bg-[var(--c-strong)] inline-flex items-center gap-2 whitespace-nowrap self-start"
        >
          <Plus className="w-4 h-4" />
          Add DSA Problem
        </button>
      </div>

      {/* Top Metrics + Quick Time Logger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[var(--c-line)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[var(--c-muted)]">Today’s DSA Study Progress</p>
              <p className="text-2xl font-semibold text-[var(--c-ink)] font-mono tabular-nums mt-0.5">
                {formatMinutesToHours(todayMinutes)} / {(targetMins / 60).toFixed(1)}h target
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[var(--c-muted)]">This Week</p>
              <p className="text-base font-semibold text-[var(--c-ink)] font-mono tabular-nums">
                {formatMinutesToHours(weekMinutes)}
              </p>
            </div>
          </div>
          <ProgressBar value={todayMinutes} max={targetMins} color="sky" height="h-3" />

          {/* Log Study Time */}
          <div className="pt-2 border-t border-[var(--c-line)] flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[var(--c-mid)] flex items-center gap-1.5 mr-1">
              <Clock className="w-3.5 h-3.5" /> Log Practice:
            </span>
            <select
              value={selectedLogProblemId}
              onChange={(e) => setSelectedLogProblemId(e.target.value)}
              className="rounded-lg border border-[var(--c-line)] bg-[var(--c-bg)] px-2.5 py-1.5 text-xs text-[var(--c-ink)] max-w-[200px]"
              aria-label="Associate logged time with a problem"
            >
              <option value="">General DSA Sheet</option>
              {state.dsaProblems.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => logDSATime(30, selectedLogProblemId || undefined)}
              className="px-3 py-1.5 rounded-lg bg-[var(--c-tint)] hover:bg-[var(--c-pop)] text-xs font-medium text-[var(--c-ink)] font-mono tabular-nums"
            >
              +30m
            </button>
            <button
              type="button"
              onClick={() => logDSATime(60, selectedLogProblemId || undefined)}
              className="px-3 py-1.5 rounded-lg bg-[var(--c-tint)] hover:bg-[var(--c-pop)] text-xs font-medium text-[var(--c-ink)] font-mono tabular-nums"
            >
              +60m
            </button>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min={5}
                max={360}
                value={customMins}
                onChange={(e) => setCustomMins(e.target.value)}
                className="w-16 rounded-lg border border-[var(--c-line)] px-2 py-1 text-xs font-mono tabular-nums text-[var(--c-ink)]"
                aria-label="Custom minutes"
              />
              <button
                type="button"
                onClick={() => logDSATime(Math.max(1, Number(customMins) || 0), selectedLogProblemId || undefined)}
                className="px-2.5 py-1.5 rounded-lg border border-[var(--c-line)] bg-white hover:bg-[var(--c-wash)] text-xs font-medium text-[var(--c-ink)]"
              >
                Add mins
              </button>
            </div>
          </div>
        </div>

        {/* Status counts */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white border border-[var(--c-line)] p-4">
            <p className="text-xs text-[var(--c-muted)]">Solved</p>
            <p className="text-2xl font-semibold text-[var(--c-ink)] font-mono tabular-nums mt-1">
              {solvedCount}
            </p>
            <p className="text-xs text-[var(--c-mid)] mt-1">
              of {state.dsaProblems.length} tracked
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[var(--c-line)] p-4">
            <p className="text-xs text-[var(--c-muted)]">In Progress</p>
            <p className="text-2xl font-semibold text-[var(--c-ink)] font-mono tabular-nums mt-1">
              {inProgressCount}
            </p>
            <p className="text-xs text-[var(--c-mid)] mt-1">Active problems</p>
          </div>
          <div className="rounded-2xl bg-white border border-[var(--c-line)] p-4">
            <p className="text-xs text-[var(--c-muted)]">Needs Revision</p>
            <p className="text-2xl font-semibold text-[var(--c-ink)] font-mono tabular-nums mt-1">
              {revisionCount}
            </p>
            <p className="text-xs text-[var(--c-mid)] mt-1">Marked for review</p>
          </div>
          <div className="rounded-2xl bg-white border border-[var(--c-line)] p-4">
            <p className="text-xs text-[var(--c-muted)]">Daily Goal</p>
            <p className="text-2xl font-semibold text-[var(--c-ink)] font-mono tabular-nums mt-1">
              3.5h
            </p>
            <p className="text-xs text-[var(--c-mid)] mt-1">Apna College Sheet</p>
          </div>
        </div>
      </div>

      {/* Charts Row: Topic Progress + Weekly Study Hours */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white border border-[var(--c-line)] p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-[var(--c-ink)]">
            Topic-Wise Progress
          </h2>
          {topicStats.length === 0 ? (
            <p className="text-xs text-[var(--c-muted)]">Add problems to see topic distribution.</p>
          ) : (
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {topicStats.map((item) => (
                <div key={item.topic} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[var(--c-ink)]">{item.topic}</span>
                    <span className="font-mono tabular-nums text-[var(--c-mid)]">
                      {item.solved}/{item.total} solved
                    </span>
                  </div>
                  <ProgressBar value={item.solved} max={item.total} color="periwinkle" height="h-2" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-white border border-[var(--c-line)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[var(--c-ink)]">
              Weekly Study Hours (vs 3.5h Daily Target)
            </h2>
          </div>
          <div className="grid grid-cols-7 gap-2 items-end h-40 pt-4">
            {weeklyBars.map((b) => {
              const pct = Math.min(100, Math.round((b.minutes / targetMins) * 100));
              const hrs = (b.minutes / 60).toFixed(1);
              return (
                <div key={b.date} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[10px] font-mono tabular-nums text-[var(--c-mid)]">
                    {b.minutes > 0 ? `${hrs}h` : '0'}
                  </span>
                  <div className="w-full max-w-[32px] h-24 bg-[var(--c-wash)] rounded-lg flex items-end overflow-hidden">
                    <div
                      className="w-full bg-gradient-to-t from-[var(--c-mid)] to-[var(--c-pop)] rounded-lg transition-all duration-300"
                      style={{ height: `${Math.max(b.minutes > 0 ? 8 : 0, pct)}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-[var(--c-muted)]">{b.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filters & Problem Table */}
      <div className="rounded-2xl bg-white border border-[var(--c-line)] overflow-hidden">
        <div className="p-4 border-b border-[var(--c-line)] flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--c-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problem name, topic, or approach..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--c-line)] bg-[var(--c-bg)] text-sm text-[var(--c-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--c-pop)]"
            />
          </div>
          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="rounded-xl border border-[var(--c-line)] bg-[var(--c-bg)] px-3 py-2 text-sm text-[var(--c-ink)]"
            aria-label="Filter by topic"
          >
            <option value="All">All Topics</option>
            {DSA_TOPICS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[var(--c-line)] bg-[var(--c-bg)] px-3 py-2 text-sm text-[var(--c-ink)]"
            aria-label="Filter by status"
          >
            <option value="All">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="divide-y divide-[var(--c-line)]">
          {filteredProblems.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="font-display text-base font-semibold text-[var(--c-ink)]">
                No DSA problems found
              </p>
              <p className="text-xs text-[var(--c-muted)]">
                Add problems manually from the Apna College DSA Sheet to start tracking.
              </p>
            </div>
          ) : (
            filteredProblems.map((p) => (
              <div key={p.id} className="p-4 sm:px-6 hover:bg-[var(--c-bg)] transition-colors space-y-2">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-[var(--c-ink)]">{p.name}</h3>
                      {p.link && (
                        <a
                          href={p.link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--c-mid)] hover:text-[var(--c-ink)]"
                        >
                          Link <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--c-muted)]">
                      <span>{p.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span>{p.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{p.timeSpentMinutes}m spent</span>
                      {p.dateStarted && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Started {formatShortDate(p.dateStarted)}</span>
                        </>
                      )}
                      {p.dateCompleted && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Completed {formatShortDate(p.dateCompleted)}</span>
                        </>
                      )}
                      {p.revisionDate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Revise {formatShortDate(p.revisionDate)}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={p.status}
                      onChange={(e) => handleStatusChange(p, e.target.value as DSAStatus)}
                      className="rounded-lg border border-[var(--c-line)] bg-white px-2.5 py-1.5 text-xs font-medium text-[var(--c-ink)]"
                      aria-label={`Status for ${p.name}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[var(--c-mid)] hover:bg-[var(--c-tint)]/70"
                      aria-label={`Edit ${p.name}`}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteDSAProblem(p.id)}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[var(--c-muted)] hover:text-rose-700 hover:bg-rose-50"
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {(p.approach || p.solutionNotes) && (
                  <div className="text-xs text-[var(--c-ink)] bg-[var(--c-bg)] border border-[var(--c-line)] rounded-xl px-3.5 py-2 space-y-1">
                    {p.approach && (
                      <p>
                        <strong className="text-[var(--c-ink)]">Approach:</strong> {p.approach}
                      </p>
                    )}
                    {p.solutionNotes && (
                      <p>
                        <strong className="text-[var(--c-ink)]">Notes:</strong> {p.solutionNotes}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit DSA Problem' : 'Add DSA Problem'}
        subtitle="Apna College DSA Sheet"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && <p className="text-xs text-rose-700 bg-rose-50 px-3 py-2 rounded-lg">{formError}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Problem Name *</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} autoFocus />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Topic</label>
              <select value={topic} onChange={(e) => setTopic(e.target.value)} className={inputCls}>
                {DSA_TOPICS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Difficulty</label>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as DSADifficulty)} className={inputCls}>
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as DSAStatus)} className={inputCls}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Time Spent (mins)</label>
              <input type="number" min={0} value={timeSpentMinutes} onChange={(e) => setTimeSpentMinutes(e.target.value)} className={inputCls} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Problem Link</label>
            <input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://leetcode.com/problems/..." className={inputCls} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Date Started</label>
              <input type="date" value={dateStarted} onChange={(e) => setDateStarted(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Date Completed</label>
              <input type="date" value={dateCompleted} onChange={(e) => setDateCompleted(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Revision Date</label>
              <input type="date" value={revisionDate} onChange={(e) => setRevisionDate(e.target.value)} className={inputCls} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Approach</label>
            <textarea rows={2} value={approach} onChange={(e) => setApproach(e.target.value)} placeholder="Data structures, algorithm pattern, Big-O complexity..." className={inputCls} />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Solution Notes</label>
            <textarea rows={3} value={solutionNotes} onChange={(e) => setSolutionNotes(e.target.value)} placeholder="Edge cases, mistakes to remember..." className={inputCls} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-sm font-medium text-[var(--c-mid)] hover:bg-[var(--c-tint)]/60">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl text-sm font-medium bg-[var(--c-mid)] text-white hover:bg-[var(--c-strong)]">
              {editing ? 'Save Changes' : 'Add Problem'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
