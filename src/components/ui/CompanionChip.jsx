import React from 'react';
import { ChevronRight } from 'lucide-react';

export default function CompanionChip({
  persona,
  onClick,
  compact = false,
  isActiveView = false,
}) {
  const isFemale = persona?.gender === 'female';
  const name = persona?.name || 'KUBERA';
  const archetype = persona?.archetype || 'Voice Companion';

  if (compact) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`hc-press inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full border text-xs font-medium transition-colors ${
          isActiveView
            ? isFemale
              ? 'bg-botanical-soft border-botanical/30 text-botanical'
              : 'bg-cobalt-soft border-cobalt/30 text-cobalt-deep'
            : 'bg-surface border-stone text-ink hover:border-stone-strong'
        }`}
        title="Switch voice companion"
      >
        <span
          className={`w-2 h-2 rounded-full ${
            isFemale ? 'bg-botanical' : 'bg-cobalt'
          }`}
          aria-hidden="true"
        />
        <span className="font-semibold">{name}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`hc-press w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 group ${
        isActiveView
          ? isFemale
            ? 'bg-botanical-soft/80 border-botanical/30'
            : 'bg-cobalt-soft/80 border-cobalt/30'
          : 'bg-surface border-stone hover:border-stone-strong shadow-soft'
      }`}
      title="Open Companion Roster"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center font-display font-semibold text-sm shrink-0 ${
            isFemale
              ? 'bg-botanical text-white'
              : 'bg-cobalt text-white'
          }`}
        >
          {name.charAt(0)}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-semibold text-ink truncate">
              {name}
            </span>
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                isFemale ? 'bg-botanical' : 'bg-lime'
              }`}
              aria-hidden="true"
            />
          </div>
          <p className="text-xs text-ink-muted truncate">{archetype}</p>
        </div>
      </div>

      <ChevronRight className="w-4 h-4 text-ink-subtle group-hover:text-ink shrink-0 transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}
