import React from 'react';

export default function PageHeader({
  eyebrow,
  title,
  description,
  actions = null,
  className = '',
}) {
  return (
    <header
      className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-stone ${className}`}
    >
      <div className="space-y-1.5 max-w-2xl">
        {eyebrow && (
          <div className="text-xs font-medium text-ink-muted flex items-center gap-2">
            {eyebrow}
          </div>
        )}
        <h1 className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-ink leading-tight">
          {title}
        </h1>
        {description && (
          <p className="text-sm text-ink-muted leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center flex-wrap gap-2 shrink-0">
          {actions}
        </div>
      )}
    </header>
  );
}
