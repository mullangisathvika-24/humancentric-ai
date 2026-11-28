import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Trash2,
  Calendar,
  ChevronDown,
  X,
} from 'lucide-react';
import PageHeader from './ui/PageHeader';
import EmptyState from './ui/EmptyState';
import { getCategoryMeta, getStatusLabel } from '../utils/categoryMeta';

function getDateGroupKey(timestamp) {
  if (!timestamp) return 'unknown';
  const d = new Date(timestamp);
  if (Number.isNaN(d.getTime())) return 'unknown';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function formatDateHeading(key) {
  if (key === 'unknown') return 'Undated entries';
  const now = new Date();
  const todayKey = getDateGroupKey(now.toISOString());
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const yesterdayKey = getDateGroupKey(yesterday.toISOString());

  if (key === todayKey) return 'Today';
  if (key === yesterdayKey) return 'Yesterday';

  const [y, m, d] = key.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

function formatTime(timestamp) {
  if (!timestamp) return '';
  const d = new Date(timestamp);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function TodayMemories({ memories, onDeleteMemory }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedTranscripts, setExpandedTranscripts] = useState({});
  const safeMemories = memories || [];

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'academics', label: 'Academics' },
    { id: 'assignments', label: 'Assignments' },
    { id: 'exams', label: 'Exams' },
    { id: 'projects', label: 'Projects' },
    { id: 'learning', label: 'Learning' },
    { id: 'achievements', label: 'Achievements' },
    { id: 'challenges', label: 'Challenges' },
  ];

  const categoryCount = (catId) => {
    if (catId === 'all') return safeMemories.length;
    return safeMemories.filter((m) => m.category === catId).length;
  };

  const filteredMemories = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return (memories || [])
      .filter((m) => {
        if (selectedCategory !== 'all' && m.category !== selectedCategory) {
          return false;
        }
        if (!q) return true;
        const haystack = `${m.title || ''} ${m.subject || ''} ${m.details || ''} ${
          m.originalText || ''
        } ${m.category || ''}`.toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));
  }, [memories, selectedCategory, searchTerm]);

  const groupedMemories = useMemo(() => {
    const groups = [];
    const map = new Map();

    for (const item of filteredMemories) {
      const key = getDateGroupKey(item.timestamp);
      if (!map.has(key)) {
        const entry = { key, label: formatDateHeading(key), items: [] };
        map.set(key, entry);
        groups.push(entry);
      }
      map.get(key).items.push(item);
    }

    return groups;
  }, [filteredMemories]);

  const toggleTranscript = (id) => {
    setExpandedTranscripts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-7 animate-fade-in">
      <PageHeader
        eyebrow="Personal journal"
        title="Memory Daybook"
        description="Chronological record of classes, assignments, projects, learnings, and challenges saved from your conversations."
        actions={
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter memories…"
              aria-label="Filter memories"
              className="w-full h-10 pl-9 pr-8 rounded-xl bg-surface border border-stone text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-cobalt"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-subtle hover:text-ink"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        }
      />

      {/* Category Filter Strip */}
      <div className="flex flex-wrap items-center gap-1.5">
        {categories.map((cat) => {
          const count = categoryCount(cat.id);
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`hc-press px-3 py-1.5 rounded-full text-xs font-medium border inline-flex items-center gap-1.5 transition-colors ${
                isSelected
                  ? 'bg-ink text-surface border-ink'
                  : 'bg-surface text-ink-muted border-stone hover:border-stone-strong hover:text-ink'
              }`}
            >
              <span>{cat.label}</span>
              <span
                className={`font-mono text-[11px] ${
                  isSelected ? 'text-surface/75' : 'text-ink-subtle'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Chronological Timeline */}
      {groupedMemories.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={
            searchTerm
              ? 'No matching memories'
              : 'Nothing recorded in this category yet'
          }
          description={
            searchTerm
              ? `No saved entries matched “${searchTerm}”. Try clearing your filter or switching categories.`
              : 'Head to Voice Studio to capture a lecture, assignment, or reflection and it will appear here.'
          }
        />
      ) : (
        <div className="space-y-8">
          {groupedMemories.map((group) => (
            <section key={group.key} className="space-y-3">
              <div className="flex items-baseline justify-between border-b border-stone pb-2">
                <h2 className="font-display text-lg font-semibold text-ink">
                  {group.label}
                </h2>
                <span className="text-xs text-ink-muted">
                  {group.items.length} {group.items.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>

              <div className="relative pl-5 sm:pl-6 border-l border-stone space-y-4">
                {group.items.map((item) => {
                  const meta = getCategoryMeta(item.category);
                  const isExpanded = !!expandedTranscripts[item.id];
                  const timeStr = formatTime(item.timestamp);

                  return (
                    <article
                      key={item.id}
                      className="relative hc-surface rounded-2xl p-4 sm:p-5 group transition-shadow hover:shadow-lift"
                    >
                      {/* Timeline Node */}
                      <span
                        className={`w-2.5 h-2.5 rounded-full border-2 border-canvas absolute -left-[25px] sm:-left-[29px] top-6 ${meta.dotClass}`}
                        aria-hidden="true"
                      />

                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-2 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.pillClass}`}
                            >
                              {item.type || meta.label}
                            </span>

                            {item.subject && (
                              <span className="text-xs font-medium text-ink-muted">
                                {item.subject}
                              </span>
                            )}

                            {timeStr && (
                              <span className="font-mono text-[11px] text-ink-subtle">
                                {timeStr}
                              </span>
                            )}

                            <span
                              className={`text-xs font-medium ${
                                item.status === 'completed'
                                  ? 'text-botanical'
                                  : item.status === 'pending'
                                  ? 'text-coral-deep'
                                  : 'text-cobalt'
                              }`}
                            >
                              · {getStatusLabel(item.status)}
                            </span>
                          </div>

                          <h3 className="text-[15px] sm:text-base font-semibold text-ink leading-snug">
                            {item.title}
                          </h3>

                          {item.details && (
                            <p className="text-sm text-ink-muted leading-relaxed">
                              {item.details}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-4 pt-1">
                            {item.dueDate && (
                              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-coral-deep">
                                <Calendar className="w-3.5 h-3.5" />
                                Due {item.dueDate}
                              </span>
                            )}

                            {item.originalText && (
                              <button
                                type="button"
                                onClick={() => toggleTranscript(item.id)}
                                className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink transition-colors"
                              >
                                <span>
                                  {isExpanded ? 'Hide original speech' : 'View original speech'}
                                </span>
                                <ChevronDown
                                  className={`w-3.5 h-3.5 transition-transform ${
                                    isExpanded ? 'rotate-180' : ''
                                  }`}
                                />
                              </button>
                            )}
                          </div>

                          {isExpanded && item.originalText && (
                            <blockquote className="mt-2 p-3 rounded-xl bg-surface-subtle border border-stone text-xs text-ink-muted italic leading-relaxed animate-fade-in">
                              “{item.originalText}”
                            </blockquote>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onDeleteMemory(item.id)}
                          aria-label={`Delete ${item.title}`}
                          title="Delete memory"
                          className="p-2 rounded-xl text-ink-subtle hover:text-coral-deep hover:bg-coral-soft transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
