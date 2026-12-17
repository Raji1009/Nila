import React, { useEffect, useState } from 'react';
import { Droplets, Heart, Moon, Sparkles, Utensils } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CrescentStarMotif, ProgressBar, ProgressRing } from '../components/BlueMotifs';
import { MoodOption } from '../types/app';
import { getBedtimeCountdown } from '../utils/dateUtils';

const MOODS: { value: MoodOption; emoji: string; hint: string }[] = [
  { value: 'Calm', emoji: '☁️', hint: 'Peaceful & steady' },
  { value: 'Happy', emoji: '🦋', hint: 'Light & joyful' },
  { value: 'Grateful', emoji: '🌸', hint: 'Thankful heart' },
  { value: 'Motivated', emoji: '✨', hint: 'Focused energy' },
  { value: 'Tired', emoji: '🌧️', hint: 'Needs gentle rest' },
  { value: 'Overwhelmed', emoji: '🌊', hint: 'Breathe & slow down' },
];

export function HealthSelfCarePage() {
  const {
    state,
    getTodayHealth,
    updateTodayHealth,
    setDefaultWaterGoal,
    updateSleepSettings,
    showToast,
  } = useApp();

  const health = getTodayHealth();
  const [waterGoalInput, setWaterGoalInput] = useState(String(health.waterGoalMl));
  const [bedtime, setBedtime] = useState(state.sleepSettings.preferredBedtime);
  const [wakeTime, setWakeTime] = useState(state.sleepSettings.preferredWakeTime);
  const [windDownMins, setWindDownMins] = useState(String(state.sleepSettings.windDownMinutes));
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  void tick;
  const countdown = getBedtimeCountdown(
    state.sleepSettings.preferredBedtime,
    state.sleepSettings.windDownMinutes
  );

  const waterPct = Math.min(100, Math.round((health.waterMl / health.waterGoalMl) * 100));

  const adjustWater = (delta: number) => {
    updateTodayHealth((prev) => ({
      ...prev,
      waterMl: Math.max(0, prev.waterMl + delta),
    }));
  };

  const handleSaveWaterGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(waterGoalInput);
    if (!Number.isFinite(num) || num < 500) return;
    setDefaultWaterGoal(num);
    showToast(`Daily water goal set to ${num} ml`);
  };

  const handleSaveSleep = (e: React.FormEvent) => {
    e.preventDefault();
    updateSleepSettings({
      preferredBedtime: bedtime,
      preferredWakeTime: wakeTime,
      windDownMinutes: Math.max(15, Number(windDownMins) || 45),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--c-ink)]">
          Health & Self-Care Assistant
        </h1>
        <p className="text-sm text-[var(--c-mid)] mt-0.5">
          Hydration, balanced meals, mindful movement, skincare, gratitude, and restful sleep.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Water Tracker */}
        <section className="lg:col-span-6 rounded-2xl bg-white border border-[var(--c-line)] p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[var(--c-mid)]">
                <Droplets className="w-4 h-4" />
                <span className="text-xs font-medium">Daily Hydration</span>
              </div>
              <h2 className="font-display text-xl font-semibold text-[var(--c-ink)] font-mono tabular-nums">
                {health.waterMl} / {health.waterGoalMl} ml
              </h2>
              <p className="text-xs text-[var(--c-muted)]">
                {waterPct >= 100
                  ? 'You reached your hydration goal today! ✨'
                  : `${health.waterGoalMl - health.waterMl} ml remaining — take a calm sip every 1.5 hours.`}
              </p>
            </div>
            <ProgressRing percentage={waterPct} label={`${waterPct}%`} sublabel="water" />
          </div>

          <ProgressBar value={waterPct} color="mint" height="h-3" />

          <div className="flex flex-wrap gap-2">
            {[200, 250, 500].map((ml) => (
              <button
                key={ml}
                type="button"
                onClick={() => adjustWater(ml)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[var(--c-tint)] hover:bg-[var(--c-pop)] text-xs font-semibold text-[var(--c-ink)] font-mono tabular-nums transition-colors"
              >
                +{ml} ml
              </button>
            ))}
            <button
              type="button"
              onClick={() => adjustWater(-200)}
              className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[var(--c-line)] bg-[var(--c-bg)] hover:bg-[var(--c-wash)] text-xs font-medium text-[var(--c-mid)] font-mono tabular-nums"
            >
              -200 ml
            </button>
          </div>

          <form onSubmit={handleSaveWaterGoal} className="pt-3 border-t border-[var(--c-line)] flex flex-wrap items-center gap-2">
            <label className="text-xs font-medium text-[var(--c-mid)]">Daily Water Goal (ml):</label>
            <input
              type="number"
              min={500}
              max={6000}
              step={100}
              value={waterGoalInput}
              onChange={(e) => setWaterGoalInput(e.target.value)}
              className="w-24 rounded-xl border border-[var(--c-line)] px-3 py-1.5 text-sm font-mono tabular-nums text-[var(--c-ink)]"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-xl bg-[var(--c-wash)] hover:bg-[var(--c-tint)] text-xs font-semibold text-[var(--c-ink)]"
            >
              Update Goal
            </button>
          </form>
        </section>

        {/* Sleep Planner & Countdown */}
        <section className="lg:col-span-6 rounded-2xl bg-gradient-to-br from-[var(--c-wash)] to-[var(--c-wash2)] border border-[var(--c-line)] p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <CrescentStarMotif className="w-8 h-8" />
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--c-ink)]">
                  Sleep Sanctuary & Bedtime
                </h2>
                <p className="text-xs text-[var(--c-mid)]">
                  Wind-down starts {state.sleepSettings.windDownMinutes} mins before bed
                </p>
              </div>
            </div>
            <Moon className="w-5 h-5 text-[var(--c-mid)]" />
          </div>

          <div className="rounded-xl bg-white/85 border border-[var(--c-tint)] p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[var(--c-muted)]">
                {countdown.isPastBedtime
                  ? 'Bedtime Status'
                  : countdown.isWindDownWindow
                    ? 'Wind-down reminder active'
                    : 'Bedtime countdown'}
              </p>
              <p className="text-2xl font-semibold text-[var(--c-ink)] font-mono tabular-nums mt-0.5">
                {countdown.formatted}
              </p>
            </div>
            <div className="text-right text-xs text-[var(--c-mid)]">
              <p>Bedtime: <strong className="font-mono tabular-nums">{state.sleepSettings.preferredBedtime}</strong></p>
              <p className="mt-0.5">Wake: <strong className="font-mono tabular-nums">{state.sleepSettings.preferredWakeTime}</strong></p>
            </div>
          </div>

          <form onSubmit={handleSaveSleep} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Bedtime</label>
              <input
                type="time"
                value={bedtime}
                onChange={(e) => setBedtime(e.target.value)}
                className="w-full rounded-xl border border-[var(--c-line)] bg-white px-3 py-2 text-sm text-[var(--c-ink)]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Wake-up Time</label>
              <input
                type="time"
                value={wakeTime}
                onChange={(e) => setWakeTime(e.target.value)}
                className="w-full rounded-xl border border-[var(--c-line)] bg-white px-3 py-2 text-sm text-[var(--c-ink)]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--c-mid)] mb-1">Wind-down (mins)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={15}
                  max={120}
                  value={windDownMins}
                  onChange={(e) => setWindDownMins(e.target.value)}
                  className="w-20 rounded-xl border border-[var(--c-line)] bg-white px-2.5 py-2 text-sm font-mono tabular-nums text-[var(--c-ink)]"
                />
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[var(--c-mid)] text-white text-xs font-semibold hover:bg-[var(--c-strong)] px-3 py-2"
                >
                  Save
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* Meals & Physical Activity */}
        <section className="lg:col-span-6 rounded-2xl bg-white border border-[var(--c-line)] p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Utensils className="w-4 h-4 text-[var(--c-mid)]" />
            <h2 className="font-display text-lg font-semibold text-[var(--c-ink)]">
              Meals & Movement
            </h2>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--c-mid)]">Meals Check-in</p>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { key: 'breakfast', label: 'Breakfast' },
                  { key: 'lunch', label: 'Lunch' },
                  { key: 'dinner', label: 'Dinner' },
                ] as const
              ).map((meal) => {
                const checked = health.meals[meal.key];
                return (
                  <button
                    key={meal.key}
                    type="button"
                    onClick={() =>
                      updateTodayHealth((prev) => ({
                        ...prev,
                        meals: { ...prev.meals, [meal.key]: !prev.meals[meal.key] },
                      }))
                    }
                    className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                      checked
                        ? 'bg-[var(--c-tint)] border-[var(--c-pop)] text-[var(--c-ink)]'
                        : 'bg-[var(--c-bg)] border-[var(--c-line)] text-[var(--c-mid)]'
                    }`}
                  >
                    {checked ? `✓ ${meal.label}` : meal.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-[var(--c-line)]">
            <p className="text-xs font-medium text-[var(--c-mid)]">Physical Activity Today</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[var(--c-muted)] mb-1">Yoga (mins)</label>
                <input
                  type="number"
                  min={0}
                  value={health.activities.yogaMins}
                  onChange={(e) =>
                    updateTodayHealth((prev) => ({
                      ...prev,
                      activities: { ...prev.activities, yogaMins: Math.max(0, Number(e.target.value) || 0) },
                    }))
                  }
                  className="w-full rounded-xl border border-[var(--c-line)] px-3 py-2 text-sm font-mono tabular-nums text-[var(--c-ink)]"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--c-muted)] mb-1">Walking (mins)</label>
                <input
                  type="number"
                  min={0}
                  value={health.activities.walkingMins}
                  onChange={(e) =>
                    updateTodayHealth((prev) => ({
                      ...prev,
                      activities: { ...prev.activities, walkingMins: Math.max(0, Number(e.target.value) || 0) },
                    }))
                  }
                  className="w-full rounded-xl border border-[var(--c-line)] px-3 py-2 text-sm font-mono tabular-nums text-[var(--c-ink)]"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--c-muted)] mb-1">Stretching (mins)</label>
                <input
                  type="number"
                  min={0}
                  value={health.activities.stretchingMins}
                  onChange={(e) =>
                    updateTodayHealth((prev) => ({
                      ...prev,
                      activities: { ...prev.activities, stretchingMins: Math.max(0, Number(e.target.value) || 0) },
                    }))
                  }
                  className="w-full rounded-xl border border-[var(--c-line)] px-3 py-2 text-sm font-mono tabular-nums text-[var(--c-ink)]"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--c-muted)] mb-1">Exercise Breaks</label>
                <div className="flex items-center gap-2">
                  <span className="flex-1 rounded-xl border border-[var(--c-line)] bg-[var(--c-bg)] px-3 py-2 text-sm font-mono tabular-nums text-[var(--c-ink)]">
                    {health.activities.exerciseBreaks}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateTodayHealth((prev) => ({
                        ...prev,
                        activities: {
                          ...prev.activities,
                          exerciseBreaks: prev.activities.exerciseBreaks + 1,
                        },
                      }))
                    }
                    className="min-h-[38px] px-3 rounded-xl bg-[var(--c-tint)] hover:bg-[var(--c-pop)] text-xs font-semibold text-[var(--c-ink)]"
                  >
                    +1
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Personal Care, Mood & Gratitude */}
        <section className="lg:col-span-6 rounded-2xl bg-white border border-[var(--c-line)] p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-[var(--c-mid)]" />
            <h2 className="font-display text-lg font-semibold text-[var(--c-ink)]">
              Personal Care, Mood & Gratitude
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { key: 'skincareAm', label: 'AM Skincare' },
                { key: 'skincarePm', label: 'PM Skincare' },
                { key: 'relaxation', label: 'Relaxation' },
              ] as const
            ).map((item) => {
              const checked = health.personalCare[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() =>
                    updateTodayHealth((prev) => ({
                      ...prev,
                      personalCare: {
                        ...prev.personalCare,
                        [item.key]: !prev.personalCare[item.key],
                      },
                    }))
                  }
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                    checked
                      ? 'bg-[var(--c-wash2)] border-[var(--c-pop2)] text-[var(--c-ink)]'
                      : 'bg-[var(--c-bg)] border-[var(--c-line)] text-[var(--c-mid)]'
                  }`}
                >
                  {checked ? `✓ ${item.label}` : item.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-2 pt-1">
            <p className="text-xs font-medium text-[var(--c-mid)]">How are you feeling today?</p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {MOODS.map((m) => {
                const selected = health.mood === m.value;
                return (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() =>
                      updateTodayHealth((prev) => ({ ...prev, mood: m.value }))
                    }
                    className={`rounded-xl border p-2.5 flex flex-col items-center gap-1 transition-colors ${
                      selected
                        ? 'bg-[var(--c-tint)] border-[var(--c-mid)] text-[var(--c-ink)]'
                        : 'bg-[var(--c-bg)] border-[var(--c-line)] text-[var(--c-mid)] hover:bg-[var(--c-wash)]'
                    }`}
                  >
                    <span className="text-xl" role="img" aria-label={m.value}>
                      {m.emoji}
                    </span>
                    <span className="text-[11px] font-medium">{m.value}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--c-mid)]">
              <Sparkles className="w-3.5 h-3.5" />
              Gratitude Journal & Reflection
            </label>
            <textarea
              rows={3}
              value={health.personalCare.gratitude}
              onChange={(e) =>
                updateTodayHealth((prev) => ({
                  ...prev,
                  personalCare: { ...prev.personalCare, gratitude: e.target.value },
                }))
              }
              placeholder="Write 1–3 little things you are grateful for today..."
              className="w-full rounded-xl border border-[var(--c-line)] bg-[var(--c-bg)] px-3.5 py-2.5 text-sm text-[var(--c-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--c-pop)]"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
