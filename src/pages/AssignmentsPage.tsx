import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Edit3, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import { AssignmentItem, AssignmentStatus, Priority } from '../types/app';
import {
  formatMinutesToHours,
  formatShortDate,
  getLocalDateStr,
  isAssignmentOverdue,
} from '../utils/dateUtils';

const STATUSES: AssignmentStatus[] = ['Pending', 'In Progress', 'Completed', 'Submitted'];
const PRIORITIES: Priority[] = ['Low', 'Medium', 'High', 'Urgent'];

type AssignmentTab = 'today' | 'upcoming' | 'overdue' | 'completed' | 'all';

export function AssignmentsPage() {
  const { state, addAssignment, updateAssignment, deleteAssignment, showToast } = useApp();
  const today = getLocalDateStr();

  const [tab, setTab] = useState<AssignmentTab>('all');

  // Quick class capture inline bar
  const [quickName, setQuickName] = useState('');
  const [quickSubject, setQuickSubject] = useState('');
  const [quickDeadline, setQuickDeadline] = useState(today);
  const [quickEstMins, setQuickEstMins] = useState('45');
  const [quickError, setQuickError] = useState('');

  // Full Edit / Create Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AssignmentItem | null>(null);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [assignedDate, setAssignedDate] = useState(today);
  const [deadlineDate, setDeadlineDate] = useState(today);
  const [deadlineTime, setDeadlineTime] = useState('23:59');
  const [priority, setPriority] = useState<Priority>('High');
  const [estimatedMinutes, setEstimatedMinutes] = useState('60');
  const [status, setStatus] = useState<AssignmentStatus>('Pending');
  const [submissionDate, setSubmissionDate] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickName.trim() || !quickSubject.trim()) {
      setQuickError('Enter assignment name and subject.');
      return;
    }
    setQuickError('');
    addAssignment({
      name: quickName.trim(),
      subject: quickSubject.trim(),
      assignedDate: today,
      deadlineDate: quickDeadline || today,
      deadlineTime: '23:59',
      priority: 'High',
      estimatedMinutes: Math.max(10, Number(quickEstMins) || 45),
      status: 'Pending',
      submissionDate: '',
      notes: '',
    });
    setQuickName('');
    setQuickSubject('');
  };

  const openEdit = (a: AssignmentItem) => {
    setEditing(a);
    setName(a.name);
    setSubject(a.subject);
    setAssignedDate(a.assignedDate);
    setDeadlineDate(a.deadlineDate);
    setDeadlineTime(a.deadlineTime);
    setPriority(a.priority);
    setEstimatedMinutes(String(a.estimatedMinutes));
    setStatus(a.status);
    setSubmissionDate(a.submissionDate);
    setNotes(a.notes);
    setFormError('');
    setModalOpen(true);
  };

  const openCreate = () => {
    setEditing(null);
    setName('');
    setSubject('');
    setAssignedDate(today);
    setDeadlineDate(today);
    setDeadlineTime('23:59');
    setPriority('High');
    setEstimatedMinutes('60');
    setStatus('Pending');
    setSubmissionDate('');
    setNotes('');
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !subject.trim()) {
      setFormError('Please provide both assignment name and subject.');
      return;
    }
    const isDone = status === 'Completed' || status === 'Submitted';
    const payload = {
      name: name.trim(),
      subject: subject.trim(),
      assignedDate: assignedDate || today,
      deadlineDate: deadlineDate || today,
      deadlineTime: deadlineTime || '23:59',
      priority,
      estimatedMinutes: Math.max(5, Number(estimatedMinutes) || 30),
      status,
      submissionDate: isDone ? submissionDate || today : submissionDate,
      notes: notes.trim(),
    };
    if (editing) {
      updateAssignment(editing.id, payload);
      showToast('Assignment updated');
    } else {
      addAssignment(payload);
    }
    setModalOpen(false);
  };

  const todayList = useMemo(
    () =>
      state.assignments.filter(
        (a) =>
          (a.assignedDate === today || a.deadlineDate === today) &&
          a.status !== 'Completed' &&
          a.status !== 'Submitted'
      ),
    [state.assignments, today]
  );

  const overdueList = useMemo(
    () =>
      state.assignments.filter((a) =>
        isAssignmentOverdue(a.deadlineDate, a.deadlineTime, a.status)
      ),
    [state.assignments]
  );

  const upcomingList = useMemo(
    () =>
      state.assignments
        .filter(
          (a) =>
            a.status !== 'Completed' &&
            a.status !== 'Submitted' &&
            a.deadlineDate >= today &&
            !isAssignmentOverdue(a.deadlineDate, a.deadlineTime, a.status)
        )
        .sort((a, b) => a.deadlineDate.localeCompare(b.deadlineDate)),
    [state.assignments, today]
  );

  const completedList = useMemo(
    () =>
      state.assignments.filter(
        (a) => a.status === 'Completed' || a.status === 'Submitted'
      ),
    [state.assignments]
  );

  const displayedList = useMemo(() => {
    if (tab === 'today') return todayList;
    if (tab === 'upcoming') return upcomingList;
    if (tab === 'overdue') return overdueList;
    if (tab === 'completed') return completedList;
    return [...state.assignments].sort((a, b) => a.deadlineDate.localeCompare(b.deadlineDate));
  }, [tab, todayList, upcomingList, overdueList, completedList, state.assignments]);

  const inputCls =
    'w-full rounded-xl border border-[var(--c-line)] bg-white px-3.5 py-2 text-sm text-[var(--c-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--c-pop)]';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--c-ink)]">
            College Assignment Manager
          </h1>
          <p className="text-sm text-[var(--c-mid)] mt-0.5">
            Capture class assignments immediately and finish daily coursework before development study.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[var(--c-mid)] text-white text-sm font-medium hover:bg-[var(--c-strong)] inline-flex items-center gap-2 whitespace-nowrap self-start"
        >
          <Plus className="w-4 h-4" />
          Detailed Assignment
        </button>
      </div>

      {/* Quick Class Capture Form */}
      <form
        onSubmit={handleQuickAdd}
        className="rounded-2xl bg-gradient-to-r from-[var(--c-wash)] to-[var(--c-wash2)] border border-[var(--c-line)] p-5 space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-[var(--c-ink)]">
            Quick Capture Right After Class
          </h2>
          <span className="text-xs text-[var(--c-mid)]">
            {todayList.length === 0 && overdueList.length === 0
              ? 'Ready for dev study'
              : `${todayList.length + overdueList.length} open before dev`}
          </span>
        </div>
        {quickError && <p className="text-xs text-rose-700">{quickError}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <input
            type="text"
            value={quickName}
            onChange={(e) => setQuickName(e.target.value)}
            placeholder="Assignment title (e.g., CN Lab 5)"
            className="sm:col-span-4 rounded-xl border border-[var(--c-line)] bg-white px-3.5 py-2 text-sm text-[var(--c-ink)]"
          />
          <input
            type="text"
            value={quickSubject}
            onChange={(e) => setQuickSubject(e.target.value)}
            placeholder="Subject (e.g., Computer Networks)"
            className="sm:col-span-3 rounded-xl border border-[var(--c-line)] bg-white px-3.5 py-2 text-sm text-[var(--c-ink)]"
          />
          <input
            type="date"
            value={quickDeadline}
            onChange={(e) => setQuickDeadline(e.target.value)}
            className="sm:col-span-2 rounded-xl border border-[var(--c-line)] bg-white px-3 py-2 text-sm text-[var(--c-ink)]"
            aria-label="Deadline date"
          />
          <input
            type="number"
            min={10}
            value={quickEstMins}
            onChange={(e) => setQuickEstMins(e.target.value)}
            placeholder="Mins"
            className="sm:col-span-1 rounded-xl border border-[var(--c-line)] bg-white px-2.5 py-2 text-sm font-mono tabular-nums text-[var(--c-ink)]"
            aria-label="Estimated minutes"
          />
          <button
            type="submit"
            className="sm:col-span-2 rounded-xl bg-[var(--c-mid)] text-white text-sm font-medium hover:bg-[var(--c-strong)] px-4 py-2 whitespace-nowrap"
          >
            Quick Add
          </button>
        </div>
      </form>

      {/* Overdue Alert */}
      {overdueList.length > 0 && (
        <div className="rounded-2xl bg-[var(--c-line)] border border-rose-200 px-5 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>
              <strong className="font-mono tabular-nums">{overdueList.length}</strong> assignment
              {overdueList.length > 1 ? 's are' : ' is'} past deadline.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setTab('overdue')}
            className="text-xs font-semibold text-rose-800 underline"
          >
            View Overdue
          </button>
        </div>
      )}

      {/* Segmented Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-white border border-[var(--c-line)] p-1.5 rounded-2xl">
        {(
          [
            { id: 'all', label: `All (${state.assignments.length})` },
            { id: 'today', label: `Today (${todayList.length})` },
            { id: 'upcoming', label: `Upcoming (${upcomingList.length})` },
            { id: 'overdue', label: `Overdue (${overdueList.length})` },
            { id: 'completed', label: `Completed (${completedList.length})` },
          ] as { id: AssignmentTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
              tab === t.id ? 'bg-[var(--c-tint)] text-[var(--c-ink)]' : 'text-[var(--c-mid)] hover:bg-[var(--c-line)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Assignments List */}
      <div className="rounded-2xl bg-white border border-[var(--c-line)] divide-y divide-[var(--c-line)]">
        {displayedList.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <CheckCircle2 className="w-6 h-6 text-[var(--c-muted)] mx-auto" />
            <p className="font-display text-base font-semibold text-[var(--c-ink)]">
              No assignments in this view
            </p>
            <p className="text-xs text-[var(--c-muted)]">
              Use the Quick Capture bar above right after class to log any new coursework.
            </p>
          </div>
        ) : (
          displayedList.map((a) => {
            const overdue = isAssignmentOverdue(a.deadlineDate, a.deadlineTime, a.status);
            return (
              <div
                key={a.id}
                className={`p-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  overdue ? 'bg-[var(--c-line)]' : ''
                }`}
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-[var(--c-ink)]">{a.name}</h3>
                    {overdue && (
                      <span className="text-xs font-semibold text-rose-700">Overdue</span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--c-muted)]">
                    <span className="font-medium text-[var(--c-mid)]">{a.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span>Assigned {formatShortDate(a.assignedDate)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Due {formatShortDate(a.deadlineDate)} {a.deadlineTime}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{a.priority} priority</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Est. {formatMinutesToHours(a.estimatedMinutes)}
                    </span>
                    {a.submissionDate && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Submitted {formatShortDate(a.submissionDate)}</span>
                      </>
                    )}
                  </div>
                  {a.notes && <p className="text-xs text-[var(--c-ink)] pt-1">{a.notes}</p>}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={a.status}
                    onChange={(e) => {
                      const next = e.target.value as AssignmentStatus;
                      updateAssignment(a.id, {
                        status: next,
                        submissionDate:
                          next === 'Completed' || next === 'Submitted'
                            ? a.submissionDate || today
                            : '',
                      });
                    }}
                    className="rounded-lg border border-[var(--c-line)] bg-white px-2.5 py-1.5 text-xs font-medium text-[var(--c-ink)]"
                    aria-label={`Status for ${a.name}`}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => openEdit(a)}
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[var(--c-mid)] hover:bg-[var(--c-tint)]/70"
                    aria-label={`Edit ${a.name}`}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteAssignment(a.id)}
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[var(--c-muted)] hover:text-rose-700 hover:bg-rose-50"
                    aria-label={`Delete ${a.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Assignment' : 'New College Assignment'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && <p className="text-xs text-rose-700 bg-rose-50 px-3 py-2 rounded-lg">{formError}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Assignment Name *</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} autoFocus />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Subject *</label>
              <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Assigned Date</label>
              <input type="date" value={assignedDate} onChange={(e) => setAssignedDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Deadline Date</label>
              <input type="date" value={deadlineDate} onChange={(e) => setDeadlineDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Deadline Time</label>
              <input type="time" value={deadlineTime} onChange={(e) => setDeadlineTime(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} className={inputCls}>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Est. Minutes</label>
              <input type="number" min={5} value={estimatedMinutes} onChange={(e) => setEstimatedMinutes(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as AssignmentStatus)} className={inputCls}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Submission Date</label>
              <input type="date" value={submissionDate} onChange={(e) => setSubmissionDate(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Notes</label>
            <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-sm font-medium text-[var(--c-mid)] hover:bg-[var(--c-tint)]/60">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl text-sm font-medium bg-[var(--c-mid)] text-white hover:bg-[var(--c-strong)]">
              {editing ? 'Save Changes' : 'Add Assignment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
