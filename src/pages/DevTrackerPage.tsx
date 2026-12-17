import React, { useState } from 'react';
import { BookOpen, Clock, Edit3, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import { ProgressBar } from '../components/BlueMotifs';
import {
  DayFocusOption,
  DayOfWeek,
  DevModule,
  DevModuleStatus,
  DevTrack,
} from '../types/app';
import { getDayOfWeekName, getLocalDateStr } from '../utils/dateUtils';

const DAYS_ORDER: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const FOCUS_OPTIONS: DayFocusOption[] = [
  'Java',
  'MERN',
  'Java & Project',
  'MERN & Project',
  'Revision & Project',
  'College & Rest',
];

const MODULE_STATUSES: DevModuleStatus[] = [
  'Planned',
  'Watching Video',
  'Practicing Code',
  'Completed',
];

export function DevTrackerPage() {
  const {
    state,
    addDevModule,
    updateDevModule,
    deleteDevModule,
    logDevHours,
    updateWeeklyScheduleDay,
    setActiveTab,
    showToast,
  } = useApp();

  const today = getLocalDateStr();
  const todayDay = getDayOfWeekName();

  const [activeTrackTab, setActiveTrackTab] = useState<DevTrack>(
    state.weeklySchedule[todayDay].includes('MERN') ? 'mern' : 'java'
  );

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DevModule | null>(null);
  const [track, setTrack] = useState<DevTrack>('java');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoLink, setVideoLink] = useState('');
  const [chapter, setChapter] = useState('');
  const [topic, setTopic] = useState('');
  const [videoPercent, setVideoPercent] = useState('0');
  const [codingPracticeDone, setCodingPracticeDone] = useState(false);
  const [codingPracticeNotes, setCodingPracticeNotes] = useState('');
  const [projectImplementation, setProjectImplementation] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<DevModuleStatus>('Planned');
  const [formError, setFormError] = useState('');

  // Quick hour logger
  const [logHoursVal, setLogHoursVal] = useState('1.5');
  const [logNoteVal, setLogNoteVal] = useState('');

  const pendingAssignments = state.assignments.filter(
    (a) => a.status !== 'Completed' && a.status !== 'Submitted'
  );

  const trackModules = state.devModules.filter((m) => m.track === activeTrackTab);
  const javaAvgVideo = (() => {
    const list = state.devModules.filter((m) => m.track === 'java');
    return list.length ? Math.round(list.reduce((s, m) => s + m.videoPercent, 0) / list.length) : 0;
  })();
  const javaPracticeCount = state.devModules.filter(
    (m) => m.track === 'java' && m.codingPracticeDone
  ).length;
  const javaTotalCount = state.devModules.filter((m) => m.track === 'java').length;

  const mernAvgVideo = (() => {
    const list = state.devModules.filter((m) => m.track === 'mern');
    return list.length ? Math.round(list.reduce((s, m) => s + m.videoPercent, 0) / list.length) : 0;
  })();
  const mernPracticeCount = state.devModules.filter(
    (m) => m.track === 'mern' && m.codingPracticeDone
  ).length;
  const mernTotalCount = state.devModules.filter((m) => m.track === 'mern').length;

  const openCreate = (presetTrack: DevTrack) => {
    setEditing(null);
    setTrack(presetTrack);
    setVideoTitle('');
    setVideoLink('');
    setChapter('');
    setTopic('');
    setVideoPercent('0');
    setCodingPracticeDone(false);
    setCodingPracticeNotes('');
    setProjectImplementation('');
    setNotes('');
    setStatus('Planned');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (m: DevModule) => {
    setEditing(m);
    setTrack(m.track);
    setVideoTitle(m.videoTitle);
    setVideoLink(m.videoLink);
    setChapter(m.chapter);
    setTopic(m.topic);
    setVideoPercent(String(m.videoPercent));
    setCodingPracticeDone(m.codingPracticeDone);
    setCodingPracticeNotes(m.codingPracticeNotes);
    setProjectImplementation(m.projectImplementation);
    setNotes(m.notes);
    setStatus(m.status);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoTitle.trim()) {
      setFormError('Please enter a video or lesson title.');
      return;
    }
    const payload = {
      track,
      videoTitle: videoTitle.trim(),
      videoLink: videoLink.trim(),
      chapter: chapter.trim() || 'Module',
      topic: topic.trim() || 'Core Topic',
      videoPercent: Math.min(100, Math.max(0, Number(videoPercent) || 0)),
      codingPracticeDone,
      codingPracticeNotes: codingPracticeNotes.trim(),
      projectImplementation: projectImplementation.trim(),
      notes: notes.trim(),
      status,
      hoursLogged: editing ? editing.hoursLogged : 0,
      lastStudiedDate: editing ? editing.lastStudiedDate : today,
    };

    if (editing) {
      updateDevModule(editing.id, payload);
      showToast('Learning module updated');
    } else {
      addDevModule(payload);
    }
    setModalOpen(false);
  };

  const inputCls =
    'w-full rounded-xl border border-[var(--c-line)] bg-white px-3.5 py-2 text-sm text-[var(--c-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--c-pop)]';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--c-ink)]">
            Development Tracker
          </h1>
          <p className="text-sm text-[var(--c-mid)] mt-0.5">
            Alternating Java Full Stack (Coder Army) & MERN Stack (Apna College) — videos and hands-on coding tracked separately.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openCreate(activeTrackTab)}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[var(--c-mid)] text-white text-sm font-medium hover:bg-[var(--c-strong)] inline-flex items-center gap-2 whitespace-nowrap self-start"
        >
          <Plus className="w-4 h-4" />
          Add {activeTrackTab === 'java' ? 'Java' : 'MERN'} Module
        </button>
      </div>

      {/* Assignment-first workflow notice */}
      {pendingAssignments.length > 0 && (
        <div className="rounded-2xl bg-[var(--c-wash2)] border border-[var(--c-line)] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-[var(--c-ink)]">
            You have <strong className="font-mono tabular-nums">{pendingAssignments.length}</strong> pending college {pendingAssignments.length === 1 ? 'assignment' : 'assignments'}. Remember your preference to finish daily class work before development learning.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('assignments')}
            className="text-xs font-semibold text-[var(--c-mid)] hover:text-[var(--c-ink)] underline underline-offset-2"
          >
            Check Assignments
          </button>
        </div>
      )}

      {/* Editable Weekly Alternating Schedule */}
      <section className="rounded-2xl bg-white border border-[var(--c-line)] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-[var(--c-ink)]">
              Weekly Alternating Study Schedule
            </h2>
            <p className="text-xs text-[var(--c-muted)]">
              Today is <strong className="text-[var(--c-ink)]">{todayDay} ({state.weeklySchedule[todayDay]})</strong>. Customize any day below.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {DAYS_ORDER.map((day) => {
            const isToday = day === todayDay;
            return (
              <div
                key={day}
                className={`rounded-xl border p-2.5 space-y-1.5 ${
                  isToday ? 'bg-[var(--c-wash)] border-[var(--c-pop)]' : 'bg-[var(--c-bg)] border-[var(--c-line)]'
                }`}
              >
                <p className="text-xs font-semibold text-[var(--c-ink)]">
                  {day.slice(0, 3)} {isToday ? '· Today' : ''}
                </p>
                <select
                  value={state.weeklySchedule[day]}
                  onChange={(e) => updateWeeklyScheduleDay(day, e.target.value as DayFocusOption)}
                  className="w-full rounded-lg border border-[var(--c-line)] bg-white px-2 py-1 text-xs text-[var(--c-ink)]"
                  aria-label={`Schedule focus for ${day}`}
                >
                  {FOCUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      </section>

      {/* Track Comparison Cards: Video vs Practical Coding separated */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white border border-[var(--c-line)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[var(--c-muted)]">Coder Army YouTube</p>
              <h3 className="font-display text-lg font-semibold text-[var(--c-ink)]">
                Java Full Stack
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveTrackTab('java')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                activeTrackTab === 'java'
                  ? 'bg-[var(--c-mid)] text-white'
                  : 'bg-[var(--c-wash)] text-[var(--c-mid)]'
              }`}
            >
              {activeTrackTab === 'java' ? 'Viewing' : 'Select Track'}
            </button>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-[var(--c-mid)]">
              <span>Video Progress</span>
              <span className="font-mono tabular-nums">{javaAvgVideo}%</span>
            </div>
            <ProgressBar value={javaAvgVideo} color="sky" />
            <div className="flex justify-between text-[var(--c-mid)] pt-1">
              <span>Coding Practice Completed</span>
              <span className="font-mono tabular-nums">
                {javaPracticeCount}/{javaTotalCount} modules
              </span>
            </div>
            <ProgressBar value={javaPracticeCount} max={Math.max(1, javaTotalCount)} color="mint" />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[var(--c-line)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[var(--c-muted)]">Apna College YouTube</p>
              <h3 className="font-display text-lg font-semibold text-[var(--c-ink)]">
                MERN Stack
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveTrackTab('mern')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                activeTrackTab === 'mern'
                  ? 'bg-[var(--c-mid)] text-white'
                  : 'bg-[var(--c-wash)] text-[var(--c-mid)]'
              }`}
            >
              {activeTrackTab === 'mern' ? 'Viewing' : 'Select Track'}
            </button>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-[var(--c-mid)]">
              <span>Video Progress</span>
              <span className="font-mono tabular-nums">{mernAvgVideo}%</span>
            </div>
            <ProgressBar value={mernAvgVideo} color="periwinkle" />
            <div className="flex justify-between text-[var(--c-mid)] pt-1">
              <span>Practical Exercises Completed</span>
              <span className="font-mono tabular-nums">
                {mernPracticeCount}/{mernTotalCount} modules
              </span>
            </div>
            <ProgressBar value={mernPracticeCount} max={Math.max(1, mernTotalCount)} color="lavender" />
          </div>
        </div>
      </div>

      {/* Quick Study Hour Log */}
      <div className="rounded-2xl bg-white border border-[var(--c-line)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium text-[var(--c-ink)]">
          <Clock className="w-4 h-4 text-[var(--c-mid)]" />
          <span>Log {activeTrackTab === 'java' ? 'Java Full Stack' : 'MERN Stack'} Study Hours Today</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="number"
            min={0.25}
            step={0.25}
            value={logHoursVal}
            onChange={(e) => setLogHoursVal(e.target.value)}
            className="w-20 rounded-xl border border-[var(--c-line)] px-2.5 py-1.5 text-sm font-mono tabular-nums text-[var(--c-ink)]"
            aria-label="Hours studied"
          />
          <input
            type="text"
            value={logNoteVal}
            onChange={(e) => setLogNoteVal(e.target.value)}
            placeholder="What did you build or learn?"
            className="rounded-xl border border-[var(--c-line)] px-3 py-1.5 text-sm text-[var(--c-ink)] min-w-[200px]"
          />
          <button
            type="button"
            onClick={() => {
              const h = Math.max(0.25, Number(logHoursVal) || 0);
              logDevHours(activeTrackTab, h, logNoteVal.trim() || 'Study session');
              setLogNoteVal('');
            }}
            className="px-4 py-1.5 rounded-xl bg-[var(--c-tint)] hover:bg-[var(--c-pop)] text-xs font-semibold text-[var(--c-ink)]"
          >
            Log Hours
          </button>
        </div>
      </div>

      {/* Modules List */}
      <div className="space-y-3">
        {trackModules.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[var(--c-line)] p-10 text-center space-y-2">
            <BookOpen className="w-6 h-6 text-[var(--c-muted)] mx-auto" />
            <p className="font-display text-base font-semibold text-[var(--c-ink)]">
              No modules added yet for {activeTrackTab === 'java' ? 'Java Full Stack' : 'MERN Stack'}
            </p>
            <button
              type="button"
              onClick={() => openCreate(activeTrackTab)}
              className="px-4 py-2 rounded-xl bg-[var(--c-tint)] text-xs font-medium text-[var(--c-ink)]"
            >
              Add First Video Module
            </button>
          </div>
        ) : (
          trackModules.map((mod) => (
            <div
              key={mod.id}
              className="rounded-2xl bg-white border border-[var(--c-line)] p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--c-muted)]">
                    <span>{mod.chapter}</span>
                    <span aria-hidden="true">·</span>
                    <span>{mod.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span>{mod.status}</span>
                    {mod.hoursLogged > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{mod.hoursLogged}h logged</span>
                      </>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-[var(--c-ink)]">{mod.videoTitle}</h3>
                    {mod.videoLink && (
                      <a
                        href={mod.videoLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--c-mid)] hover:text-[var(--c-ink)]"
                      >
                        Watch <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(mod)}
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[var(--c-mid)] hover:bg-[var(--c-tint)]/70"
                    aria-label={`Edit ${mod.videoTitle}`}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteDevModule(mod.id)}
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[var(--c-muted)] hover:text-rose-700 hover:bg-rose-50"
                    aria-label={`Delete ${mod.videoTitle}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Separate Video vs Coding Practice controls */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[var(--c-line)]">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--c-mid)]">1. Video Watching Progress</span>
                    <span className="font-mono tabular-nums text-[var(--c-ink)]">{mod.videoPercent}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={mod.videoPercent}
                    onChange={(e) =>
                      updateDevModule(mod.id, { videoPercent: Number(e.target.value) })
                    }
                    className="w-full accent-[var(--c-mid)]"
                    aria-label={`Video completion percentage for ${mod.videoTitle}`}
                  />
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--c-bg)] border border-[var(--c-line)] px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-medium text-[var(--c-ink)]">
                      2. {mod.track === 'java' ? 'Coding Practice' : 'Practical Exercises'}
                    </p>
                    <p className="text-[11px] text-[var(--c-muted)]">
                      Tracked separately from watching the lecture
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--c-ink)] cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={mod.codingPracticeDone}
                      onChange={(e) =>
                        updateDevModule(mod.id, { codingPracticeDone: e.target.checked })
                      }
                      className="w-4 h-4 accent-[var(--c-mid)]"
                    />
                    <span>{mod.codingPracticeDone ? 'Practiced' : 'Not yet'}</span>
                  </label>
                </div>
              </div>

              {(mod.projectImplementation || mod.notes || mod.codingPracticeNotes) && (
                <div className="text-xs text-[var(--c-ink)] space-y-1 pt-1">
                  {mod.projectImplementation && (
                    <p>
                      <strong className="text-[var(--c-ink)]">Project Implementation:</strong>{' '}
                      {mod.projectImplementation}
                    </p>
                  )}
                  {mod.codingPracticeNotes && (
                    <p>
                      <strong className="text-[var(--c-ink)]">Practice Notes:</strong>{' '}
                      {mod.codingPracticeNotes}
                    </p>
                  )}
                  {mod.notes && (
                    <p>
                      <strong className="text-[var(--c-ink)]">Notes:</strong> {mod.notes}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Learning Module' : 'Add Learning Module'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && <p className="text-xs text-rose-700 bg-rose-50 px-3 py-2 rounded-lg">{formError}</p>}
          <div className="grid grid-cols-2 gap-2 p-1 bg-[var(--c-wash)] rounded-xl">
            <button
              type="button"
              onClick={() => setTrack('java')}
              className={`py-2 rounded-lg text-xs font-semibold ${
                track === 'java' ? 'bg-white text-[var(--c-ink)] shadow-xs' : 'text-[var(--c-mid)]'
              }`}
            >
              Java Full Stack (Coder Army)
            </button>
            <button
              type="button"
              onClick={() => setTrack('mern')}
              className={`py-2 rounded-lg text-xs font-semibold ${
                track === 'mern' ? 'bg-white text-[var(--c-ink)] shadow-xs' : 'text-[var(--c-mid)]'
              }`}
            >
              MERN Stack (Apna College)
            </button>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Video Title *</label>
            <input type="text" value={videoTitle} onChange={(e) => setVideoTitle(e.target.value)} className={inputCls} autoFocus />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Chapter</label>
              <input type="text" value={chapter} onChange={(e) => setChapter(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Topic</label>
              <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">YouTube Video Link</label>
            <input type="url" value={videoLink} onChange={(e) => setVideoLink(e.target.value)} className={inputCls} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Video Completion (%)</label>
              <input type="number" min={0} max={100} value={videoPercent} onChange={(e) => setVideoPercent(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as DevModuleStatus)} className={inputCls}>
                {MODULE_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-[var(--c-ink)]">
            <input
              type="checkbox"
              checked={codingPracticeDone}
              onChange={(e) => setCodingPracticeDone(e.target.checked)}
              className="w-4 h-4 accent-[var(--c-mid)]"
            />
            <span>Hands-on coding practice / practical exercise completed</span>
          </label>
          <div>
            <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Coding Practice Notes</label>
            <textarea rows={2} value={codingPracticeNotes} onChange={(e) => setCodingPracticeNotes(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Project Implementation Idea</label>
            <input type="text" value={projectImplementation} onChange={(e) => setProjectImplementation(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Lecture Notes</label>
            <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-sm font-medium text-[var(--c-mid)] hover:bg-[var(--c-tint)]/60">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl text-sm font-medium bg-[var(--c-mid)] text-white hover:bg-[var(--c-strong)]">
              {editing ? 'Save Changes' : 'Add Module'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
