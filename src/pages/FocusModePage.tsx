import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FocusCategory } from '../types/app';
import { formatMinutesToHours, getLocalDateStr } from '../utils/dateUtils';

type TimerPreset = 'focus25' | 'break5' | 'deep50' | 'break10' | 'custom';

const PRESETS: { id: TimerPreset; label: string; mins: number; isBreak: boolean }[] = [
  { id: 'focus25', label: '25m Focus', mins: 25, isBreak: false },
  { id: 'break5', label: '5m Break', mins: 5, isBreak: true },
  { id: 'deep50', label: '50m Deep Work', mins: 50, isBreak: false },
  { id: 'break10', label: '10m Break', mins: 10, isBreak: true },
  { id: 'custom', label: 'Custom', mins: 30, isBreak: false },
];

const FOCUS_CATEGORIES: FocusCategory[] = ['DSA', 'Java', 'MERN', 'Assignments'];

function playSoftChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.14 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.7);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.75);
    });
  } catch {
    // Ignore audio context restrictions
  }
}

export function FocusModePage() {
  const { state, recordFocusSession, showToast } = useApp();

  const [preset, setPreset] = useState<TimerPreset>('focus25');
  const [customMinutes, setCustomMinutes] = useState('40');
  const [category, setCategory] = useState<FocusCategory>('DSA');
  const [sessionLabel, setSessionLabel] = useState('');
  const [autoLogStudy, setAutoLogStudy] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [skyFailed, setSkyFailed] = useState(false);

  const completedRef = useRef(false);

  const currentPresetMeta = PRESETS.find((p) => p.id === preset)!;

  const selectPreset = (nextPreset: TimerPreset) => {
    setRunning(false);
    completedRef.current = false;
    setPreset(nextPreset);
    const mins =
      nextPreset === 'custom'
        ? Math.max(1, Math.min(180, Number(customMinutes) || 30))
        : PRESETS.find((p) => p.id === nextPreset)!.mins;
    setSecondsLeft(mins * 60);
    setTotalSeconds(mins * 60);
  };

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (!completedRef.current) {
            completedRef.current = true;
            if (soundEnabled) playSoftChime();
            const mins = Math.max(1, Math.round(totalSeconds / 60));
            if (!currentPresetMeta.isBreak) {
              recordFocusSession(
                mins,
                category,
                sessionLabel.trim() || `${category} Focus Block`,
                autoLogStudy
              );
            } else {
              showToast('Break finished! Ready when you are.');
            }
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [
    running,
    soundEnabled,
    totalSeconds,
    currentPresetMeta.isBreak,
    category,
    sessionLabel,
    autoLogStudy,
    recordFocusSession,
    showToast,
  ]);

  const handleReset = () => {
    setRunning(false);
    completedRef.current = false;
    const mins =
      preset === 'custom'
        ? Math.max(1, Math.min(180, Number(customMinutes) || 30))
        : currentPresetMeta.mins;
    setSecondsLeft(mins * 60);
    setTotalSeconds(mins * 60);
  };

  const handleCompleteEarly = () => {
    const elapsedMins = Math.max(1, Math.round((totalSeconds - secondsLeft) / 60));
    if (currentPresetMeta.isBreak) {
      handleReset();
      return;
    }
    setRunning(false);
    recordFocusSession(
      elapsedMins,
      category,
      sessionLabel.trim() || `${category} Focus Block`,
      autoLogStudy
    );
    handleReset();
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const progressPct =
    totalSeconds > 0 ? Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100) : 0;

  const today = getLocalDateStr();
  const todaySessions = state.focusSessions.filter((s) => s.date === today);
  const todayFocusMins = todaySessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const allTimeMins = state.focusSessions.reduce((sum, s) => sum + s.durationMinutes, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--c-ink)]">
            Focus Mode Sanctuary
          </h1>
          <p className="text-sm text-[var(--c-mid)] mt-0.5">
            Calm Pomodoro deep work for DSA, Java, MERN, and college assignments.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSoundEnabled((v) => !v)}
          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[var(--c-line)] text-xs font-medium text-[var(--c-ink)] inline-flex items-center gap-2 self-start"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 text-[var(--c-mid)]" /> : <VolumeX className="w-4 h-4 text-[var(--c-muted)]" />}
          {soundEnabled ? 'Chime On' : 'Muted'}
        </button>
      </div>

      {/* Main Sanctuary Card */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--c-line)] bg-gradient-to-br from-[var(--c-tint)] via-[var(--c-line)] to-[var(--c-wash2)] shadow-[0_12px_36px_rgba(84,122,157,0.1)]">
        {!skyFailed && (
          <img
            src="/src/assets/images/focus_sanctuary_sky_1797309399441.jpg"
            alt="Calm pastel blue moonlight sky"
            referrerPolicy="no-referrer"
            onError={() => setSkyFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
        )}
        <div className="relative z-10 bg-[var(--c-bg)]/60 backdrop-blur-[2px] p-6 sm:p-10 flex flex-col items-center text-center space-y-6">
          {/* Preset selector */}
          <div className="flex flex-wrap justify-center gap-1.5 p-1.5 rounded-2xl bg-white/85 border border-[var(--c-line)]">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPreset(p.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  preset === p.id
                    ? 'bg-[var(--c-mid)] text-white'
                    : 'text-[var(--c-mid)] hover:bg-[var(--c-wash)]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {preset === 'custom' && (
            <div className="flex items-center gap-2 bg-white/90 border border-[var(--c-line)] rounded-xl px-3.5 py-2">
              <label className="text-xs font-medium text-[var(--c-mid)]">Custom Minutes:</label>
              <input
                type="number"
                min={1}
                max={180}
                value={customMinutes}
                onChange={(e) => {
                  setCustomMinutes(e.target.value);
                  const val = Math.max(1, Math.min(180, Number(e.target.value) || 30));
                  if (!running) {
                    setSecondsLeft(val * 60);
                    setTotalSeconds(val * 60);
                  }
                }}
                className="w-16 rounded-lg border border-[var(--c-line)] px-2 py-1 text-sm font-mono tabular-nums text-[var(--c-ink)]"
              />
            </div>
          )}

          {/* Category selector */}
          {!currentPresetMeta.isBreak && (
            <div className="flex flex-wrap justify-center gap-2">
              {FOCUS_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                    category === cat
                      ? 'bg-white border-[var(--c-mid)] text-[var(--c-ink)] shadow-xs'
                      : 'bg-white/60 border-[var(--c-line)] text-[var(--c-mid)] hover:bg-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* Timer Ring & Digits */}
          <div className="relative w-56 h-56 flex items-center justify-center">
            <svg viewBox="0 0 220 220" className="w-full h-full -rotate-90" aria-hidden="true">
              <circle
                cx="110"
                cy="110"
                r="98"
                fill="rgba(255,255,255,0.75)"
                stroke="var(--c-tint)"
                strokeWidth="10"
              />
              <circle
                cx="110"
                cy="110"
                r="98"
                fill="none"
                stroke="var(--c-mid)"
                strokeWidth="10"
                strokeDasharray={2 * Math.PI * 98}
                strokeDashoffset={2 * Math.PI * 98 * (1 - progressPct / 100)}
                strokeLinecap="round"
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xs font-medium text-[var(--c-mid)]">
                {currentPresetMeta.isBreak ? 'Gentle Break' : `${category} Focus`}
              </span>
              <span className="text-5xl font-semibold text-[var(--c-ink)] font-mono tabular-nums tracking-tight mt-1">
                {mm}:{ss}
              </span>
            </div>
          </div>

          {/* Optional Session Label */}
          {!currentPresetMeta.isBreak && (
            <div className="w-full max-w-md space-y-2">
              <input
                type="text"
                value={sessionLabel}
                onChange={(e) => setSessionLabel(e.target.value)}
                placeholder="What are you focusing on? (e.g., Binary Trees or Spring Boot)"
                className="w-full rounded-xl border border-[var(--c-line)] bg-white/90 px-4 py-2.5 text-sm text-[var(--c-ink)] text-center focus:outline-none focus:ring-2 focus:ring-[var(--c-pop)]"
              />
              <label className="inline-flex items-center gap-2 text-xs text-[var(--c-ink)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoLogStudy}
                  onChange={(e) => setAutoLogStudy(e.target.checked)}
                  className="accent-[var(--c-mid)]"
                />
                <span>Also add completed DSA/Java/MERN focus minutes to study logs</span>
              </label>
            </div>
          )}

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                completedRef.current = false;
                setRunning((r) => !r);
              }}
              className="min-h-[46px] px-7 py-2.5 rounded-2xl bg-[var(--c-mid)] hover:bg-[var(--c-strong)] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition-colors"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? 'Pause' : 'Start Session'}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-white/90 border border-[var(--c-line)] hover:bg-white text-sm font-medium text-[var(--c-ink)] inline-flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4 text-[var(--c-mid)]" />
              Reset
            </button>

            {secondsLeft < totalSeconds && !currentPresetMeta.isBreak && (
              <button
                type="button"
                onClick={handleCompleteEarly}
                className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-[var(--c-tint)] hover:bg-[var(--c-pop)] text-sm font-medium text-[var(--c-ink)] inline-flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                Log Completed Time
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Focus Stats & History */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-[var(--c-line)] p-5">
          <p className="text-xs text-[var(--c-muted)]">Sessions Today</p>
          <p className="text-2xl font-semibold text-[var(--c-ink)] font-mono tabular-nums mt-1">
            {todaySessions.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[var(--c-line)] p-5">
          <p className="text-xs text-[var(--c-muted)]">Focus Time Today</p>
          <p className="text-2xl font-semibold text-[var(--c-ink)] font-mono tabular-nums mt-1">
            {formatMinutesToHours(todayFocusMins)}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[var(--c-line)] p-5">
          <p className="text-xs text-[var(--c-muted)]">Total Focus Logged</p>
          <p className="text-2xl font-semibold text-[var(--c-ink)] font-mono tabular-nums mt-1">
            {formatMinutesToHours(allTimeMins)} ({state.focusSessions.length} sessions)
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-[var(--c-line)] p-6 space-y-3">
        <h2 className="font-display text-lg font-semibold text-[var(--c-ink)]">
          Recent Focus Sessions
        </h2>
        {state.focusSessions.length === 0 ? (
          <p className="text-xs text-[var(--c-muted)]">
            Complete a focus block above to build your deep-work streak.
          </p>
        ) : (
          <div className="divide-y divide-[var(--c-line)]">
            {state.focusSessions.slice(0, 8).map((s) => (
              <div key={s.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-medium text-[var(--c-ink)]">{s.label}</p>
                  <p className="text-xs text-[var(--c-muted)]">
                    {s.category} · {s.date}
                  </p>
                </div>
                <span className="font-mono tabular-nums text-xs font-semibold text-[var(--c-mid)]">
                  {s.durationMinutes}m
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
