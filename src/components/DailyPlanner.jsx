import React, { useState, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  RefreshCw,
  Check,
  Sun,
  Sunset,
  Moon,
  Sunrise,
} from 'lucide-react';
import { voiceService } from '../services/voiceService';
import { aiService } from '../services/aiService';
import PageHeader from './ui/PageHeader';
import Button from './ui/Button';
import Badge from './ui/Badge';

function isCurrentBlock(idx) {
  const hour = new Date().getHours();
  if (idx === 0) return hour >= 6 && hour < 12;
  if (idx === 1) return hour >= 12 && hour < 17;
  if (idx === 2) return hour >= 17 && hour < 20;
  return hour >= 20 || hour < 6;
}

export default function DailyPlanner({
  memories = [],
  onTaskStatusToggle,
  activePersona,
}) {
  const [plan, setPlan] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [todayHeading] = useState(() =>
    new Date().toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    })
  );

  const agentName = activePersona?.name || 'KUBERA';
  const isFemale = activePersona?.gender === 'female';

  const generatePlan = () => {
    const generated = aiService.generateDailyPlan();
    setPlan(generated);
  };

  useEffect(() => {
    generatePlan();
  }, [memories]);

  const toggleMorningBriefing = () => {
    if (!plan || !plan.voiceBriefing) return;
    if (isSpeaking) {
      voiceService.stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    voiceService.speak(plan.voiceBriefing, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const getSlotIcon = (idx) => {
    if (idx === 0) return Sunrise;
    if (idx === 1) return Sun;
    if (idx === 2) return Sunset;
    return Moon;
  };

  const getPriorityTone = (priority) => {
    if (priority === 'critical') return 'coral';
    if (priority === 'high') return 'cobalt';
    return 'neutral';
  };

  return (
    <div className="space-y-7 animate-fade-in">
      <PageHeader
        eyebrow="Today’s structure"
        title="Daily Planner"
        description="A realistic time-blocked rhythm built from your pending assignments, approaching exams, and project work."
        actions={
          <>
            <Button
              variant={isSpeaking ? 'coral' : isFemale ? 'botanical' : 'primary'}
              size="md"
              onClick={toggleMorningBriefing}
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="w-4 h-4" />
                  <span>Stop briefing</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span>Play morning briefing</span>
                </>
              )}
            </Button>

            <Button
              variant="secondary"
              size="md"
              onClick={generatePlan}
              title="Refresh schedule"
              aria-label="Refresh daily plan"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </>
        }
      />

      {/* Editorial Morning Briefing */}
      {plan?.voiceBriefing && (
        <section className="hc-surface rounded-3xl p-5 sm:p-6 flex items-start gap-4">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center font-display font-semibold text-base text-white shrink-0 ${
              isFemale ? 'bg-botanical' : 'bg-cobalt'
            }`}
          >
            {agentName.charAt(0)}
          </div>
          <div className="space-y-1">
            <div className="text-xs font-semibold text-ink-muted">
              {agentName}’s morning briefing
            </div>
            <p className="font-display text-base sm:text-lg text-ink leading-relaxed italic">
              “{plan.voiceBriefing}”
            </p>
          </div>
        </section>
      )}

      {/* Vertical Day-Arc Timeline */}
      {plan?.schedule && (
        <section className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold text-ink">Time blocks</h2>
            <span className="font-mono text-xs text-ink-muted">
              {todayHeading}
            </span>
          </div>

          <div className="relative pl-6 sm:pl-8 border-l border-stone space-y-4">
            {plan.schedule.map((block, idx) => {
              const Icon = getSlotIcon(idx);
              const isNow = isCurrentBlock(idx);
              const isHighImpact =
                block.priority === 'critical' || block.priority === 'high';

              return (
                <div
                  key={idx}
                  className={`relative hc-surface rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                    isNow
                      ? isFemale
                        ? 'border-botanical ring-1 ring-botanical/20 shadow-lift'
                        : 'border-cobalt ring-1 ring-cobalt/20 shadow-lift'
                      : isHighImpact
                      ? 'border-stone-strong'
                      : ''
                  }`}
                >
                  {/* Timeline Node */}
                  <span
                    className={`w-3 h-3 rounded-full border-2 border-canvas absolute -left-[31px] sm:-left-[39px] top-6 ${
                      isNow
                        ? 'bg-coral'
                        : isHighImpact
                        ? 'bg-cobalt'
                        : 'bg-stone-strong'
                    }`}
                    aria-hidden="true"
                  />

                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                        isNow
                          ? 'bg-coral-soft border-coral/30 text-coral-deep'
                          : 'bg-surface-subtle border-stone text-ink-muted'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>

                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-medium text-ink">
                          {block.timeBlock}
                        </span>
                        {isNow && <Badge tone="coral">Current block</Badge>}
                        <Badge tone={getPriorityTone(block.priority)}>
                          {block.priority} priority
                        </Badge>
                      </div>

                      <h3 className="text-[15px] font-semibold text-ink">
                        {block.focus}
                      </h3>

                      <p className="text-sm text-ink-muted leading-relaxed">
                        {block.activity}
                      </p>
                    </div>
                  </div>

                  <div className="self-end md:self-center shrink-0">
                    {block.taskId && onTaskStatusToggle ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onTaskStatusToggle(block.taskId)}
                        className="hover:border-botanical hover:text-botanical"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Mark done</span>
                      </Button>
                    ) : (
                      <span className="text-xs text-ink-subtle">
                        Suggested focus
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
