import React, { useEffect, useRef, useState } from 'react';
import {
  Volume2,
  Square,
  Check,
  Sparkles,
  GraduationCap,
  Zap,
  Heart,
} from 'lucide-react';
import { VOICE_PERSONAS } from '../services/agentPersonas';
import { voiceService } from '../services/voiceService';
import PageHeader from './ui/PageHeader';
import Badge from './ui/Badge';
import Button from './ui/Button';

export default function VoiceAgentRoster({ activePersona, onSelectPersona }) {
  const [playingId, setPlayingId] = useState(null);
  const [filterGender, setFilterGender] = useState('all');
  const activePersonaRef = useRef(activePersona);
  const playingIdRef = useRef(null);

  useEffect(() => {
    activePersonaRef.current = activePersona;
  }, [activePersona]);

  const handleTestSample = (persona, e) => {
    e.stopPropagation();

    if (playingId === persona.id) {
      playingIdRef.current = null;
      voiceService.stopSpeaking();
      setPlayingId(null);
      if (activePersonaRef.current) {
        voiceService.setAgentPersona(activePersonaRef.current);
      }
      return;
    }

    playingIdRef.current = persona.id;
    setPlayingId(persona.id);
    voiceService.setAgentPersona(persona);
    voiceService.speak(persona.sampleSpeech, {
      onEnd: () => {
        if (playingIdRef.current !== persona.id) return;
        playingIdRef.current = null;
        setPlayingId(null);
        if (activePersonaRef.current) {
          voiceService.setAgentPersona(activePersonaRef.current);
        }
      },
      onError: () => {
        if (playingIdRef.current !== persona.id) return;
        playingIdRef.current = null;
        setPlayingId(null);
        if (activePersonaRef.current) {
          voiceService.setAgentPersona(activePersonaRef.current);
        }
      },
    });
  };

  const handleSelect = (persona) => {
    playingIdRef.current = null;
    activePersonaRef.current = persona;
    setPlayingId(null);
    voiceService.setAgentPersona(persona);
    onSelectPersona(persona);
  };

  const filteredPersonas = VOICE_PERSONAS.filter((p) => {
    if (filterGender === 'male') return p.gender === 'male';
    if (filterGender === 'female') return p.gender === 'female';
    return true;
  });

  const getPersonaIcon = (persona) => {
    if (persona.ageTier === 'mentor') return GraduationCap;
    if (persona.ageTier === 'coach') return Zap;
    if (persona.ageTier === 'advisor') return Heart;
    return Sparkles;
  };

  const kuberaList = filteredPersonas.filter((p) => p.gender === 'male');
  const taraList = filteredPersonas.filter((p) => p.gender === 'female');

  const renderGroup = (title, subtitle, tone, list) => {
    if (list.length === 0) return null;
    const isFemaleGroup = tone === 'botanical';

    return (
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 pb-2 border-b border-stone">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isFemaleGroup ? 'bg-botanical' : 'bg-cobalt'
              }`}
            />
            <h2 className="font-display text-xl font-semibold text-ink">
              {title}
            </h2>
          </div>
          <p className="text-xs text-ink-muted">{subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {list.map((persona) => {
            const isActive = activePersona?.id === persona.id;
            const isPlaying = playingId === persona.id;
            const Icon = getPersonaIcon(persona);

            return (
              <article
                key={persona.id}
                onClick={() => handleSelect(persona)}
                className={`hc-press cursor-pointer rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                  isActive
                    ? isFemaleGroup
                      ? 'bg-surface border-botanical ring-1 ring-botanical/25 shadow-lift'
                      : 'bg-surface border-cobalt ring-1 ring-cobalt/25 shadow-lift'
                    : 'bg-surface border-stone hover:border-stone-strong shadow-soft'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isActive
                            ? isFemaleGroup
                              ? 'bg-botanical text-white'
                              : 'bg-cobalt text-white'
                            : isFemaleGroup
                            ? 'bg-botanical-soft text-botanical'
                            : 'bg-cobalt-soft text-cobalt-deep'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-ink leading-tight">
                          {persona.archetype}
                        </h3>
                        <p className="text-xs text-ink-muted mt-0.5">
                          {persona.ageGroup}
                        </p>
                      </div>
                    </div>

                    {isActive && (
                      <Badge tone={isFemaleGroup ? 'botanical' : 'cobalt'}>
                        <Check className="w-3 h-3" />
                        Active
                      </Badge>
                    )}
                  </div>

                  <p className="text-sm text-ink leading-relaxed">
                    {persona.tagline}
                  </p>

                  <blockquote className="p-3 rounded-xl bg-surface-subtle border border-stone text-xs text-ink-muted italic leading-relaxed">
                    “{persona.sampleSpeech}”
                  </blockquote>
                </div>

                <div className="pt-3 border-t border-stone space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-ink-muted">
                    <span>{persona.accent}</span>
                    <span className="font-mono">
                      {persona.rate.toFixed(2)}× · p{persona.pitch.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <Button
                      variant={isPlaying ? 'coral' : 'secondary'}
                      size="sm"
                      onClick={(e) => handleTestSample(persona, e)}
                    >
                      {isPlaying ? (
                        <>
                          <Square className="w-3 h-3 fill-current" />
                          <span>Stop</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Hear voice</span>
                        </>
                      )}
                    </Button>

                    <Button
                      variant={
                        isActive
                          ? isFemaleGroup
                            ? 'botanical'
                            : 'primary'
                          : 'subtle'
                      }
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelect(persona);
                      }}
                    >
                      {isActive ? 'Selected' : `Use ${persona.name}`}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        eyebrow="Voice companions"
        title="Choose who remembers with you"
        description="Switch between KUBERA and TARA across six distinct vocal temperaments. British English is preferred when available; otherwise the closest installed English voice is used."
        actions={
          <div className="inline-flex items-center bg-surface-muted p-1 rounded-xl border border-stone">
            {[
              { id: 'all', label: 'All (6)' },
              { id: 'male', label: 'KUBERA (3)' },
              { id: 'female', label: 'TARA (3)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterGender(tab.id)}
                className={`hc-press px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filterGender === tab.id
                    ? 'bg-surface text-ink shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        }
      />

      <div className="space-y-8">
        {renderGroup(
          'KUBERA',
          'Direct, structured voices tuned for engineering sprints and exam rigor.',
          'cobalt',
          kuberaList
        )}
        {renderGroup(
          'TARA',
          'Warm, steady voices tuned for clarity, encouragement, and calm focus.',
          'botanical',
          taraList
        )}
      </div>
    </div>
  );
}
