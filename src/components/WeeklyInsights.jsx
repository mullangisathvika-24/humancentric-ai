import React, { useState, useEffect, useMemo } from 'react';
import {
  Volume2,
  VolumeX,
  Trophy,
  Lightbulb,
  AlertCircle,
  Compass,
  BarChart2,
} from 'lucide-react';
import { voiceService } from '../services/voiceService';
import { aiService } from '../services/aiService';
import PageHeader from './ui/PageHeader';
import Button from './ui/Button';
import EmptyState from './ui/EmptyState';
import { CATEGORY_META, getCategoryMeta } from '../utils/categoryMeta';

export default function WeeklyInsights({ memories = [], activePersona }) {
  const [summary, setSummary] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const agentName = activePersona?.name || 'KUBERA';
  const isFemale = activePersona?.gender === 'female';

  useEffect(() => {
    const data = aiService.generateWeeklySummary();
    setSummary(data);
  }, [memories]);

  const categoryBreakdown = useMemo(() => {
    const keys = Object.keys(CATEGORY_META);
    const rows = keys
      .map((key) => {
        const items = memories.filter((m) => m.category === key);
        const completed = items.filter((m) => m.status === 'completed').length;
        const active = items.length - completed;
        return {
          key,
          label: getCategoryMeta(key).label,
          barColor: getCategoryMeta(key).barColor,
          total: items.length,
          completed,
          active,
        };
      })
      .filter((r) => r.total > 0)
      .sort((a, b) => b.total - a.total);

    const maxTotal = rows.reduce((max, r) => Math.max(max, r.total), 0);
    return { rows, maxTotal };
  }, [memories]);

  const toggleWeeklyReflection = () => {
    if (!summary || !summary.voiceSummary) return;
    if (isSpeaking) {
      voiceService.stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    voiceService.speak(summary.voiceSummary, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  if (!summary) return null;

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        eyebrow="Weekly reflection"
        title="Weekly Review"
        description="An honest look at what you finished, what you learned, and where to focus next—computed directly from your saved memories."
        actions={
          <Button
            variant={isSpeaking ? 'coral' : isFemale ? 'botanical' : 'primary'}
            size="md"
            onClick={toggleWeeklyReflection}
          >
            {isSpeaking ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span>Stop reflection</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span>Listen to reflection</span>
              </>
            )}
          </Button>
        }
      />

      {/* Editorial Spoken Reflection + Real Summary Numbers */}
      <section className="hc-surface rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-4">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center font-display font-semibold text-base text-white shrink-0 ${
              isFemale ? 'bg-botanical' : 'bg-cobalt'
            }`}
          >
            {agentName.charAt(0)}
          </div>
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-ink-muted">
              {agentName}’s weekly summary
            </div>
            <p className="font-display text-lg sm:text-xl text-ink leading-relaxed">
              “{summary.voiceSummary}”
            </p>
          </div>
        </div>

        <div className="pt-5 border-t border-stone grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <div className="text-xs text-ink-muted">Completed activities</div>
            <div className="font-display text-2xl sm:text-3xl font-semibold text-ink mt-1">
              {summary.activitiesCompletedCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-ink-muted">Assignments finished</div>
            <div className="font-display text-2xl sm:text-3xl font-semibold text-botanical mt-1">
              {summary.assignmentsFinishedCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-ink-muted">Still pending</div>
            <div className="font-display text-2xl sm:text-3xl font-semibold text-coral-deep mt-1">
              {summary.pendingCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-ink-muted">Achievements logged</div>
            <div className="font-display text-2xl sm:text-3xl font-semibold text-cobalt mt-1">
              {summary.achievementsCount}
            </div>
          </div>
        </div>
      </section>

      {/* Real Memory Distribution by Category */}
      <section className="hc-surface rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">
              Where your time went
            </h2>
            <p className="text-xs text-ink-muted">
              Distribution of all {memories.length} recorded entries across categories.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-botanical" />
              Completed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-coral" />
              Active / pending
            </span>
          </div>
        </div>

        {categoryBreakdown.rows.length === 0 ? (
          <EmptyState
            icon={BarChart2}
            title="No recorded activity yet"
            description="Once you log classes, assignments, or projects, your real activity breakdown will appear here."
          />
        ) : (
          <div className="space-y-3.5">
            {categoryBreakdown.rows.map((row) => {
              const completedWidth =
                categoryBreakdown.maxTotal > 0
                  ? (row.completed / categoryBreakdown.maxTotal) * 100
                  : 0;
              const activeWidth =
                categoryBreakdown.maxTotal > 0
                  ? (row.active / categoryBreakdown.maxTotal) * 100
                  : 0;

              return (
                <div key={row.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink">{row.label}</span>
                    <span className="font-mono text-ink-muted">
                      {row.total} {row.total === 1 ? 'entry' : 'entries'}
                      {row.active > 0 ? ` (${row.active} open)` : ''}
                    </span>
                  </div>

                  <div className="h-3 rounded-full bg-surface-muted overflow-hidden flex gap-0.5 p-0.5">
                    {row.completed > 0 && (
                      <div
                        className="h-full rounded-full bg-botanical transition-all"
                        style={{ width: `${completedWidth}%` }}
                        title={`${row.completed} completed`}
                      />
                    )}
                    {row.active > 0 && (
                      <div
                        className="h-full rounded-full bg-coral transition-all"
                        style={{ width: `${activeWidth}%` }}
                        title={`${row.active} active or pending`}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Two-Column Editorial Reflection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Highlights & Challenges */}
        <section className="hc-surface rounded-3xl p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-ink pb-3 border-b border-stone">
            Wins, concepts &amp; blockers
          </h2>

          {summary.achievementsList.length === 0 &&
          summary.learningHighlights.length === 0 &&
          summary.challengesList.length === 0 ? (
            <p className="text-sm text-ink-muted py-4">
              No achievements, concepts, or blockers recorded yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {summary.achievementsList.map((ach, i) => (
                <li
                  key={`ach_${i}`}
                  className="flex items-start gap-3 p-3 rounded-2xl bg-botanical-soft/60 border border-botanical/20"
                >
                  <Trophy className="w-4 h-4 text-botanical shrink-0 mt-0.5" />
                  <span className="text-sm text-ink leading-snug">{ach}</span>
                </li>
              ))}

              {summary.learningHighlights.map((lrn, i) => (
                <li
                  key={`lrn_${i}`}
                  className="flex items-start gap-3 p-3 rounded-2xl bg-cobalt-soft/60 border border-cobalt/15"
                >
                  <Lightbulb className="w-4 h-4 text-cobalt shrink-0 mt-0.5" />
                  <span className="text-sm text-ink leading-snug">{lrn}</span>
                </li>
              ))}

              {summary.challengesList.map((chg, i) => (
                <li
                  key={`chg_${i}`}
                  className="flex items-start gap-3 p-3 rounded-2xl bg-coral-soft/60 border border-coral/20"
                >
                  <AlertCircle className="w-4 h-4 text-coral-deep shrink-0 mt-0.5" />
                  <span className="text-sm text-ink leading-snug">{chg}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Next Week Focus */}
        <section className="hc-surface rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-stone">
            <Compass className="w-4 h-4 text-cobalt" />
            <h2 className="font-display text-lg font-semibold text-ink">
              Focus for next week
            </h2>
          </div>

          <ol className="space-y-3">
            {summary.suggestions.map((sug, i) => (
              <li
                key={i}
                className="flex items-start gap-3 p-3.5 rounded-2xl bg-surface-subtle border border-stone"
              >
                <span className="w-6 h-6 rounded-full bg-ink text-surface font-mono text-xs font-semibold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <p className="text-sm text-ink leading-relaxed">{sug}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
