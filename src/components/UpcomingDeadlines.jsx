import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Check,
  ChevronDown,
  RotateCcw,
} from 'lucide-react';
import PageHeader from './ui/PageHeader';
import Button from './ui/Button';
import Badge from './ui/Badge';
import EmptyState from './ui/EmptyState';
import { getCategoryMeta } from '../utils/categoryMeta';

function calculateDaysRemaining(dueDateStr) {
  if (!dueDateStr) return null;
  const due = new Date(dueDateStr);
  if (Number.isNaN(due.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return Math.ceil((due - today) / (1000 * 60 * 60 * 24));
}

function getCountdownLabel(days) {
  if (days === null) return 'Scheduled';
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days}d`;
}

export default function UpcomingDeadlines({ memories = [], onCompleteTask }) {
  const [showCompleted, setShowCompleted] = useState(false);

  const activeDeadlines = memories
    .filter((m) => (m.dueDate || m.category === 'exams') && m.status !== 'completed')
    .sort((a, b) => new Date(a.dueDate || '9999-12-31') - new Date(b.dueDate || '9999-12-31'));

  const completedDeadlines = memories.filter(
    (m) => (m.dueDate || m.category === 'exams') && m.status === 'completed'
  );

  const overdueOrToday = activeDeadlines.filter((d) => {
    const days = calculateDaysRemaining(d.dueDate);
    return days !== null && days <= 0;
  });

  const tomorrowItems = activeDeadlines.filter((d) => {
    const days = calculateDaysRemaining(d.dueDate);
    return days === 1;
  });

  const thisWeekItems = activeDeadlines.filter((d) => {
    const days = calculateDaysRemaining(d.dueDate);
    return days !== null && days >= 2 && days <= 7;
  });

  const laterItems = activeDeadlines.filter((d) => {
    const days = calculateDaysRemaining(d.dueDate);
    return days === null || days > 7;
  });

  const renderSection = (title, items, urgency = 'normal') => {
    if (items.length === 0) return null;
    const isUrgent = urgency === 'urgent';
    const isTomorrow = urgency === 'tomorrow';

    return (
      <section className="space-y-3">
        <div className="flex items-baseline justify-between border-b border-stone pb-2">
          <div className="flex items-center gap-2">
            {isUrgent && <span className="w-2 h-2 rounded-full bg-coral" />}
            <h2 className="font-display text-lg font-semibold text-ink">
              {title}
            </h2>
          </div>
          <span className="text-xs text-ink-muted">
            {items.length} {items.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        <div className="space-y-2.5">
          {items.map((item) => {
            const daysLeft = calculateDaysRemaining(item.dueDate);
            const meta = getCategoryMeta(item.category);
            const countdownText = getCountdownLabel(daysLeft);

            return (
              <div
                key={item.id}
                className={`hc-surface rounded-2xl p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isUrgent
                    ? 'border-coral/40 bg-[#FFF9F7]'
                    : isTomorrow
                    ? 'border-[#E6C7A3]'
                    : ''
                }`}
              >
                <div className="flex items-start gap-4 min-w-0">
                  {/* Countdown Pillar */}
                  <div
                    className={`min-w-[76px] px-2.5 py-2 rounded-xl border text-center shrink-0 ${
                      isUrgent
                        ? 'bg-coral-soft border-coral/30 text-coral-deep'
                        : isTomorrow
                        ? 'bg-[#FBF3E2] border-[#E5CFA0] text-[#7A5513]'
                        : 'bg-surface-subtle border-stone text-ink'
                    }`}
                  >
                    <div className="font-mono text-xs font-semibold">
                      {countdownText}
                    </div>
                    {item.dueDate && (
                      <div className="font-mono text-[10px] opacity-75 mt-0.5">
                        {item.dueDate.slice(5)}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${meta.pillClass}`}
                      >
                        {item.category === 'exams' ? 'Exam' : meta.label}
                      </span>
                      {item.dueDate && (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted">
                          <Calendar className="w-3 h-3" />
                          {item.dueDate}
                        </span>
                      )}
                    </div>

                    <h3 className="text-[15px] font-semibold text-ink leading-snug">
                      {item.title}
                    </h3>

                    {item.details && (
                      <p className="text-xs text-ink-muted leading-relaxed">
                        {item.details}
                      </p>
                    )}
                  </div>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onCompleteTask(item.id)}
                  className="self-end sm:self-center shrink-0 hover:border-botanical hover:text-botanical"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Mark done</span>
                </Button>
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-7 animate-fade-in">
      <PageHeader
        eyebrow="Schedule runway"
        title="Upcoming Deadlines"
        description="Exams, lab submissions, and dated deliverables ordered by when they are due."
        actions={
          <div className="flex items-center gap-2">
            <Badge tone="neutral">{activeDeadlines.length} open</Badge>
            {overdueOrToday.length + tomorrowItems.length > 0 && (
              <Badge tone="coral" dot>
                {overdueOrToday.length + tomorrowItems.length} due soon
              </Badge>
            )}
          </div>
        }
      />

      {activeDeadlines.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="All scheduled deadlines cleared"
          description="No pending exams or dated submissions are currently on your calendar."
        />
      ) : (
        <div className="space-y-7">
          {renderSection('Due today & overdue', overdueOrToday, 'urgent')}
          {renderSection('Tomorrow', tomorrowItems, 'tomorrow')}
          {renderSection('This week', thisWeekItems, 'normal')}
          {renderSection('Later & upcoming exams', laterItems, 'normal')}
        </div>
      )}

      {/* Completed Deadlines Disclosure */}
      {completedDeadlines.length > 0 && (
        <div className="pt-2 border-t border-stone">
          <button
            type="button"
            onClick={() => setShowCompleted((prev) => !prev)}
            className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted hover:text-ink"
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform ${
                showCompleted ? 'rotate-180' : ''
              }`}
            />
            <span>Completed deadlines ({completedDeadlines.length})</span>
          </button>

          {showCompleted && (
            <div className="mt-3 space-y-2 animate-fade-in">
              {completedDeadlines.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-surface-subtle border border-stone flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-ink-muted line-through truncate">
                      {item.title}
                    </div>
                    {item.dueDate && (
                      <div className="font-mono text-[11px] text-ink-subtle">
                        {item.dueDate}
                      </div>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onCompleteTask(item.id)}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reopen</span>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
