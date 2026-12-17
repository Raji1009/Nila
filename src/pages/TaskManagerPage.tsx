import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Edit3,
  List,
  Plus,
  Repeat,
  Search,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import {
  Priority,
  RecurringRule,
  TaskCategory,
  TaskItem,
} from '../types/app';
import {
  formatShortDate,
  getLocalDateStr,
  getWeekDates,
  isTaskOverdue,
} from '../utils/dateUtils';

const CATEGORIES: TaskCategory[] = [
  'DSA',
  'Java Full Stack',
  'MERN Stack',
  'College Assignments',
  'Projects',
  'Health',
  'Personal',
];
const PRIORITIES: Priority[] = ['Low', 'Medium', 'High', 'Urgent'];

type StatusFilter = 'all' | 'pending' | 'completed' | 'overdue';
type ViewMode = 'list' | 'daily' | 'weekly';

export function TaskManagerPage() {
  const { state, addTask, updateTask, toggleTaskComplete, deleteTask, showToast } = useApp();

  const today = getLocalDateStr();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [selectedDay, setSelectedDay] = useState(today);

  // Add / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TaskCategory>('DSA');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [dueDate, setDueDate] = useState(today);
  const [dueTime, setDueTime] = useState('');
  const [recurring, setRecurring] = useState<RecurringRule>('none');
  const [formError, setFormError] = useState('');

  const openCreateModal = (presetDate?: string) => {
    setEditingTask(null);
    setTitle('');
    setDescription('');
    setCategory('DSA');
    setPriority('Medium');
    setDueDate(presetDate || today);
    setDueTime('');
    setRecurring('none');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (task: TaskItem) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setCategory(task.category);
    setPriority(task.priority);
    setDueDate(task.dueDate);
    setDueTime(task.dueTime);
    setRecurring(task.recurring);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Task title is required.');
      return;
    }
    if (editingTask) {
      updateTask(editingTask.id, {
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        dueDate: dueDate || today,
        dueTime,
        recurring,
      });
      showToast('Task updated');
    } else {
      addTask({
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        dueDate: dueDate || today,
        dueTime,
        recurring,
      });
    }
    setModalOpen(false);
  };

  const overdueTasks = useMemo(
    () => state.tasks.filter((t) => isTaskOverdue(t.dueDate, t.dueTime, t.completed)),
    [state.tasks]
  );

  const filteredTasks = useMemo(() => {
    return state.tasks
      .filter((t) => {
        const overdue = isTaskOverdue(t.dueDate, t.dueTime, t.completed);
        if (statusFilter === 'pending' && t.completed) return false;
        if (statusFilter === 'completed' && !t.completed) return false;
        if (statusFilter === 'overdue' && !overdue) return false;
        if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
        if (
          search.trim() &&
          !t.title.toLowerCase().includes(search.toLowerCase()) &&
          !t.description.toLowerCase().includes(search.toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return (a.dueDate + a.dueTime).localeCompare(b.dueDate + b.dueTime);
      });
  }, [state.tasks, statusFilter, categoryFilter, search]);

  const weekDates = useMemo(() => getWeekDates(new Date()), []);

  const dayTasks = useMemo(
    () =>
      filteredTasks.filter((t) => t.dueDate === selectedDay),
    [filteredTasks, selectedDay]
  );

  const inputCls =
    'w-full rounded-xl border border-[var(--c-line)] bg-white px-3.5 py-2 text-sm text-[var(--c-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--c-pop)]';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--c-ink)]">
            Daily Task Manager
          </h1>
          <p className="text-sm text-[var(--c-mid)] mt-0.5">
            Organize DSA, Full Stack, Assignments, Projects, and personal life in one calm view.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openCreateModal()}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[var(--c-mid)] text-white text-sm font-medium hover:bg-[var(--c-strong)] transition-colors inline-flex items-center gap-2 whitespace-nowrap self-start"
        >
          <Plus className="w-4 h-4" />
          New Task
        </button>
      </div>

      {/* Overdue Alert Strip */}
      {overdueTasks.length > 0 && (
        <div className="rounded-2xl bg-[var(--c-line)] border border-rose-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>
              <strong className="font-semibold tabular-nums">{overdueTasks.length}</strong>{' '}
              overdue {overdueTasks.length === 1 ? 'task needs' : 'tasks need'} your attention.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('overdue');
              setViewMode('list');
            }}
            className="text-xs font-semibold text-rose-800 underline underline-offset-2 hover:text-rose-950"
          >
            Show Overdue Tasks
          </button>
        </div>
      )}

      {/* Controls Bar */}
      <div className="rounded-2xl bg-white border border-[var(--c-line)] p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* View switcher */}
          <div className="inline-flex p-1 bg-[var(--c-wash)] rounded-xl self-start">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap ${
                viewMode === 'list' ? 'bg-white text-[var(--c-ink)] shadow-xs' : 'text-[var(--c-mid)]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              List View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('daily')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap ${
                viewMode === 'daily' ? 'bg-white text-[var(--c-ink)] shadow-xs' : 'text-[var(--c-mid)]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              Daily View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('weekly')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap ${
                viewMode === 'weekly' ? 'bg-white text-[var(--c-ink)] shadow-xs' : 'text-[var(--c-mid)]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              Weekly Calendar
            </button>
          </div>

          {/* Search & Category */}
          <div className="flex flex-col sm:flex-row gap-2.5 flex-1 lg:max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--c-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--c-line)] bg-[var(--c-bg)] text-sm text-[var(--c-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--c-pop)]"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-[var(--c-line)] bg-[var(--c-bg)] px-3 py-2 text-sm text-[var(--c-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--c-pop)]"
              aria-label="Filter by category"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Status segmented filter */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[var(--c-line)]">
          {(
            [
              { id: 'all', label: `All (${state.tasks.length})` },
              {
                id: 'pending',
                label: `Pending (${state.tasks.filter((t) => !t.completed).length})`,
              },
              {
                id: 'completed',
                label: `Completed (${state.tasks.filter((t) => t.completed).length})`,
              },
              { id: 'overdue', label: `Overdue (${overdueTasks.length})` },
            ] as { id: StatusFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-[var(--c-tint)] text-[var(--c-ink)]'
                  : 'text-[var(--c-mid)] hover:bg-[var(--c-line)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* View Content */}
      {viewMode === 'list' && (
        <div className="rounded-2xl bg-white border border-[var(--c-line)] divide-y divide-[var(--c-line)]">
          {filteredTasks.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="font-display text-base font-semibold text-[var(--c-ink)]">
                No tasks match your filters
              </p>
              <p className="text-xs text-[var(--c-muted)]">
                Try clearing filters or add a new task for your study plan.
              </p>
            </div>
          ) : (
            filteredTasks.map((task) => {
              const overdue = isTaskOverdue(task.dueDate, task.dueTime, task.completed);
              return (
                <div
                  key={task.id}
                  className={`p-4 sm:px-6 flex items-start justify-between gap-4 transition-colors ${
                    overdue ? 'bg-[var(--c-line)]' : 'hover:bg-[var(--c-bg)]'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTaskComplete(task.id)}
                      className="mt-1 w-4 h-4 rounded accent-[var(--c-mid)] cursor-pointer shrink-0"
                      aria-label={`Complete ${task.title}`}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <p
                        className={`text-sm font-semibold ${
                          task.completed ? 'line-through text-[var(--c-muted)]' : 'text-[var(--c-ink)]'
                        }`}
                      >
                        {task.title}
                      </p>
                      {task.description && (
                        <p className="text-xs text-[var(--c-mid)] leading-relaxed">{task.description}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--c-muted)]">
                        <span>{task.category}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            task.priority === 'Urgent' || task.priority === 'High'
                              ? 'text-[var(--c-line)] font-medium'
                              : ''
                          }
                        >
                          {task.priority} priority
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatShortDate(task.dueDate)}
                          {task.dueTime ? ` at ${task.dueTime}` : ''}
                        </span>
                        {task.recurring !== 'none' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 capitalize">
                              <Repeat className="w-3 h-3" /> {task.recurring}
                            </span>
                          </>
                        )}
                        {overdue && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-rose-700 font-semibold">Overdue</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(task)}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[var(--c-mid)] hover:bg-[var(--c-tint)]/70"
                      aria-label={`Edit ${task.title}`}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[var(--c-muted)] hover:text-rose-700 hover:bg-rose-50"
                      aria-label={`Delete ${task.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {viewMode === 'daily' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white border border-[var(--c-line)] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <label className="text-xs font-medium text-[var(--c-mid)]">Select Day</label>
              <input
                type="date"
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="rounded-xl border border-[var(--c-line)] px-3 py-1.5 text-sm text-[var(--c-ink)]"
              />
            </div>
            <button
              type="button"
              onClick={() => openCreateModal(selectedDay)}
              className="px-3.5 py-1.5 rounded-xl bg-[var(--c-tint)] text-xs font-medium text-[var(--c-ink)] hover:bg-[var(--c-pop)]"
            >
              + Add Task for {formatShortDate(selectedDay)}
            </button>
          </div>

          <div className="rounded-2xl bg-white border border-[var(--c-line)] divide-y divide-[var(--c-line)]">
            {dayTasks.length === 0 ? (
              <div className="p-8 text-center text-sm text-[var(--c-muted)]">
                No tasks scheduled on {formatShortDate(selectedDay)}.
              </div>
            ) : (
              dayTasks.map((t) => (
                <div key={t.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-16 text-xs font-mono tabular-nums text-[var(--c-muted)] shrink-0">
                      {t.dueTime || 'Anytime'}
                    </span>
                    <input
                      type="checkbox"
                      checked={t.completed}
                      onChange={() => toggleTaskComplete(t.id)}
                      className="w-4 h-4 accent-[var(--c-mid)]"
                    />
                    <div className="min-w-0">
                      <p className={`text-sm font-medium ${t.completed ? 'line-through text-[var(--c-muted)]' : 'text-[var(--c-ink)]'}`}>
                        {t.title}
                      </p>
                      <p className="text-xs text-[var(--c-muted)]">
                        {t.category} · {t.priority}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditModal(t)}
                    className="text-xs font-medium text-[var(--c-mid)] hover:text-[var(--c-ink)]"
                  >
                    Edit
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {viewMode === 'weekly' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3">
          {weekDates.map((dateStr) => {
            const [y, m, d] = dateStr.split('-').map(Number);
            const dt = new Date(y, m - 1, d);
            const dayShort = dt.toLocaleDateString('en-US', { weekday: 'short' });
            const itemsForDay = filteredTasks.filter((t) => t.dueDate === dateStr);
            const assignmentsForDay = state.assignments.filter(
              (a) => a.deadlineDate === dateStr && a.status !== 'Completed' && a.status !== 'Submitted'
            );
            const isToday = dateStr === today;

            return (
              <div
                key={dateStr}
                className={`rounded-2xl border p-3.5 flex flex-col gap-2.5 min-h-[220px] ${
                  isToday
                    ? 'bg-[var(--c-wash)] border-[var(--c-pop)]'
                    : 'bg-white border-[var(--c-line)]'
                }`}
              >
                <div className="flex items-center justify-between border-b border-[var(--c-tint)] pb-2">
                  <div>
                    <p className="text-xs font-semibold text-[var(--c-ink)]">{dayShort}</p>
                    <p className="text-[11px] font-mono tabular-nums text-[var(--c-muted)]">
                      {formatShortDate(dateStr)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCreateModal(dateStr)}
                    className="w-7 h-7 rounded-lg bg-white border border-[var(--c-line)] flex items-center justify-center text-[var(--c-mid)] hover:bg-[var(--c-tint)]"
                    title={`Add task on ${dateStr}`}
                    aria-label={`Add task on ${dateStr}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-2 flex-1">
                  {assignmentsForDay.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-lg bg-[var(--c-wash2)] px-2.5 py-1.5 text-xs text-[var(--c-ink)]"
                    >
                      <p className="font-medium truncate">{a.name}</p>
                      <p className="text-[11px] text-[var(--c-mid)] truncate">Due · {a.subject}</p>
                    </div>
                  ))}

                  {itemsForDay.map((task) => (
                    <div
                      key={task.id}
                      className="rounded-lg bg-[var(--c-bg)] border border-[var(--c-tint)] px-2.5 py-1.5 flex items-start gap-2"
                    >
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleTaskComplete(task.id)}
                        className="mt-0.5 w-3.5 h-3.5 accent-[var(--c-mid)] shrink-0"
                      />
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-medium leading-snug ${
                            task.completed ? 'line-through text-[var(--c-muted)]' : 'text-[var(--c-ink)]'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-[10px] text-[var(--c-muted)]">{task.category}</p>
                      </div>
                    </div>
                  ))}

                  {itemsForDay.length === 0 && assignmentsForDay.length === 0 && (
                    <p className="text-[11px] text-[var(--c-muted)] italic pt-2">Open day</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? 'Edit Task' : 'Create Task'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && <p className="text-xs text-rose-700 bg-rose-50 px-3 py-2 rounded-lg">{formError}</p>}
          <div>
            <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Task Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputCls}
              placeholder="What do you want to accomplish?"
              autoFocus
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as TaskCategory)} className={inputCls}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} className={inputCls}>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Due Date</label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Due Time</label>
              <input type="time" value={dueTime} onChange={(e) => setDueTime(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Recurring</label>
              <select value={recurring} onChange={(e) => setRecurring(e.target.value as RecurringRule)} className={inputCls}>
                <option value="none">One-time</option>
                <option value="daily">Daily</option>
                <option value="weekdays">Weekdays</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Description</label>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-sm font-medium text-[var(--c-mid)] hover:bg-[var(--c-tint)]/60">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl text-sm font-medium bg-[var(--c-mid)] text-white hover:bg-[var(--c-strong)]">
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
