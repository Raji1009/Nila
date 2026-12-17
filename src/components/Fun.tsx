import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

const HUES: Record<string, number> = { home: 285, tasks: 350, dsa: 255, dev: 45, assignments: 320, projects: 185, health: 150, focus: 270, analytics: 225, settings: 300 };
const THEMES: [string, string, number | null][] = [['rainbow', 'Rainbow rooms', null], ['blue', 'Blue era', 250], ['berry', 'Berry', 350], ['mango', 'Mango', 50], ['lagoon', 'Lagoon', 190], ['grape', 'Grape', 300]];
const DEFAULTS = { theme: 'rainbow', motion: 'full', floaters: '🦋', confetti: 'on', corners: 'round' };
const load = () => { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem('raji-style') || '{}') }; } catch { return DEFAULTS; } };

export function Fun() {
  const { state, activeTab } = useApp();
  const [o, setO] = useState(load);
  const [open, setOpen] = useState(false);
  const [burst, setBurst] = useState(0);
  const done = state.tasks.filter((t) => t.completed).length
    + state.dsaProblems.filter((p) => p.status === 'Solved').length
    + state.assignments.filter((a) => a.status === 'Completed' || a.status === 'Submitted').length
    + state.focusSessions.length;
  const prev = useRef(done);

  useEffect(() => {
    if (done > prev.current && o.confetti === 'on' && o.motion === 'full') setBurst((b) => b + 1);
    prev.current = done;
  }, [done]);

  useEffect(() => {
    const el = document.documentElement;
    const h = THEMES.find((t) => t[0] === o.theme)?.[2] ?? HUES[activeTab];
    el.style.setProperty('--h', String(h));
    el.dataset.motion = o.motion;
    el.dataset.corners = o.corners;
    try { localStorage.setItem('raji-style', JSON.stringify(o)); } catch {}
  }, [o, activeTab]);

  const row = (label: string, key: keyof typeof DEFAULTS, items: string[][]) => (
    <fieldset>
      <legend>{label}</legend>
      {items.map(([v, name]) => (
        <button type="button" key={v} aria-pressed={o[key] === v} onClick={() => setO({ ...o, [key]: v })}>{name}</button>
      ))}
    </fieldset>
  );

  return (
    <>
      <div className="sky" aria-hidden="true">
        <i /><i /><i />
        {o.floaters !== 'none' && Array.from({ length: 9 }, (_, i) => (
          <span key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-i * 3.1}s`, animationDuration: `${18 + (i % 4) * 5}s` }}>{o.floaters}</span>
        ))}
      </div>
      {burst > 0 && (
        <div className="confetti" key={burst} aria-hidden="true">
          {Array.from({ length: 70 }, (_, i) => (
            <b key={i} style={{ left: `${(i * 53) % 100}%`, background: `oklch(.72 .2 ${(i * 47) % 360})`, animationDelay: `${(i % 10) * 0.06}s` }} />
          ))}
        </div>
      )}
      <button type="button" className="style-btn" aria-expanded={open} aria-label="Change look" onClick={() => setOpen(!open)}>🎨</button>
      {open && (
        <div className="style-panel" role="dialog" aria-label="Change look">
          {row('Colour', 'theme', THEMES.map((t) => [t[0], t[1]]))}
          {row('Animation', 'motion', [['full', 'Full'], ['calm', 'Calm'], ['off', 'Off']])}
          {row('Floating things', 'floaters', [['🦋', 'Butterflies'], ['✨', 'Sparkles'], ['🌸', 'Blossoms'], ['none', 'None']])}
          {row('Confetti on wins', 'confetti', [['on', 'On'], ['off', 'Off']])}
          {row('Corners', 'corners', [['round', 'Round'], ['sharp', 'Crisp']])}
        </div>
      )}
    </>
  );
}
