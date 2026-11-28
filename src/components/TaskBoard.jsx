import React, { useState } from 'react';
import {
  Plus,
  Clock,
  Check,
  X,
  CheckSquare,
  Mic,
  PenLine,
} from 'lucide-react';
import PageHeader from './ui/PageHeader';
import Button from './ui/Button';
import EmptyState from './ui/EmptyState';
import { getCategoryMeta, getStatusLabel } from '../utils/categoryMeta';

const PRIORITY_STYLES = {
  critical: 'text-[#9A2F19] bg-[#FBE6E1] border-[#E8B3A7]',
  high: 'text-coral-deep bg-coral-soft border-coral/25',
  medium: 'text-ink-muted bg-surface-muted border-stone',
  low: 'text-ink-subtle bg-surface-subtle border-stone',
};

export default function TaskBoard({
  memories = [],
  onToggleStatus,
  onAddTask,
}) {
  const [activeTab, setActiveTab] = useState('all');
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('assignments');
  const [newDueDate, setNewDueDate] = useState('');

  const tasks = memories.filter(
    (m) =>
      m.category === 'assignments' ||
      m.category === 'exams' ||
      m.category === 'projects'
  );

  const filteredTasks = tasks
    .filter((t) => {
      if (activeTab === 'pending') return t.status === 'pending';
      if (activeTab === 'completed') return t.status === 'completed';
      if (activeTab === 'in_progress') return t.status === 'in_progress';
      return true;
    })
    .sort((a, b) => {
      if (a.status === 'completed' && b.status !== 'completed') return 1;
      if (a.status !== 'completed' && b.status === 'completed') return -1;
      if (a.dueDate && b.dueDate) {
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return 0;
    });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddTask({
      title: newTitle.trim(),
      category: newCategory,
      type:
        newCategory === 'assignments'
          ? 'Assignment'
          : newCategory === 'exams'
          ? 'Exam'
          : 'Project Task',
      status: 'pending',
      priority: 'high',
      dueDate: newDueDate || null,
      details: 'Added manually in Tasks.',
    });

    setNewTitle('');
    setNewDueDate('');
    setIsAdding(false);
  };

  const getCount = (status) => {
    if (status === 'all') return tasks.length;
    return tasks.filter((t) => t.status === status).length;
  };

  return (
    <div className="space-y-7 animate-fade-in">
      <PageHeader
        eyebrow="Deliverables"
        title="Task Board"
        description="Assignments, exam preparations, and project milestones synced from your voice notes or added here."
        actions={
          <Button
            variant="primary"
            size="md"
            onClick={() => setIsAdding((prev) => !prev)}
          >
            {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{isAdding ? 'Close' : 'New task'}</span>
          </Button>
        }
      />

      {/* Quick-Add Form */}
      {isAdding && (
        <form
          onSubmit={handleCreate}
          className="hc-surface rounded-2xl p-4 sm:p-5 space-y-4 animate-fade-in"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">
              Add an academic task
            </h2>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              aria-label="Close task form"
              className="p-1 text-ink-subtle hover:text-ink"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Complete Compiler Design LL(1) parsing table"
              aria-label="Task title"
              className="md:col-span-6 h-10 bg-surface-subtle border border-stone rounded-xl px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-cobalt"
              required
            />

            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              aria-label="Task category"
              className="md:col-span-3 h-10 bg-surface-subtle border border-stone rounded-xl px-3 text-sm text-ink focus:outline-none focus:border-cobalt"
            >
              <option value="assignments">Assignment</option>
              <option value="exams">Exam prep</option>
              <option value="projects">Project / Hackathon</option>
            </select>

            <input
              type="date"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
              aria-label="Due date"
              className="md:col-span-3 h-10 bg-surface-subtle border border-stone rounded-xl px-3 text-sm text-ink font-mono focus:outline-none focus:border-cobalt"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsAdding(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save task
            </Button>
          </div>
        </form>
      )}

      {/* Status Filter Segments */}
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { id: 'all', label: 'All' },
          { id: 'pending', label: 'Pending' },
          { id: 'in_progress', label: 'In progress' },
          { id: 'completed', label: 'Completed' },
        ].map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`hc-press px-3.5 py-1.5 rounded-full text-xs font-medium border inline-flex items-center gap-1.5 transition-colors ${
                isSelected
                  ? 'bg-ink text-surface border-ink'
                  : 'bg-surface text-ink-muted border-stone hover:border-stone-strong hover:text-ink'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`font-mono text-[11px] ${
                  isSelected ? 'text-surface/75' : 'text-ink-subtle'
                }`}
              >
                {getCount(tab.id)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks in this view"
          description={
            activeTab === 'all'
              ? 'Speak about upcoming assignments or exams in Voice Studio, or add a task directly above.'
              : `No ${activeTab.replace('_', ' ')} tasks right now.`
          }
          action={
            !isAdding && (
              <Button variant="secondary" size="sm" onClick={() => setIsAdding(true)}>
                <Plus className="w-3.5 h-3.5" />
                <span>Add a task</span>
              </Button>
            )
          }
        />
      ) : (
        <div className="hc-surface rounded-2xl divide-y divide-stone overflow-hidden">
          {filteredTasks.map((task) => {
            const isCompleted = task.status === 'completed';
            const meta = getCategoryMeta(task.category);
            const priorityClass =
              PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium;

            return (
              <div
                key={task.id}
                className={`p-4 sm:px-5 flex items-start justify-between gap-4 transition-colors ${
                  isCompleted
                    ? 'bg-surface-subtle/70'
                    : 'hover:bg-surface-subtle/60'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onToggleStatus(task.id)}
                    aria-label={
                      isCompleted
                        ? `Mark "${task.title}" as pending`
                        : `Mark "${task.title}" as completed`
                    }
                    className={`hc-press w-6 h-6 mt-0.5 rounded-lg flex items-center justify-center border shrink-0 transition-colors ${
                      isCompleted
                        ? 'bg-botanical border-botanical text-white'
                        : 'bg-surface border-stone-strong hover:border-cobalt text-transparent hover:text-cobalt/50'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>

                  <div className="space-y-1.5 min-w-0">
                    <h3
                      className={`text-sm sm:text-[15px] font-semibold leading-snug ${
                        isCompleted
                          ? 'line-through text-ink-subtle'
                          : 'text-ink'
                      }`}
                    >
                      {task.title}
                    </h3>

                    {task.details && !isCompleted && (
                      <p className="text-xs text-ink-muted leading-relaxed">
                        {task.details}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border ${meta.pillClass}`}
                      >
                        {meta.label}
                      </span>

                      {task.priority && !isCompleted && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-medium border capitalize ${priorityClass}`}
                        >
                          {task.priority}
                        </span>
                      )}

                      {task.dueDate && (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-coral-deep">
                          <Clock className="w-3 h-3" />
                          <span>Due {task.dueDate}</span>
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1 text-[11px] text-ink-subtle">
                        {task.originalText ? (
                          <>
                            <Mic className="w-3 h-3" />
                            <span>Voice</span>
                          </>
                        ) : (
                          <>
                            <PenLine className="w-3 h-3" />
                            <span>Manual</span>
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <span
                  className={`shrink-0 text-xs font-medium px-2.5 py-1 rounded-full border ${
                    isCompleted
                      ? 'bg-botanical-soft text-botanical border-botanical/20'
                      : task.status === 'in_progress'
                      ? 'bg-cobalt-soft text-cobalt-deep border-cobalt/20'
                      : 'bg-surface-muted text-ink-muted border-stone'
                  }`}
                >
                  {getStatusLabel(task.status)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
