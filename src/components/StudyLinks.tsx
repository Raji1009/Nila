import { useState } from 'react';
import { useApp } from '../context/AppContext';

const SITES = [
  { url: 'https://dsa.apnacollege.in/share/be6602feff245360177203008287700b67cb6233f35be', name: 'My DSA profile', by: 'Shared Apna College sheet', tabs: ['home', 'dsa'] },
  { url: 'https://dsa.apnacollege.in/', name: 'Practise DSA', by: 'Apna College DSA sheet', tabs: ['home', 'dsa'] },
  { url: 'https://www.apnacollege.in/', name: 'Learn DSA and MERN', by: 'Apna College', tabs: ['home', 'dsa', 'dev'] },
  { url: 'https://www.coderarmy.in/', name: 'Learn Java Full Stack', by: 'Coder Army', tabs: ['home', 'dev'] },
  { url: 'https://drive.google.com/drive/folders/1m0Y_MZO80GFF1QJs8f3qzhXVRo1IzyXO', name: 'Hexaware capstones', by: 'Google Drive folder', tabs: ['home', 'projects', 'assignments'] },
];
type Case = { id: string; name: string; url: string; step: number };
const MINE: Case[] = [{ id: 'workhub', name: 'WorkHub', url: 'https://drive.google.com/file/d/1g3-TJAZbhEWjitnOvh9BLHHzvzd1yGF5/view', step: 0 }];
type Problem = { id: string; date: string; name: string; url: string; done: boolean };
const today = () => new Date().toLocaleDateString('en-CA');
const isLeave = (d: string) => new Date(d + 'T00:00').getDay() === 4; // Thursday
const pretty = (d: string) => new Date(d + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
const box = 'rounded-lg border-2 border-[var(--c-pop)] px-3 py-1.5 text-base';
const btn = 'rounded-full bg-[var(--c-wash)] px-3 py-1 text-xs';
const STEPS = ['To do', 'Practising', 'Done'];

export function StudyLinks() {
  const { activeTab } = useApp();
  const [plan, setPlan] = useState<Problem[]>(() => { try { return JSON.parse(localStorage.getItem('raji-dsa-plan') || '[]'); } catch { return []; } });
  const [date, setDate] = useState(today);
  const [names, setNames] = useState('');
  const [editing, setEditing] = useState<Problem | null>(null);
  const [removing, setRemoving] = useState('');
  const keep = (v: Problem[]) => {
    setPlan(v);
    try { localStorage.setItem('raji-dsa-plan', JSON.stringify(v)); } catch {}
  };
  const add = () => {
    if (!date || isLeave(date)) return;
    const fresh = names.split('\n').map((n) => n.trim()).filter(Boolean)
      .map((name, i) => ({ id: `${Date.now()}-${i}`, date, name, url: '', done: false }));
    keep([...plan, ...fresh]);
    setNames('');
  };
  const update = () => {
    if (!editing?.name.trim() || !editing.date || isLeave(editing.date)) return;
    keep(plan.map((p) => (p.id === editing.id ? editing : p)));
    setEditing(null);
  };
  const [showTracker, setShowTracker] = useState(false);
  const sites = SITES.filter((s) => s.tabs.includes(activeTab));
  const [cases, setCases] = useState<Case[]>(() => { try { return JSON.parse(localStorage.getItem('raji-cases') || 'null') || MINE; } catch { return MINE; } });
  const [draft, setDraft] = useState<Case | null>(null);
  const [doomed, setDoomed] = useState('');
  const save = (v: Case[]) => {
    setCases(v);
    try { localStorage.setItem('raji-cases', JSON.stringify(v)); } catch {}
  };
  const commit = () => {
    if (!draft?.name.trim()) return;
    const clean = { ...draft, name: draft.name.trim(), url: draft.url.trim() };
    save(cases.some((c) => c.id === clean.id) ? cases.map((c) => (c.id === clean.id ? clean : c)) : [...cases, clean]);
    setDraft(null);
  };
  if (!sites.length) return null;
  return (
    <section className="links" style={{ maxWidth: '64rem' }}>
      {activeTab === 'dsa' && !showTracker && <style>{'.page-in > .links ~ div { display: none; }'}</style>}
      <div className="mb-3 flex flex-wrap gap-2">
        {sites.map((s) => (
          <a key={s.url} href={s.url} target="_blank" rel="noreferrer" title={s.by} className="rounded-full px-4 py-2 text-sm font-semibold text-white" style={{ background: 'var(--grad)' }}>{s.name}</a>
        ))}
      </div>
      {activeTab === 'dsa' && (
        <details open>
          <summary>My daily DSA plan: {plan.filter((p) => p.done).length} of {plan.length} solved</summary>
          {isLeave(today()) && <p>Today is Thursday, so DSA is on leave.</p>}
          <div className="mt-3 flex flex-col gap-2">
            <input type="date" aria-label="Day" className={box} value={date} onChange={(e) => setDate(e.target.value)} />
            <textarea aria-label="Problems" rows={2} className={box} placeholder="Type the problems given, one per line" value={names} onChange={(e) => setNames(e.target.value)} />
            <button type="button" className={btn} disabled={!date || isLeave(date)} onClick={add}>
              {date && isLeave(date) ? 'Thursday is leave. Pick another day' : 'Add problems'}
            </button>
          </div>
          {[...new Set(plan.map((p) => p.date))].sort().reverse().map((d) => (
            <div key={d} className="mt-3">
              <strong className="text-sm">{pretty(d)}</strong>
              <ul>
                {plan.filter((p) => p.date === d).map((p) =>
                  editing?.id === p.id ? (
                    <li key={p.id} className="flex-wrap">
                      <input aria-label="Problem name" className={box} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                      <input type="date" aria-label="Day" className={box} value={editing.date} onChange={(e) => setEditing({ ...editing, date: e.target.value })} />
                      <input aria-label="Link" className={box} placeholder="Link (optional)" value={editing.url} onChange={(e) => setEditing({ ...editing, url: e.target.value })} />
                      <button type="button" className={btn} onClick={update}>Save</button>
                      <button type="button" className={btn} onClick={() => setEditing(null)}>Cancel</button>
                    </li>
                  ) : (
                    <li key={p.id}>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" checked={p.done} onChange={() => keep(plan.map((x) => (x.id === p.id ? { ...x, done: !x.done } : x)))} />
                        {p.url.startsWith('https://') ? <a href={p.url} target="_blank" rel="noreferrer">{p.name}</a> : p.name}
                      </label>
                      <div className="acts">
                        <button type="button" className={btn} onClick={() => setEditing(p)}>Edit</button>
                        <button type="button" className={btn} onClick={() => { if (removing === p.id) keep(plan.filter((x) => x.id !== p.id)); setRemoving(removing === p.id ? '' : p.id); }}>
                          {removing === p.id ? 'Tap to confirm' : 'Delete'}
                        </button>
                      </div>
                    </li>
                  ),
                )}
              </ul>
            </div>
          ))}
        </details>
      )}
      {activeTab === 'dsa' && (
        <button type="button" className="mt-3 rounded-full bg-white px-4 py-2 text-sm font-semibold" onClick={() => setShowTracker(!showTracker)}>
          {showTracker ? 'Hide study time and stats' : 'Show study time and stats'}
        </button>
      )}
      {activeTab === 'projects' && (
        <details open>
          <summary>My capstone</summary>
          <ul>
            {cases.map((c) => (
              <li key={c.id}>
                {c.url.startsWith('https://') ? <a href={c.url} target="_blank" rel="noreferrer">{c.name}</a> : <span>{c.name}</span>}
                <div className="acts">
                  <button type="button" data-step={c.step} onClick={() => save(cases.map((x) => (x.id === c.id ? { ...x, step: (x.step + 1) % 3 } : x)))}>{STEPS[c.step]}</button>
                  <button type="button" onClick={() => setDraft(c)}>Edit</button>
                  <button type="button" onClick={() => { if (doomed === c.id) save(cases.filter((x) => x.id !== c.id)); setDoomed(doomed === c.id ? '' : c.id); }}>{doomed === c.id ? 'Tap to confirm' : 'Delete'}</button>
                </div>
              </li>
            ))}
          </ul>
          {draft ? (
            <div className="edit">
              <input aria-label="Project name" placeholder="Project name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              <input aria-label="Link" placeholder="Link starting with https://" value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} />
              <button type="button" onClick={commit}>Save</button>
              <button type="button" onClick={() => setDraft(null)}>Cancel</button>
            </div>
          ) : (
            <p><button type="button" onClick={() => setDraft({ id: String(Date.now()), name: '', url: '', step: 0 })}>+ Add project</button></p>
          )}
        </details>
      )}
    </section>
  );
}
