import React from 'react';

export function ButterflyIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 11.5C10.5 7 6.5 4.5 3.8 6C1.5 7.3 2.5 11.5 6.2 12.6C3.8 14 3.5 17.5 6 18.8C8.3 20 11 17.5 12 14.5C13 17.5 15.7 20 18 18.8C20.5 17.5 20.2 14 17.8 12.6C21.5 11.5 22.5 7.3 20.2 6C17.5 4.5 13.5 7 12 11.5Z"
        fill="var(--c-pop)"
        stroke="var(--c-mid)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M12 7.5V17.5"
        stroke="var(--c-mid)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M12 7.5C11.2 5.8 10 5 9 4.8M12 7.5C12.8 5.8 14 5 15 4.8"
        stroke="var(--c-mid)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CloudIllustration({ className = 'w-16 h-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" fill="none" className={className} aria-hidden="true">
      <path
        d="M16 34H49C54.5228 34 59 29.5228 59 24C59 18.8758 55.1449 14.6512 50.1753 14.0695C48.3627 8.23453 42.9278 4 36.5 4C29.0297 4 22.9056 9.73664 22.2564 17.0434C21.3788 16.6926 20.4216 16.5 19.42 16.5C14.77 16.5 11 20.27 11 24.92C11 25.2913 11.0241 25.657 11.0708 26.0155C7.6519 26.526 5 29.4765 5 33.04C5 33.5702 5.42981 34 5.96 34H16Z"
        fill="var(--c-tint)"
        stroke="var(--c-pop)"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function CrescentStarMotif({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path
        d="M20.5 7.5C15.5 8.1 11.6 12.4 11.6 17.6C11.6 23.2 16.1 27.7 21.7 27.7C24.3 27.7 26.7 26.7 28.5 25.1C24.4 25.7 20.3 22.8 19.6 18.4C19 14.3 21.4 10.4 25.1 9.1C23.7 8 22.1 7.4 20.5 7.5Z"
        fill="var(--c-wash2)"
        stroke="var(--c-mid)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M9 10L9.7 11.8L11.5 12.5L9.7 13.2L9 15L8.3 13.2L6.5 12.5L8.3 11.8L9 10Z"
        fill="var(--c-pop)"
      />
      <path
        d="M27.5 13L28 14.3L29.3 14.8L28 15.3L27.5 16.6L27 15.3L25.7 14.8L27 14.3L27.5 13Z"
        fill="var(--c-pop2)"
      />
    </svg>
  );
}

export function FlowerBlossomMotif({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="7" r="3" fill="var(--c-wash2)" stroke="var(--c-mid)" strokeWidth="1.2" />
      <circle cx="16.8" cy="10.5" r="3" fill="var(--c-tint)" stroke="var(--c-mid)" strokeWidth="1.2" />
      <circle cx="15" cy="16" r="3" fill="var(--c-wash2)" stroke="var(--c-mid)" strokeWidth="1.2" />
      <circle cx="9" cy="16" r="3" fill="var(--c-tint)" stroke="var(--c-mid)" strokeWidth="1.2" />
      <circle cx="7.2" cy="10.5" r="3" fill="var(--c-wash2)" stroke="var(--c-mid)" strokeWidth="1.2" />
      <circle cx="12" cy="12" r="2.3" fill="var(--c-pop)" stroke="var(--c-mid)" strokeWidth="1.2" />
    </svg>
  );
}

export function ProgressBar({
  value,
  max = 100,
  color = 'sky',
  height = 'h-2.5',
}: {
  value: number;
  max?: number;
  color?: 'sky' | 'periwinkle' | 'lavender' | 'mint';
  height?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  const fillMap = {
    sky: 'bg-gradient-to-r from-[var(--c-pop)] to-[var(--c-mid)]',
    periwinkle: 'bg-gradient-to-r from-[var(--c-pop2)] to-[var(--c-mid)]',
    lavender: 'bg-gradient-to-r from-[var(--c-wash2)] to-[var(--c-line)]',
    mint: 'bg-gradient-to-r from-[var(--c-pop)] to-[var(--c-line)]',
  };
  return (
    <div className={`w-full ${height} bg-[var(--c-line)] rounded-full overflow-hidden`}>
      <div
        className={`h-full rounded-full transition-all duration-300 ${fillMap[color]}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function ProgressRing({
  percentage,
  size = 76,
  strokeWidth = 7,
  label,
  sublabel,
}: {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label: string;
  sublabel?: string;
}) {
  const clamped = Math.min(100, Math.max(0, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--c-tint)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--c-mid)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-sm font-semibold text-[var(--c-ink)] font-mono tabular-nums leading-none">
          {label}
        </span>
        {sublabel && (
          <span className="text-[10px] text-[var(--c-muted)] mt-0.5 leading-none">{sublabel}</span>
        )}
      </div>
    </div>
  );
}
