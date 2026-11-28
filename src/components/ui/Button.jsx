import React from 'react';

const VARIANTS = {
  primary:
    'bg-cobalt text-white border border-cobalt hover:bg-cobalt-deep shadow-sm',
  coral:
    'bg-coral text-white border border-coral hover:bg-coral-deep shadow-sm',
  botanical:
    'bg-botanical text-white border border-botanical hover:opacity-95 shadow-sm',
  secondary:
    'bg-surface text-ink border border-stone hover:border-stone-strong hover:bg-surface-subtle',
  subtle:
    'bg-surface-muted text-ink border border-transparent hover:border-stone',
  ghost:
    'bg-transparent text-ink-muted border border-transparent hover:bg-surface-muted hover:text-ink',
  danger:
    'bg-coral-soft text-coral-deep border border-coral/30 hover:bg-coral hover:text-white',
};

const SIZES = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
  lg: 'h-11 px-5 text-sm rounded-xl gap-2',
};

export default function Button({
  children,
  variant = 'secondary',
  size = 'md',
  type = 'button',
  className = '',
  disabled = false,
  ...props
}) {
  const variantClass = VARIANTS[variant] || VARIANTS.secondary;
  const sizeClass = SIZES[size] || SIZES.md;

  return (
    <button
      type={type}
      disabled={disabled}
      className={`hc-press inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt/40 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:opacity-45 disabled:pointer-events-none ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
