import React from 'react';

const TONE_CLASSES = {
  neutral: 'bg-surface-muted text-ink-muted border-stone',
  cobalt: 'bg-cobalt-soft text-cobalt-deep border-cobalt/20',
  coral: 'bg-coral-soft text-coral-deep border-coral/25',
  lime: 'bg-lime-soft text-lime-ink border-lime/50',
  botanical: 'bg-botanical-soft text-botanical border-botanical/20',
  white: 'bg-surface text-ink border-stone',
};

export default function Badge({
  children,
  tone = 'neutral',
  dot = false,
  className = '',
}) {
  const toneClass = TONE_CLASSES[tone] || TONE_CLASSES.neutral;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${toneClass} ${className}`}
    >
      {dot && (
        <span
          className="w-1.5 h-1.5 rounded-full bg-current opacity-80"
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
