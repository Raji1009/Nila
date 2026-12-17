import React, { useState } from 'react';
import { Bug, Edit3, ExternalLink, FolderGit2, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import { ProgressBar } from '../components/BlueMotifs';
import { ProjectItem } from '../types/app';

export function ProjectsPage() {
  const { state, addProject, updateProject, deleteProject, showToast } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [techStackText, setTechStackText] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [progress, setProgress] = useState('0');
  const [nextMilestone, setNextMilestone] = useState('');
  const [formError, setFormError] = useState('');

  // Inline item add inputs keyed by project id
  const [newFeatureByProj, setNewFeatureByProj] = useState<Record<string, string>>({});
  const [newTaskByProj, setNewTaskByProj] = useState<Record<string, string>>({});
  const [newBugByProj, setNewBugByProj] = useState<Record<string, string>>({});

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setTechStackText('React, TypeScript, Node.js');
    setGithubUrl('');
    setLiveUrl('');
    setProgress('0');
    setNextMilestone('');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (p: ProjectItem) => {
    setEditing(p);
    setName(p.name);
    setDescription(p.description);
    setTechStackText(p.techStack.join(', '));
    setGithubUrl(p.githubUrl);
    setLiveUrl(p.liveUrl);
    setProgress(String(p.progress));
    setNextMilestone(p.nextMilestone);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Project name is required.');
      return;
    }
    const stack = techStackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editing) {
      updateProject(editing.id, {
        name: name.trim(),
        description: description.trim(),
        techStack: stack,
        githubUrl: githubUrl.trim(),
        liveUrl: liveUrl.trim(),
        progress: Math.min(100, Math.max(0, Number(progress) || 0)),
        nextMilestone: nextMilestone.trim(),
      });
      showToast('Project updated');
    } else {
      addProject({
        name: name.trim(),
        description: description.trim(),
        techStack: stack,
        features: [],
        pendingTasks: [],
        bugs: [],
        githubUrl: githubUrl.trim(),
        liveUrl: liveUrl.trim(),
        progress: Math.min(100, Math.max(0, Number(progress) || 0)),
        nextMilestone: nextMilestone.trim(),
      });
    }
    setModalOpen(false);
  };

  const addFeature = (p: ProjectItem) => {
    const text = (newFeatureByProj[p.id] || '').trim();
    if (!text) return;
    updateProject(p.id, {
      features: [...p.features, { id: `feat-${Date.now()}`, text, done: false }],
    });
    setNewFeatureByProj((prev) => ({ ...prev, [p.id]: '' }));
  };

  const addPendingTask = (p: ProjectItem) => {
    const text = (newTaskByProj[p.id] || '').trim();
    if (!text) return;
    updateProject(p.id, {
      pendingTasks: [...p.pendingTasks, { id: `pt-${Date.now()}`, text, done: false }],
    });
    setNewTaskByProj((prev) => ({ ...prev, [p.id]: '' }));
  };

  const addBug = (p: ProjectItem) => {
    const text = (newBugByProj[p.id] || '').trim();
    if (!text) return;
    updateProject(p.id, {
      bugs: [...p.bugs, { id: `bug-${Date.now()}`, text, fixed: false }],
    });
    setNewBugByProj((prev) => ({ ...prev, [p.id]: '' }));
  };

  const inputCls =
    'w-full rounded-xl border border-[var(--c-line)] bg-white px-3.5 py-2 text-sm text-[var(--c-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--c-pop)]';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--c-ink)]">
            Project Management
          </h1>
          <p className="text-sm text-[var(--c-mid)] mt-0.5">
            Track features, pending tasks, bugs, milestones, GitHub repositories, and live deployments.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[var(--c-mid)] text-white text-sm font-medium hover:bg-[var(--c-strong)] inline-flex items-center gap-2 whitespace-nowrap self-start"
        >
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      {state.projects.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[var(--c-line)] p-12 text-center space-y-3">
          <FolderGit2 className="w-7 h-7 text-[var(--c-muted)] mx-auto" />
          <p className="font-display text-base font-semibold text-[var(--c-ink)]">
            No projects tracked yet
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 rounded-xl bg-[var(--c-tint)] text-xs font-medium text-[var(--c-ink)]"
          >
            Add Your First Project
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {state.projects.map((p) => (
            <article
              key={p.id}
              className="rounded-2xl bg-white border border-[var(--c-line)] p-6 space-y-5"
            >
              {/* Top Row */}
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-display text-xl font-semibold text-[var(--c-ink)]">{p.name}</h2>
                    {p.githubUrl && (
                      <a
                        href={p.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--c-mid)] hover:text-[var(--c-ink)]"
                      >
                        GitHub <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {p.liveUrl && (
                      <a
                        href={p.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--c-mid)] hover:text-[var(--c-ink)]"
                      >
                        Live Demo <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <p className="text-sm text-[var(--c-ink)]">{p.description}</p>
                  <p className="text-xs text-[var(--c-muted)]">
                    {p.techStack.join(' · ')}
                    {p.nextMilestone ? ` · Next milestone: ${p.nextMilestone}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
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
                    onClick={() => deleteProject(p.id)}
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[var(--c-muted)] hover:text-rose-700 hover:bg-rose-50"
                    aria-label={`Delete ${p.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Progress Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--c-mid)]">Overall Project Progress</span>
                  <span className="font-mono tabular-nums font-semibold text-[var(--c-ink)]">
                    {p.progress}%
                  </span>
                </div>
                <ProgressBar value={p.progress} color="periwinkle" height="h-2.5" />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={p.progress}
                  onChange={(e) => updateProject(p.id, { progress: Number(e.target.value) })}
                  className="w-full accent-[var(--c-mid)]"
                  aria-label={`Adjust progress percentage for ${p.name}`}
                />
              </div>

              {/* 3 Columns: Features, Pending Tasks, Bugs */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 pt-2 border-t border-[var(--c-line)]">
                {/* Features */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold text-[var(--c-ink)]">
                    Features ({p.features.filter((f) => f.done).length}/{p.features.length})
                  </h3>
                  <div className="space-y-1.5">
                    {p.features.map((feat) => (
                      <div key={feat.id} className="flex items-start justify-between gap-2 text-xs">
                        <label className="flex items-start gap-2 cursor-pointer text-[var(--c-ink)]">
                          <input
                            type="checkbox"
                            checked={feat.done}
                            onChange={() =>
                              updateProject(p.id, {
                                features: p.features.map((x) =>
                                  x.id === feat.id ? { ...x, done: !x.done } : x
                                ),
                              })
                            }
                            className="mt-0.5 accent-[var(--c-mid)]"
                          />
                          <span className={feat.done ? 'line-through text-[var(--c-muted)]' : ''}>
                            {feat.text}
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            updateProject(p.id, {
                              features: p.features.filter((x) => x.id !== feat.id),
                            })
                          }
                          className="text-[var(--c-muted)] hover:text-rose-700"
                          aria-label="Remove feature"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={newFeatureByProj[p.id] || ''}
                      onChange={(e) =>
                        setNewFeatureByProj((prev) => ({ ...prev, [p.id]: e.target.value }))
                      }
                      placeholder="Add feature..."
                      className="flex-1 rounded-lg border border-[var(--c-line)] px-2.5 py-1.5 text-xs text-[var(--c-ink)]"
                    />
                    <button
                      type="button"
                      onClick={() => addFeature(p)}
                      className="px-2.5 py-1.5 rounded-lg bg-[var(--c-wash)] text-xs font-medium text-[var(--c-ink)] hover:bg-[var(--c-tint)]"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Pending Tasks */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold text-[var(--c-ink)]">
                    Pending Tasks ({p.pendingTasks.filter((t) => !t.done).length} open)
                  </h3>
                  <div className="space-y-1.5">
                    {p.pendingTasks.map((task) => (
                      <div key={task.id} className="flex items-start justify-between gap-2 text-xs">
                        <label className="flex items-start gap-2 cursor-pointer text-[var(--c-ink)]">
                          <input
                            type="checkbox"
                            checked={task.done}
                            onChange={() =>
                              updateProject(p.id, {
                                pendingTasks: p.pendingTasks.map((x) =>
                                  x.id === task.id ? { ...x, done: !x.done } : x
                                ),
                              })
                            }
                            className="mt-0.5 accent-[var(--c-mid)]"
                          />
                          <span className={task.done ? 'line-through text-[var(--c-muted)]' : ''}>
                            {task.text}
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            updateProject(p.id, {
                              pendingTasks: p.pendingTasks.filter((x) => x.id !== task.id),
                            })
                          }
                          className="text-[var(--c-muted)] hover:text-rose-700"
                          aria-label="Remove task"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={newTaskByProj[p.id] || ''}
                      onChange={(e) =>
                        setNewTaskByProj((prev) => ({ ...prev, [p.id]: e.target.value }))
                      }
                      placeholder="Add task..."
                      className="flex-1 rounded-lg border border-[var(--c-line)] px-2.5 py-1.5 text-xs text-[var(--c-ink)]"
                    />
                    <button
                      type="button"
                      onClick={() => addPendingTask(p)}
                      className="px-2.5 py-1.5 rounded-lg bg-[var(--c-wash)] text-xs font-medium text-[var(--c-ink)] hover:bg-[var(--c-tint)]"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Bugs */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold text-[var(--c-ink)] flex items-center gap-1.5">
                    <Bug className="w-3.5 h-3.5 text-[var(--c-mid)]" />
                    Bugs ({p.bugs.filter((b) => !b.fixed).length} open)
                  </h3>
                  <div className="space-y-1.5">
                    {p.bugs.map((bug) => (
                      <div key={bug.id} className="flex items-start justify-between gap-2 text-xs">
                        <label className="flex items-start gap-2 cursor-pointer text-[var(--c-ink)]">
                          <input
                            type="checkbox"
                            checked={bug.fixed}
                            onChange={() =>
                              updateProject(p.id, {
                                bugs: p.bugs.map((x) =>
                                  x.id === bug.id ? { ...x, fixed: !x.fixed } : x
                                ),
                              })
                            }
                            className="mt-0.5 accent-[var(--c-mid)]"
                          />
                          <span className={bug.fixed ? 'line-through text-[var(--c-muted)]' : ''}>
                            {bug.text}
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            updateProject(p.id, {
                              bugs: p.bugs.filter((x) => x.id !== bug.id),
                            })
                          }
                          className="text-[var(--c-muted)] hover:text-rose-700"
                          aria-label="Remove bug"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={newBugByProj[p.id] || ''}
                      onChange={(e) =>
                        setNewBugByProj((prev) => ({ ...prev, [p.id]: e.target.value }))
                      }
                      placeholder="Log bug..."
                      className="flex-1 rounded-lg border border-[var(--c-line)] px-2.5 py-1.5 text-xs text-[var(--c-ink)]"
                    />
                    <button
                      type="button"
                      onClick={() => addBug(p)}
                      className="px-2.5 py-1.5 rounded-lg bg-[var(--c-wash)] text-xs font-medium text-[var(--c-ink)] hover:bg-[var(--c-tint)]"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Project' : 'New Project'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && <p className="text-xs text-rose-700 bg-rose-50 px-3 py-2 rounded-lg">{formError}</p>}
          <div>
            <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Project Name *</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} autoFocus />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Description</label>
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Technology Stack (comma separated)</label>
            <input type="text" value={techStackText} onChange={(e) => setTechStackText(e.target.value)} className={inputCls} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">GitHub URL</label>
              <input type="url" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/..." className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Live Deployment URL</label>
              <input type="url" value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder="https://..." className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Progress (%)</label>
              <input type="number" min={0} max={100} value={progress} onChange={(e) => setProgress(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Next Milestone</label>
              <input type="text" value={nextMilestone} onChange={(e) => setNextMilestone(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-sm font-medium text-[var(--c-mid)] hover:bg-[var(--c-tint)]/60">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl text-sm font-medium bg-[var(--c-mid)] text-white hover:bg-[var(--c-strong)]">
              {editing ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
