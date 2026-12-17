import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Modal } from './Modal';
import {
  DSADifficulty,
  DSAStatus,
  DevTrack,
  Priority,
  RecurringRule,
  TaskCategory,
} from '../types/app';
import { DSA_TOPICS } from '../services/storage';
import { getLocalDateStr } from '../utils/dateUtils';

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

export function QuickActionModals() {
  const {
    state,
    quickActionModal,
    setQuickActionModal,
    addTask,
    addAssignment,
    addDSAProblem,
    addDevModule,
    logDevHours,
    updateProject,
    addProject,
    showToast,
  } = useApp();

  const today = getLocalDateStr();

  // Task form state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskCategory, setTaskCategory] = useState<TaskCategory>('DSA');
  const [taskPriority, setTaskPriority] = useState<Priority>('Medium');
  const [taskDate, setTaskDate] = useState(today);
  const [taskTime, setTaskTime] = useState('');
  const [taskRecurring, setTaskRecurring] = useState<RecurringRule>('none');

  // Assignment form state
  const [assignName, setAssignName] = useState('');
  const [assignSubject, setAssignSubject] = useState('');
  const [assignDeadline, setAssignDeadline] = useState(today);
  const [assignTime, setAssignTime] = useState('23:59');
  const [assignPriority, setAssignPriority] = useState<Priority>('High');
  const [assignDuration, setAssignDuration] = useState('60');
  const [assignNotes, setAssignNotes] = useState('');

  // DSA problem form state
  const [dsaName, setDsaName] = useState('');
  const [dsaTopic, setDsaTopic] = useState(DSA_TOPICS[0]);
  const [dsaDifficulty, setDsaDifficulty] = useState<DSADifficulty>('Medium');
  const [dsaLink, setDsaLink] = useState('');
  const [dsaStatus, setDsaStatus] = useState<DSAStatus>('Not Started');
  const [dsaApproach, setDsaApproach] = useState('');

  // Dev learning session state
  const [devTrack, setDevTrack] = useState<DevTrack>('java');
  const [devTitle, setDevTitle] = useState('');
  const [devLink, setDevLink] = useState('');
  const [devChapter, setDevChapter] = useState('');
  const [devTopic, setDevTopic] = useState('');
  const [devHours, setDevHours] = useState('1.5');
  const [devVideoPct, setDevVideoPct] = useState('50');
  const [devPracticeDone, setDevPracticeDone] = useState(false);

  // Project update state
  const [selectedProjectId, setSelectedProjectId] = useState(state.projects[0]?.id || '');
  const [projMilestone, setProjMilestone] = useState('');
  const [projProgress, setProjProgress] = useState('');
  const [projNewTask, setProjNewTask] = useState('');
  const [newProjectName, setNewProjectName] = useState('');

  const [formError, setFormError] = useState('');

  const closeAndReset = () => {
    setFormError('');
    setQuickActionModal(null);
  };

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) {
      setFormError('Please enter a task title.');
      return;
    }
    addTask({
      title: taskTitle.trim(),
      description: taskDesc.trim(),
      category: taskCategory,
      priority: taskPriority,
      dueDate: taskDate || today,
      dueTime: taskTime,
      recurring: taskRecurring,
    });
    setTaskTitle('');
    setTaskDesc('');
    setTaskTime('');
    closeAndReset();
  };

  const handleAssignmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignName.trim() || !assignSubject.trim()) {
      setFormError('Please enter both assignment name and subject.');
      return;
    }
    addAssignment({
      name: assignName.trim(),
      subject: assignSubject.trim(),
      assignedDate: today,
      deadlineDate: assignDeadline || today,
      deadlineTime: assignTime || '23:59',
      priority: assignPriority,
      estimatedMinutes: Math.max(10, Number(assignDuration) || 60),
      status: 'Pending',
      submissionDate: '',
      notes: assignNotes.trim(),
    });
    setAssignName('');
    setAssignSubject('');
    setAssignNotes('');
    closeAndReset();
  };

  const handleDSASubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dsaName.trim()) {
      setFormError('Please enter the DSA problem name.');
      return;
    }
    addDSAProblem({
      name: dsaName.trim(),
      topic: dsaTopic,
      difficulty: dsaDifficulty,
      link: dsaLink.trim(),
      dateStarted: dsaStatus === 'Not Started' ? '' : today,
      dateCompleted: dsaStatus === 'Solved' ? today : '',
      timeSpentMinutes: 0,
      solutionNotes: '',
      approach: dsaApproach.trim(),
      revisionDate: '',
      status: dsaStatus,
    });
    setDsaName('');
    setDsaLink('');
    setDsaApproach('');
    closeAndReset();
  };

  const handleDevSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!devTitle.trim()) {
      setFormError('Please enter a video or session title.');
      return;
    }
    const hrs = Math.max(0, Number(devHours) || 0);
    const pct = Math.min(100, Math.max(0, Number(devVideoPct) || 0));
    addDevModule({
      track: devTrack,
      videoTitle: devTitle.trim(),
      videoLink: devLink.trim(),
      chapter: devChapter.trim() || 'Session',
      topic: devTopic.trim() || 'Core Concepts',
      videoPercent: pct,
      codingPracticeDone: devPracticeDone,
      codingPracticeNotes: '',
      projectImplementation: '',
      notes: '',
      status: devPracticeDone && pct === 100 ? 'Completed' : devPracticeDone ? 'Practicing Code' : 'Watching Video',
      hoursLogged: hrs,
      lastStudiedDate: today,
    });
    if (hrs > 0) {
      logDevHours(devTrack, hrs, devTitle.trim());
    }
    setDevTitle('');
    setDevLink('');
    setDevChapter('');
    setDevTopic('');
    closeAndReset();
  };

  const handleProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = selectedProjectId || state.projects[0]?.id;
    if (!targetId && !newProjectName.trim()) {
      setFormError('Select a project or enter a new project name.');
      return;
    }

    if (newProjectName.trim()) {
      addProject({
        name: newProjectName.trim(),
        description: 'Added via quick project update',
        techStack: ['React', 'TypeScript'],
        features: [],
        pendingTasks: projNewTask.trim()
          ? [{ id: `pt-${Date.now()}`, text: projNewTask.trim(), done: false }]
          : [],
        bugs: [],
        githubUrl: '',
        liveUrl: '',
        progress: projProgress ? Math.min(100, Math.max(0, Number(projProgress))) : 0,
        nextMilestone: projMilestone.trim() || 'Initial setup',
      });
      setNewProjectName('');
      setProjMilestone('');
      setProjNewTask('');
      closeAndReset();
      return;
    }

    const existing = state.projects.find((p) => p.id === targetId);
    if (!existing) return;

    const nextTasks = projNewTask.trim()
      ? [
          ...existing.pendingTasks,
          { id: `pt-${Date.now()}`, text: projNewTask.trim(), done: false },
        ]
      : existing.pendingTasks;

    updateProject(existing.id, {
      nextMilestone: projMilestone.trim() || existing.nextMilestone,
      progress:
        projProgress !== ''
          ? Math.min(100, Math.max(0, Number(projProgress)))
          : existing.progress,
      pendingTasks: nextTasks,
    });
    showToast(`Updated ${existing.name}`);
    setProjMilestone('');
    setProjProgress('');
    setProjNewTask('');
    closeAndReset();
  };

  const inputCls =
    'w-full rounded-xl border border-[var(--c-line)] bg-white px-3.5 py-2.5 text-sm text-[var(--c-ink)] placeholder:text-[var(--c-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--c-pop)]';
  const labelCls = 'block text-xs font-medium text-[var(--c-mid)] mb-1';

  return (
    <>
      <Modal
        open={quickActionModal === 'task'}
        onClose={closeAndReset}
        title="Add Daily Task"
        subtitle="Schedule a study block, chore, or recurring habit"
      >
        <form onSubmit={handleTaskSubmit} className="space-y-4">
          {formError && <p className="text-xs text-rose-700 bg-rose-50 px-3 py-2 rounded-lg">{formError}</p>}
          <div>
            <label className={labelCls}>Task Title *</label>
            <input
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="e.g., Solve 3 Binary Tree problems"
              className={inputCls}
              autoFocus
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Category</label>
              <select
                value={taskCategory}
                onChange={(e) => setTaskCategory(e.target.value as TaskCategory)}
                className={inputCls}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Priority</label>
              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value as Priority)}
                className={inputCls}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Due Date</label>
              <input type="date" value={taskDate} onChange={(e) => setTaskDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Due Time</label>
              <input type="time" value={taskTime} onChange={(e) => setTaskTime(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Recurring</label>
              <select
                value={taskRecurring}
                onChange={(e) => setTaskRecurring(e.target.value as RecurringRule)}
                className={inputCls}
              >
                <option value="none">One-time</option>
                <option value="daily">Daily</option>
                <option value="weekdays">Weekdays</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Notes / Description</label>
            <textarea
              rows={2}
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              placeholder="Any helpful context..."
              className={inputCls}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeAndReset}
              className="px-4 py-2 rounded-xl text-sm font-medium text-[var(--c-mid)] hover:bg-[var(--c-tint)]/60"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-medium bg-[var(--c-mid)] text-white hover:bg-[var(--c-strong)] transition-colors"
            >
              Save Task
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={quickActionModal === 'assignment'}
        onClose={closeAndReset}
        title="Quick Class Assignment"
        subtitle="Capture right after class so you finish college work before dev study"
      >
        <form onSubmit={handleAssignmentSubmit} className="space-y-4">
          {formError && <p className="text-xs text-rose-700 bg-rose-50 px-3 py-2 rounded-lg">{formError}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Assignment Name *</label>
              <input
                type="text"
                value={assignName}
                onChange={(e) => setAssignName(e.target.value)}
                placeholder="e.g., Compiler Design Lab 4"
                className={inputCls}
                autoFocus
              />
            </div>
            <div>
              <label className={labelCls}>Subject *</label>
              <input
                type="text"
                value={assignSubject}
                onChange={(e) => setAssignSubject(e.target.value)}
                placeholder="e.g., Compiler Design"
                className={inputCls}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Deadline Date</label>
              <input type="date" value={assignDeadline} onChange={(e) => setAssignDeadline(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Deadline Time</label>
              <input type="time" value={assignTime} onChange={(e) => setAssignTime(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Est. Minutes</label>
              <input type="number" min={10} value={assignDuration} onChange={(e) => setAssignDuration(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Priority</label>
            <select
              value={assignPriority}
              onChange={(e) => setAssignPriority(e.target.value as Priority)}
              className={inputCls}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Notes</label>
            <textarea
              rows={2}
              value={assignNotes}
              onChange={(e) => setAssignNotes(e.target.value)}
              placeholder="Submission portal, lab instructions..."
              className={inputCls}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={closeAndReset} className="px-4 py-2 rounded-xl text-sm font-medium text-[var(--c-mid)] hover:bg-[var(--c-tint)]/60">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl text-sm font-medium bg-[var(--c-mid)] text-white hover:bg-[var(--c-strong)]">
              Add Assignment
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={quickActionModal === 'dsa'}
        onClose={closeAndReset}
        title="Add DSA Problem"
        subtitle="Apna College DSA Sheet · Log a problem and paste its link"
      >
        <form onSubmit={handleDSASubmit} className="space-y-4">
          {formError && <p className="text-xs text-rose-700 bg-rose-50 px-3 py-2 rounded-lg">{formError}</p>}
          <div>
            <label className={labelCls}>Problem Name *</label>
            <input
              type="text"
              value={dsaName}
              onChange={(e) => setDsaName(e.target.value)}
              placeholder="e.g., Search in Rotated Sorted Array"
              className={inputCls}
              autoFocus
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Topic</label>
              <select value={dsaTopic} onChange={(e) => setDsaTopic(e.target.value)} className={inputCls}>
                {DSA_TOPICS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Difficulty</label>
              <select value={dsaDifficulty} onChange={(e) => setDsaDifficulty(e.target.value as DSADifficulty)} className={inputCls}>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Initial Status</label>
              <select value={dsaStatus} onChange={(e) => setDsaStatus(e.target.value as DSAStatus)} className={inputCls}>
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Solved">Solved</option>
                <option value="Needs Revision">Needs Revision</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Problem Link</label>
            <input
              type="url"
              value={dsaLink}
              onChange={(e) => setDsaLink(e.target.value)}
              placeholder="https://leetcode.com/problems/..."
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Approach / Key Idea</label>
            <textarea
              rows={2}
              value={dsaApproach}
              onChange={(e) => setDsaApproach(e.target.value)}
              placeholder="Pattern, time/space complexity..."
              className={inputCls}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={closeAndReset} className="px-4 py-2 rounded-xl text-sm font-medium text-[var(--c-mid)] hover:bg-[var(--c-tint)]/60">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl text-sm font-medium bg-[var(--c-mid)] text-white hover:bg-[var(--c-strong)]">
              Save Problem
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={quickActionModal === 'dev'}
        onClose={closeAndReset}
        title="Add Learning Session"
        subtitle="Track Java Full Stack (Coder Army) or MERN Stack (Apna College)"
      >
        <form onSubmit={handleDevSubmit} className="space-y-4">
          {formError && <p className="text-xs text-rose-700 bg-rose-50 px-3 py-2 rounded-lg">{formError}</p>}
          <div className="grid grid-cols-2 gap-2 p-1 bg-[var(--c-line)] rounded-xl">
            <button
              type="button"
              onClick={() => setDevTrack('java')}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                devTrack === 'java' ? 'bg-white text-[var(--c-ink)] shadow-xs' : 'text-[var(--c-mid)]'
              }`}
            >
              Java Full Stack (Coder Army)
            </button>
            <button
              type="button"
              onClick={() => setDevTrack('mern')}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                devTrack === 'mern' ? 'bg-white text-[var(--c-ink)] shadow-xs' : 'text-[var(--c-mid)]'
              }`}
            >
              MERN Stack (Apna College)
            </button>
          </div>
          <div>
            <label className={labelCls}>Video / Lecture Title *</label>
            <input
              type="text"
              value={devTitle}
              onChange={(e) => setDevTitle(e.target.value)}
              placeholder="e.g., Spring Boot REST Controllers or React Hooks"
              className={inputCls}
              autoFocus
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Chapter</label>
              <input type="text" value={devChapter} onChange={(e) => setDevChapter(e.target.value)} placeholder="e.g., Chapter 4" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Topic</label>
              <input type="text" value={devTopic} onChange={(e) => setDevTopic(e.target.value)} placeholder="e.g., JWT Auth" className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>YouTube Video Link</label>
            <input type="url" value={devLink} onChange={(e) => setDevLink(e.target.value)} placeholder="https://youtube.com/..." className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Video Watched (%)</label>
              <input type="number" min={0} max={100} value={devVideoPct} onChange={(e) => setDevVideoPct(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Hours Studied Today</label>
              <input type="number" min={0} step={0.25} value={devHours} onChange={(e) => setDevHours(e.target.value)} className={inputCls} />
            </div>
          </div>
          <label className="flex items-center gap-2.5 text-sm text-[var(--c-ink)] cursor-pointer">
            <input
              type="checkbox"
              checked={devPracticeDone}
              onChange={(e) => setDevPracticeDone(e.target.checked)}
              className="w-4 h-4 rounded accent-[var(--c-mid)]"
            />
            <span>I completed hands-on coding practice separately from watching</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={closeAndReset} className="px-4 py-2 rounded-xl text-sm font-medium text-[var(--c-mid)] hover:bg-[var(--c-tint)]/60">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl text-sm font-medium bg-[var(--c-mid)] text-white hover:bg-[var(--c-strong)]">
              Save Session
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={quickActionModal === 'project'}
        onClose={closeAndReset}
        title="Add Project Update"
        subtitle="Log progress, next milestone, or a new task on your portfolio projects"
      >
        <form onSubmit={handleProjectSubmit} className="space-y-4">
          {formError && <p className="text-xs text-rose-700 bg-rose-50 px-3 py-2 rounded-lg">{formError}</p>}
          {state.projects.length > 0 && (
            <div>
              <label className={labelCls}>Select Existing Project</label>
              <select
                value={selectedProjectId || state.projects[0]?.id || ''}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className={inputCls}
              >
                {state.projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.progress}%)</option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className={labelCls}>Or Create New Project Name</label>
            <input
              type="text"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              placeholder="Leave blank to update selected project above"
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Updated Progress (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={projProgress}
                onChange={(e) => setProjProgress(e.target.value)}
                placeholder="e.g., 45"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Next Milestone</label>
              <input
                type="text"
                value={projMilestone}
                onChange={(e) => setProjMilestone(e.target.value)}
                placeholder="e.g., Deploy backend on Render"
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>Add Pending Task</label>
            <input
              type="text"
              value={projNewTask}
              onChange={(e) => setProjNewTask(e.target.value)}
              placeholder="e.g., Add unit tests for auth middleware"
              className={inputCls}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={closeAndReset} className="px-4 py-2 rounded-xl text-sm font-medium text-[var(--c-mid)] hover:bg-[var(--c-tint)]/60">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl text-sm font-medium bg-[var(--c-mid)] text-white hover:bg-[var(--c-strong)]">
              Save Update
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
