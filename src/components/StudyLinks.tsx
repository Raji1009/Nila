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
// [topic, problems] in sheet order, one entry per day
const DAYS: [string, number][] = 'Array:5 Array:6 Array:5 Array:5 Array:4 Strings:6 Strings:6 Binary-search:7 Recursion:5 Recursion:5 Linked-list:6 Linked-list:6 Stacks-and-queues:6 Stacks-and-queues:5 Stacks-and-queues:5 Binary-trees:6 Binary-trees:6 Binary-trees:6 Binary-trees:6 BST:5 BST:5 BST:5 Heaps:6 Tries:5 Graphs:6 Graphs:6 Graphs:7 Graphs:7 DP:5 DP:6 DP:5 DP:5 Greedy:6 Miscellaneous:5'
  .split(' ').map((d) => [d.split(':')[0].replace(/-/g, ' '), Number(d.split(':')[1])]);
const STEPS = ['To do', 'Practising', 'Done'];

export function StudyLinks() {
  const { activeTab } = useApp();
  const [days, setDays] = useState<number[]>(() => { try { return JSON.parse(localStorage.getItem('raji-dsa-days') || '[]'); } catch { return []; } });
  const toggle = (i: number) => {
    const v = days.includes(i) ? days.filter((d) => d !== i) : [...days, i];
    setDays(v);
    try { localStorage.setItem('raji-dsa-days', JSON.stringify(v)); } catch {}
  };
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
    <section className="links">
      <div className="link-grid">
        {sites.map((s) => (
          <a key={s.url} href={s.url} target="_blank" rel="noreferrer"><strong>{s.name}</strong><span>{s.by}</span></a>
        ))}
      </div>
      {activeTab === 'dsa' && (
        <details open>
          <summary>34-day plan: {days.reduce((n, i) => n + DAYS[i][1], 0)} of 190 problems</summary>
          <progress max={190} value={days.reduce((n, i) => n + DAYS[i][1], 0)} />
          <div className="days">
            {DAYS.map(([topic, count], i) => (
              <button type="button" key={i} aria-pressed={days.includes(i)} onClick={() => toggle(i)}>
                <strong>Day {i + 1}</strong><span>{topic}, {count}</span>
              </button>
            ))}
          </div>
        </details>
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
