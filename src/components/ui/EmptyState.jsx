import React from 'react';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action = null,
  className = '',
}) {
  return (
    <div
      className={`rounded-2xl border border-dashed border-stone-strong bg-surface-subtle/80 px-6 py-12 text-center ${className}`}
    >
      {Icon && (
        <div className="w-11 h-11 rounded-2xl bg-surface border border-stone mx-auto mb-3.5 flex items-center justify-center text-ink-muted shadow-soft">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <h3 className="font-display text-lg font-medium text-ink">{title}</h3>
      {description && (
        <p className="text-sm text-ink-muted max-w-md mx-auto mt-1.5 leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
