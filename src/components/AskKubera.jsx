import React, { useState } from 'react';
import {
  Search,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  CornerDownLeft,
  ShieldCheck,
  BookOpen,
  X,
} from 'lucide-react';
import { voiceService } from '../services/voiceService';
import { aiService } from '../services/aiService';
import PageHeader from './ui/PageHeader';
import Button from './ui/Button';
import Badge from './ui/Badge';
import EmptyState from './ui/EmptyState';
import { getCategoryMeta, getStatusLabel } from '../utils/categoryMeta';

export default function AskKubera({ memories = [], activePersona }) {
  const [query, setQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speakingId, setSpeakingId] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [askNotice, setAskNotice] = useState(null);

  const agentName = activePersona?.name || 'KUBERA';
  const isFemale = activePersona?.gender === 'female';

  const suggestedQuestions = [
    { label: "Yesterday's classes", text: 'What did I study yesterday?' },
    { label: 'Pending assignments', text: 'Which assignments are still pending?' },
    { label: 'Hackathon progress', text: 'What progress did I make on my hackathon project?' },
    { label: 'Upcoming deadlines', text: 'What deadlines are approaching?' },
    { label: 'Recent learnings', text: 'What did I learn last week?' },
  ];

  const speakResponse = (entryId, text) => {
    if (!text) return;
    if (speakingId === entryId) {
      voiceService.stopSpeaking();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(entryId);
    voiceService.speak(text, {
      onStart: () => setSpeakingId(entryId),
      onEnd: () => setSpeakingId(null),
      onError: () => setSpeakingId(null),
    });
  };

  const handleSearch = async (textToQuery = query) => {
    const trimmed = textToQuery?.trim();
    if (!trimmed) return;

    setLoading(true);
    setAskNotice(null);

    try {
      const result = await aiService.answerMemoryQuery(trimmed);
      const entryId = `qa_${Date.now()}`;
      const newEntry = {
        id: entryId,
        question: trimmed,
        answer: result.answer,
        matchedMemories: result.matchedMemories || [],
        askedAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setHistory((prev) => [newEntry, ...prev]);

      if (result.answer) {
        speakResponse(entryId, result.answer);
      }
    } catch {
      setAskNotice(
        'Could not retrieve memories right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceQuery = () => {
    if (isListening) {
      voiceService.stopListening();
      setIsListening(false);
      return;
    }

    setAskNotice(null);
    voiceService.startListening({
      onTranscriptChange: ({ fullText }) => setQuery(fullText),
      onFinal: (text) => {
        setQuery(text);
        setIsListening(false);
        handleSearch(text);
      },
      onError: (err) => {
        setIsListening(false);
        setAskNotice(err);
      },
    });

    setIsListening(true);
  };

  return (
    <div className="space-y-7 animate-fade-in">
      <PageHeader
        eyebrow="Grounded recall"
        title={`Ask ${agentName}`}
        description={`Search your ${memories.length} saved memories by voice or text. ${agentName} quotes only verified records from your daybook.`}
        actions={
          <Badge tone="botanical">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified memory lookup
          </Badge>
        }
      />

      {/* Unified Query Desk */}
      <div className="hc-surface rounded-3xl p-4 sm:p-5 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
          className="flex items-center gap-2 bg-surface-subtle border border-stone rounded-2xl p-1.5 focus-within:border-cobalt transition-colors"
        >
          <Search className="w-4 h-4 text-ink-subtle ml-3 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask about a lecture, pending assignment, exam date, or project…"
            aria-label={`Ask ${agentName} a question`}
            className="flex-1 min-w-0 bg-transparent text-sm text-ink placeholder:text-ink-subtle focus:outline-none px-2 py-2"
          />

          <button
            type="button"
            onClick={handleVoiceQuery}
            aria-label={isListening ? 'Stop voice query' : 'Ask by voice'}
            title={isListening ? 'Stop listening' : 'Ask by voice'}
            className={`hc-press w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              isListening
                ? 'bg-coral text-white recording-indicator'
                : 'bg-surface border border-stone text-ink-muted hover:text-ink'
            }`}
          >
            {isListening ? (
              <MicOff className="w-4 h-4" />
            ) : (
              <Mic className="w-4 h-4" />
            )}
          </button>

          <Button
            type="submit"
            variant={isFemale ? 'botanical' : 'primary'}
            size="md"
            disabled={loading || !query.trim()}
            className="rounded-xl shrink-0"
          >
            <span>{loading ? 'Searching…' : 'Ask'}</span>
            <CornerDownLeft className="w-3.5 h-3.5" />
          </Button>
        </form>

        {askNotice && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-coral-soft border border-coral/30 text-xs text-coral-deep flex items-center justify-between gap-2"
          >
            <span>{askNotice}</span>
            <button
              type="button"
              onClick={() => setAskNotice(null)}
              aria-label="Dismiss error"
              className="p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-ink-subtle mr-1">Try asking:</span>
          {suggestedQuestions.map((sq) => (
            <button
              key={sq.text}
              type="button"
              onClick={() => {
                setQuery(sq.text);
                handleSearch(sq.text);
              }}
              className="hc-press px-3 py-1 rounded-full text-xs font-medium bg-surface-muted/70 hover:bg-surface-muted border border-stone text-ink-muted hover:text-ink transition-colors"
            >
              {sq.label}
            </button>
          ))}
        </div>
      </div>

      {/* Answers & Grounded Memory Citations */}
      {history.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={`What would you like ${agentName} to recall?`}
          description="Pick one of the prompts above or ask in your own words. Every answer cites the exact saved entries it found."
        />
      ) : (
        <div className="space-y-5">
          {history.map((entry, idx) => {
            const isSpeakingThis = speakingId === entry.id;
            return (
              <article
                key={entry.id}
                className={`hc-surface rounded-3xl p-5 sm:p-6 space-y-4 animate-fade-in ${
                  idx > 0 ? 'opacity-90' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone">
                  <div>
                    <div className="text-xs text-ink-muted">You asked</div>
                    <h2 className="font-display text-lg font-semibold text-ink mt-0.5">
                      “{entry.question}”
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-ink-subtle">
                      {entry.askedAt}
                    </span>
                    <Button
                      variant={isSpeakingThis ? 'coral' : 'secondary'}
                      size="sm"
                      onClick={() => speakResponse(entry.id, entry.answer)}
                    >
                      {isSpeakingThis ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5" />
                          <span>Stop</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Listen</span>
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center font-display font-semibold text-sm text-white shrink-0 mt-0.5 ${
                      isFemale ? 'bg-botanical' : 'bg-cobalt'
                    }`}
                    aria-hidden="true"
                  >
                    {agentName.charAt(0)}
                  </div>
                  <p className="text-[15px] text-ink leading-relaxed">
                    {entry.answer}
                  </p>
                </div>

                {entry.matchedMemories.length > 0 && (
                  <div className="pt-3 border-t border-stone space-y-2.5">
                    <div className="text-xs font-medium text-ink-muted">
                      Sources from your daybook ({entry.matchedMemories.length})
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {entry.matchedMemories.map((item, citeIdx) => {
                        const meta = getCategoryMeta(item.category);
                        return (
                          <div
                            key={item.id}
                            className="p-3.5 rounded-2xl bg-surface-subtle border border-stone space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${meta.pillClass}`}
                              >
                                <span className="font-mono">[{citeIdx + 1}]</span>
                                <span>{meta.label}</span>
                              </span>
                              <span className="font-mono text-[11px] text-ink-subtle">
                                {item.timestamp?.split('T')[0]}
                              </span>
                            </div>
                            <div className="text-sm font-semibold text-ink leading-snug">
                              {item.title}
                            </div>
                            {item.details && (
                              <p className="text-xs text-ink-muted line-clamp-2">
                                {item.details}
                              </p>
                            )}
                            <div className="text-[11px] text-ink-subtle">
                              {getStatusLabel(item.status)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
