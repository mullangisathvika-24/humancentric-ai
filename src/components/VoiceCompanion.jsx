import React, { useState } from 'react';
import {
  Mic,
  Square,
  Volume2,
  VolumeX,
  Clock,
  AlertCircle,
  RefreshCw,
  Send,
  Check,
  Trash2,
  Edit3,
  Keyboard,
  X,
  AudioWaveform,
  AlertTriangle,
  Globe,
  ChevronDown,
  ArrowRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { voiceService } from '../services/voiceService';
import { aiService } from '../services/aiService';
import Button from './ui/Button';
import Badge from './ui/Badge';
import { getCategoryMeta, getStatusLabel } from '../utils/categoryMeta';

function getGreetingByHour() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function VoiceCompanion({
  onMemorySaved,
  memories = [],
  activePersona,
  onOpenRoster,
}) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimText, setInterimText] = useState('');
  const [visualizerBars, setVisualizerBars] = useState(new Array(24).fill(6));
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [extractedData, setExtractedData] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [noiseWarning, setNoiseWarning] = useState(null);
  const [statusNotice, setStatusNotice] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);
  const [showSamples, setShowSamples] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en-IN');

  const agentName = activePersona?.name || 'KUBERA';
  const isFemale = activePersona?.gender === 'female';
  const welcomeMessage =
    activePersona?.welcomeMessage ||
    "Hey! Welcome back. I'm KUBERA, your personal AI memory companion. How was your day? Tell me what happened, and I'll make sure the important things are remembered.";

  const pendingTasksCount = memories.filter((m) => m.status === 'pending').length;
  const upcomingCount = memories.filter(
    (m) => (m.dueDate || m.category === 'exams') && m.status !== 'completed'
  ).length;
  const recentMemories = memories.slice(0, 2);

  const languages = [
    { code: 'en-IN', label: 'English (India)' },
    { code: 'en-US', label: 'English (US)' },
    { code: 'en-GB', label: 'English (UK)' },
    { code: 'te-IN', label: 'Telugu (తెలుగు)' },
    { code: 'hi-IN', label: 'Hindi (हिंदी)' },
  ];

  const presets = [
    {
      title: 'Academic & Hackathon Day',
      tag: 'English',
      text: "Today I attended a machine learning class, completed my blockchain assignment, and worked on my hackathon project. I still need to prepare for tomorrow's examination.",
    },
    {
      title: 'Tenglish (Telugu + English)',
      tag: 'Code-mixed',
      text: 'Today Java class attend chesanu, assignment complete cheyyali, and tomorrow project review undi.',
    },
    {
      title: 'Hinglish (Hindi + English)',
      tag: 'Code-mixed',
      text: 'Aaj Data Structures class attend kiya, hackathon project pe kaam kiya, aur kal compiler design ka test prepare karna hai.',
    },
    {
      title: 'Ambient Noise Simulation',
      tag: 'Low confidence',
      text: 'Uh... ml... class... mumble...',
      forceConfidence: 0.35,
    },
  ];

  const handleLanguageChange = (langCode) => {
    setSelectedLanguage(langCode);
    voiceService.setRecognitionLanguage(langCode);
  };

  const handleStartListening = () => {
    setNoiseWarning(null);
    setStatusNotice(null);
    setExtractedData(null);
    setInterimText('');
    setTranscript('');

    voiceService.setRecognitionLanguage(selectedLanguage);

    voiceService.startListening({
      onTranscriptChange: ({ fullText, interim }) => {
        setTranscript(fullText);
        setInterimText(interim);
      },
      onFinal: (finalText, conf) => {
        setTranscript(finalText);
        setInterimText('');
        setIsListening(false);
        processSpokenText(finalText, conf);
      },
      onError: (errMsg) => {
        setIsListening(false);
        setStatusNotice(errMsg);
      },
      onNoiseDetected: ({ message }) => {
        setNoiseWarning(message);
        voiceService.speak(message, {
          onStart: () => setIsSpeaking(true),
          onEnd: () => setIsSpeaking(false),
        });
      },
      onVisualizerData: (dataArray, avg) => {
        setVolumeLevel(avg);
        const sampled = [];
        const step = Math.floor(dataArray.length / 24) || 1;
        for (let i = 0; i < 24; i++) {
          sampled.push(Math.max(6, (dataArray[i * step] / 255) * 48));
        }
        setVisualizerBars(sampled);
      },
    });

    setIsListening(true);
  };

  const handleStopListening = () => {
    voiceService.stopListening();
    setIsListening(false);
  };

  const processSpokenText = async (text, conf = 0.95) => {
    if (!text || text.trim().length === 0) return;
    setIsProcessing(true);
    setNoiseWarning(null);
    setStatusNotice(null);

    const result = await aiService.processDailyConversation(text, conf);
    setIsProcessing(false);

    if (result.needsClarification) {
      setNoiseWarning(result.clarificationPrompt);
      voiceService.speak(result.clarificationPrompt, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
      return;
    }

    setExtractedData(result);

    if (result.voiceResponse) {
      voiceService.speak(result.voiceResponse, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    }
  };

  const toggleGreetingSpeech = () => {
    if (isSpeaking) {
      voiceService.stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    voiceService.speak(welcomeMessage, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleSaveConfirmedMemories = () => {
    if (!extractedData || !extractedData.items || extractedData.items.length === 0) {
      return;
    }

    if (onMemorySaved) {
      onMemorySaved(extractedData.items);
    }

    try {
      confetti({ particleCount: 55, spread: 58, origin: { y: 0.7 } });
    } catch {
      // Confetti is non-critical visual feedback
    }

    const successMsg = `Committed ${extractedData.items.length} items to your permanent memory bank.`;
    voiceService.speak(successMsg, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });

    setExtractedData(null);
    setTranscript('');
    setInterimText('');
    setManualInput('');
  };

  const handleRemoveItem = (index) => {
    const updated = [...extractedData.items];
    updated.splice(index, 1);
    setExtractedData({ ...extractedData, items: updated });
  };

  const handleApplyPreset = (preset) => {
    setTranscript(preset.text);
    setInterimText('');
    processSpokenText(preset.text, preset.forceConfidence || 0.95);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    setTranscript(manualInput);
    processSpokenText(manualInput, 0.95);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Editorial Greeting & Real Context Header */}
      <section className="pb-6 border-b border-stone flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={isFemale ? 'botanical' : 'cobalt'} dot>
              {agentName} · {activePersona?.archetype || 'Voice Companion'}
            </Badge>
            {onOpenRoster && (
              <button
                type="button"
                onClick={onOpenRoster}
                className="text-xs font-medium text-ink-muted hover:text-ink underline decoration-stone-strong underline-offset-4 transition-colors"
              >
                Switch companion
              </button>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink leading-[1.15]">
            {getGreetingByHour()}. Tell {agentName} how your day went.
          </h1>

          <p className="text-sm sm:text-[15px] text-ink-muted leading-relaxed">
            “{welcomeMessage}”
          </p>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end gap-3 shrink-0">
          <Button
            variant={isSpeaking ? 'coral' : 'secondary'}
            size="sm"
            onClick={toggleGreetingSpeech}
          >
            {isSpeaking ? (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span>Stop audio</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-cobalt" />
                <span>Listen to greeting</span>
              </>
            )}
          </Button>

          <div className="flex items-center gap-3 text-xs text-ink-muted">
            <span>
              <strong className="font-semibold text-ink">{pendingTasksCount}</strong> pending
            </span>
            <span className="text-stone-strong">·</span>
            <span>
              <strong className="font-semibold text-ink">{upcomingCount}</strong> upcoming
            </span>
            <span className="text-stone-strong">·</span>
            <span>
              <strong className="font-semibold text-ink">{memories.length}</strong> saved
            </span>
          </div>
        </div>
      </section>

      {/* Notice Banner (Microphone Permissions / Browser Fallbacks) */}
      {statusNotice && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-coral-soft border border-coral/30 text-coral-deep text-sm flex items-start justify-between gap-3 animate-fade-in"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{statusNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            aria-label="Dismiss notice"
            className="p-1 rounded-lg hover:bg-white/60 text-coral-deep"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Asymmetrical Studio Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Tactile Voice Recorder & Transcript (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="hc-surface rounded-3xl p-5 sm:p-7 space-y-5">
            {/* Deck Controls Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    isListening
                      ? 'bg-coral recording-indicator'
                      : isProcessing
                      ? 'bg-cobalt animate-pulse'
                      : isSpeaking
                      ? 'bg-botanical'
                      : 'bg-stone-strong'
                  }`}
                  aria-hidden="true"
                />
                <span className="text-sm font-semibold text-ink">
                  {isListening
                    ? 'Listening to you…'
                    : isProcessing
                    ? 'Organizing your memories…'
                    : isSpeaking
                    ? `${agentName} is speaking…`
                    : 'Voice recorder ready'}
                </span>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-ink-muted bg-surface-subtle border border-stone rounded-full px-3 py-1.5">
                <Globe className="w-3.5 h-3.5 text-ink-subtle" />
                <span className="sr-only">Recognition language</span>
                <select
                  value={selectedLanguage}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  className="bg-transparent text-xs font-medium text-ink focus:outline-none cursor-pointer"
                >
                  {languages.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Real Web Audio API Waveform Well */}
            <div className="rounded-2xl bg-surface-muted/75 border border-stone px-4 py-5">
              <div className="flex items-center justify-between text-xs text-ink-muted mb-3">
                <span>
                  {isListening
                    ? 'Live microphone spectrum'
                    : 'Pauses won’t cut you off — tap Stop when finished'}
                </span>
                {isListening && (
                  <span className="font-mono text-[11px] font-medium text-coral-deep">
                    {Math.round(volumeLevel)} dB
                  </span>
                )}
              </div>

              <div
                className="h-16 flex items-center justify-between gap-1 px-1"
                aria-hidden="true"
              >
                {visualizerBars.map((height, i) => {
                  const activeBarColor =
                    height > 36
                      ? 'bg-coral'
                      : height > 22
                      ? 'bg-cobalt'
                      : 'bg-ink/70';

                  return (
                    <div
                      key={i}
                      className={`w-full rounded-full vu-bar ${
                        isListening ? activeBarColor : 'bg-stone-strong/70'
                      }`}
                      style={{
                        height: isListening ? `${Math.min(56, Math.max(6, height))}px` : '4px',
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Primary Record & Quiet Mode Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={isListening ? handleStopListening : handleStartListening}
                className={`hc-press flex-1 h-12 px-5 rounded-2xl font-medium text-sm flex items-center justify-center gap-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt/40 ${
                  isListening
                    ? 'bg-coral hover:bg-coral-deep text-white shadow-soft'
                    : 'bg-ink hover:bg-ink/90 text-surface shadow-soft'
                }`}
              >
                {isListening ? (
                  <>
                    <Square className="w-4 h-4 fill-current" />
                    <span>Stop &amp; extract memories</span>
                  </>
                ) : (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-coral shrink-0" />
                    <Mic className="w-4 h-4" />
                    <span>Start speaking to {agentName}</span>
                  </>
                )}
              </button>

              <Button
                variant={showTextInput ? 'subtle' : 'secondary'}
                size="lg"
                onClick={() => setShowTextInput((prev) => !prev)}
                className="rounded-2xl h-12"
              >
                <Keyboard className="w-4 h-4 text-ink-muted" />
                <span>{showTextInput ? 'Hide typing' : 'Type instead'}</span>
              </Button>
            </div>

            {/* Acoustic Noise Clarification Warning */}
            {noiseWarning && (
              <div className="p-3.5 rounded-2xl bg-[#FBF3E2] border border-[#E5CFA0] text-[#785312] text-xs sm:text-sm flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B47D1A]" />
                <div>
                  <div className="font-semibold">Couldn’t catch that clearly</div>
                  <p className="mt-0.5 opacity-90">{noiseWarning}</p>
                </div>
              </div>
            )}

            {/* Quiet Mode Text Input */}
            {showTextInput && (
              <form
                onSubmit={handleManualSubmit}
                className="pt-4 border-t border-stone space-y-2.5 animate-fade-in"
              >
                <label
                  htmlFor="quiet-mode-input"
                  className="block text-xs font-medium text-ink-muted"
                >
                  Write your day update (English, Tenglish, or Hinglish)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="quiet-mode-input"
                    type="text"
                    value={manualInput}
                    onChange={(e) => setManualInput(e.target.value)}
                    placeholder="e.g. Attended ML lecture, submitted blockchain lab, tomorrow exam prep..."
                    className="flex-1 bg-surface-subtle border border-stone rounded-xl px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-cobalt"
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={!manualInput.trim() || isProcessing}
                  >
                    <span>Extract</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </form>
            )}

            {/* Live Transcript Paper Sheet */}
            {(transcript || interimText) && (
              <div className="rounded-2xl bg-surface-subtle border border-stone p-4 sm:p-5 space-y-3 animate-fade-in">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-stone">
                  <span className="text-xs font-semibold text-ink-muted">
                    Captured speech
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsEditing((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-cobalt hover:text-cobalt-deep"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{isEditing ? 'Done editing' : 'Edit text'}</span>
                  </button>
                </div>

                {isEditing ? (
                  <div className="space-y-2.5">
                    <textarea
                      value={transcript}
                      onChange={(e) => setTranscript(e.target.value)}
                      rows={3}
                      className="w-full bg-surface border border-stone-strong rounded-xl p-3 text-sm text-ink focus:outline-none focus:border-cobalt leading-relaxed"
                    />
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setIsEditing(false);
                        processSpokenText(transcript, 1.0);
                      }}
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Re-extract memories</span>
                    </Button>
                  </div>
                ) : (
                  <p className="text-sm sm:text-[15px] text-ink leading-relaxed">
                    {transcript}
                    {interimText && (
                      <span className="text-cobalt font-medium"> {interimText}</span>
                    )}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Unobtrusive Demo Scenarios Toggle */}
          <div className="rounded-2xl border border-stone bg-surface-subtle/80 px-4 py-3">
            <button
              type="button"
              onClick={() => setShowSamples((prev) => !prev)}
              className="w-full flex items-center justify-between text-xs font-medium text-ink-muted hover:text-ink"
            >
              <span>Try a sample student conversation (English, Tenglish, Hinglish, or Noise)</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  showSamples ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showSamples && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 pt-3 border-t border-stone animate-fade-in">
                {presets.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className="hc-press text-left p-3 rounded-xl bg-surface border border-stone hover:border-cobalt/40 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-semibold text-ink">
                        {preset.title}
                      </span>
                      <span className="text-[11px] text-ink-muted bg-surface-muted px-2 py-0.5 rounded-full">
                        {preset.tag}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted line-clamp-2">
                      “{preset.text}”
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Staged Review & Recent Context (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="hc-surface rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-stone">
              <h2 className="font-display text-lg font-semibold text-ink">
                Ready to save
              </h2>
              {extractedData?.items?.length > 0 && (
                <Badge tone="botanical">
                  {extractedData.items.length} item{extractedData.items.length > 1 ? 's' : ''}
                </Badge>
              )}
            </div>

            {isProcessing ? (
              <div className="py-14 text-center space-y-2.5 text-ink-muted">
                <RefreshCw className="w-5 h-5 animate-spin mx-auto text-cobalt" />
                <p className="text-sm font-medium text-ink">
                  Structuring your update…
                </p>
                <p className="text-xs text-ink-muted">
                  Detecting classes, assignments, projects, and deadlines.
                </p>
              </div>
            ) : extractedData?.items && extractedData.items.length > 0 ? (
              <div className="space-y-4 animate-fade-in">
                {extractedData.voiceResponse && (
                  <div className="p-3.5 rounded-2xl bg-surface-muted/70 border border-stone text-sm text-ink leading-relaxed">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted mb-1">
                      <Volume2 className="w-3.5 h-3.5 text-cobalt" />
                      <span>{agentName} says</span>
                    </div>
                    <p className="italic">“{extractedData.voiceResponse}”</p>
                  </div>
                )}

                <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                  {extractedData.items.map((item, idx) => {
                    const meta = getCategoryMeta(item.category);
                    return (
                      <div
                        key={item.id || idx}
                        className="p-3.5 rounded-2xl bg-surface-subtle border border-stone flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border ${meta.pillClass}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`}
                              />
                              {item.type || meta.label}
                            </span>
                            <span className="text-xs text-ink-muted">
                              {getStatusLabel(item.status)}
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

                          {item.dueDate && (
                            <div className="inline-flex items-center gap-1 font-mono text-[11px] text-coral-deep pt-0.5">
                              <Clock className="w-3 h-3" />
                              <span>Due {item.dueDate}</span>
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          aria-label="Remove staged memory"
                          title="Remove item"
                          className="p-1.5 rounded-lg text-ink-subtle hover:text-coral-deep hover:bg-coral-soft transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <Button
                  variant="botanical"
                  size="lg"
                  onClick={handleSaveConfirmedMemories}
                  className="w-full rounded-2xl"
                >
                  <Check className="w-4 h-4" />
                  <span>Save to memory daybook</span>
                </Button>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="py-8 text-center space-y-2.5">
                  <div className="w-11 h-11 rounded-2xl bg-surface-muted border border-stone mx-auto flex items-center justify-center text-ink-muted">
                    <AudioWaveform className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-medium text-ink">
                    Nothing staged yet
                  </p>
                  <p className="text-xs text-ink-muted max-w-xs mx-auto leading-relaxed">
                    Speak naturally about lectures, assignments, projects, or exams. Everything appears here for review before saving.
                  </p>
                </div>

                {recentMemories.length > 0 && (
                  <div className="pt-4 border-t border-stone space-y-2.5">
                    <div className="text-xs font-medium text-ink-muted">
                      Latest in your daybook
                    </div>
                    {recentMemories.map((item) => {
                      const meta = getCategoryMeta(item.category);
                      return (
                        <div
                          key={item.id}
                          className="p-3 rounded-xl bg-surface-subtle border border-stone/80 flex items-start gap-2.5"
                        >
                          <span
                            className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${meta.dotClass}`}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-medium text-ink truncate">
                              {item.title}
                            </div>
                            <div className="text-[11px] text-ink-muted">
                              {meta.label} · {getStatusLabel(item.status)}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
