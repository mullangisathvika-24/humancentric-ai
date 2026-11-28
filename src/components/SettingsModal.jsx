import React, { useState, useEffect } from 'react';
import {
  Volume2,
  Key,
  Mic,
  RefreshCw,
  Check,
  X,
  Sliders,
} from 'lucide-react';
import { voiceService } from '../services/voiceService';
import { memoryStorage } from '../services/memoryStorage';
import { getPersonaById } from '../services/agentPersonas';
import Button from './ui/Button';

export default function SettingsModal({ isOpen, onClose, onResetData }) {
  const [settings, setSettings] = useState(memoryStorage.getSettings());
  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [activeAgentName, setActiveAgentName] = useState('KUBERA');

  useEffect(() => {
    if (isOpen) {
      const available = voiceService.getAvailableVoices();
      setVoices(available);
      if (voiceService.selectedVoice) {
        setSelectedVoiceURI(voiceService.selectedVoice.voiceURI);
      }
      const currentSettings = memoryStorage.getSettings();
      setSettings(currentSettings);
      const persona = getPersonaById(currentSettings.activeAgentId);
      setActiveAgentName(persona?.name || 'KUBERA');
      setConfirmReset(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = () => {
    memoryStorage.saveSettings(settings);
    if (selectedVoiceURI) {
      voiceService.setVoice(selectedVoiceURI);
    }
    voiceService.voiceRate = settings.speechRate || 1.0;
    voiceService.voicePitch = settings.speechPitch || 1.05;
    voiceService.confidenceThreshold = settings.confidenceThreshold || 0.5;

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 550);
  };

  const handleTestVoice = () => {
    if (selectedVoiceURI) {
      voiceService.setVoice(selectedVoiceURI);
    }
    voiceService.voiceRate = settings.speechRate || 1.0;
    voiceService.voicePitch = settings.speechPitch || 1.05;
    voiceService.speak(
      `Voice calibration confirmed. I'm ${activeAgentName}, your personal voice memory companion.`
    );
  };

  const handleConfirmedReset = () => {
    onResetData();
    setConfirmReset(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-ink/35 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full sm:max-w-lg bg-surface border border-stone rounded-t-3xl sm:rounded-3xl shadow-sheet max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone flex items-center justify-between bg-surface-subtle">
          <div>
            <h2
              id="settings-modal-title"
              className="font-display text-xl font-semibold text-ink"
            >
              Preferences
            </h2>
            <p className="text-xs text-ink-muted">
              Voice synthesis, microphone clarity, and optional AI key
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="hc-press w-9 h-9 rounded-full bg-surface border border-stone flex items-center justify-center text-ink-muted hover:text-ink"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* 1. Voice & Dialect */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="voice-select"
                className="text-sm font-semibold text-ink flex items-center gap-2"
              >
                <Volume2 className="w-4 h-4 text-cobalt" />
                <span>Voice &amp; dialect</span>
              </label>

              <Button
                variant="secondary"
                size="sm"
                onClick={handleTestVoice}
              >
                Test voice
              </Button>
            </div>

            <select
              id="voice-select"
              value={selectedVoiceURI}
              onChange={(e) => setSelectedVoiceURI(e.target.value)}
              className="w-full h-10 bg-surface-subtle border border-stone rounded-xl px-3 text-sm text-ink focus:outline-none focus:border-cobalt"
            >
              {voices.length === 0 ? (
                <option value="">System default voice</option>
              ) : (
                voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))
              )}
            </select>

            <p className="text-xs text-ink-muted">
              Recommended: Indian English (en-IN) or Natural UK voices.
            </p>
          </section>

          {/* 2. Speech Calibration */}
          <section className="pt-5 border-t border-stone space-y-3">
            <div className="text-sm font-semibold text-ink flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cobalt" />
              <span>Speech calibration</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-2xl bg-surface-subtle border border-stone space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="speech-rate" className="font-medium text-ink">
                    Speaking pace
                  </label>
                  <span className="font-mono text-ink-muted">
                    {(settings.speechRate || 1.0).toFixed(2)}×
                  </span>
                </div>
                <input
                  id="speech-rate"
                  type="range"
                  min="0.75"
                  max="1.3"
                  step="0.05"
                  value={settings.speechRate || 1.0}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      speechRate: parseFloat(e.target.value),
                    })
                  }
                  className="w-full accent-cobalt cursor-pointer"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-surface-subtle border border-stone space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="speech-pitch" className="font-medium text-ink">
                    Voice pitch
                  </label>
                  <span className="font-mono text-ink-muted">
                    {(settings.speechPitch || 1.05).toFixed(2)}
                  </span>
                </div>
                <input
                  id="speech-pitch"
                  type="range"
                  min="0.8"
                  max="1.3"
                  step="0.05"
                  value={settings.speechPitch || 1.05}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      speechPitch: parseFloat(e.target.value),
                    })
                  }
                  className="w-full accent-cobalt cursor-pointer"
                />
              </div>
            </div>
          </section>

          {/* 3. Noise & Confidence Gate */}
          <section className="pt-5 border-t border-stone space-y-2.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="confidence-gate"
                className="text-sm font-semibold text-ink flex items-center gap-2"
              >
                <Mic className="w-4 h-4 text-coral" />
                <span>Clarity threshold</span>
              </label>
              <span className="font-mono text-xs font-medium text-ink">
                {(settings.confidenceThreshold || 0.5).toFixed(2)}
              </span>
            </div>

            <p className="text-xs text-ink-muted leading-relaxed">
              When speech recognition confidence falls below this threshold, {activeAgentName} asks you to repeat rather than saving an inaccurate memory.
            </p>

            <input
              id="confidence-gate"
              type="range"
              min="0.3"
              max="0.8"
              step="0.05"
              value={settings.confidenceThreshold || 0.5}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  confidenceThreshold: parseFloat(e.target.value),
                })
              }
              className="w-full accent-coral cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-ink-subtle">
              <span>Permissive (0.30)</span>
              <span>Strict (0.80)</span>
            </div>
          </section>

          {/* 4. Optional Gemini API Key */}
          <section className="pt-5 border-t border-stone space-y-2.5">
            <label
              htmlFor="gemini-key"
              className="text-sm font-semibold text-ink flex items-center gap-2"
            >
              <Key className="w-4 h-4 text-botanical" />
              <span>Google Gemini API key (optional)</span>
            </label>

            <p className="text-xs text-ink-muted leading-relaxed">
              Offline multilingual extraction (English, Tenglish, Hinglish) works automatically. Add a Gemini key only if you want deeper LLM extraction.
            </p>

            <input
              id="gemini-key"
              type="password"
              value={settings.geminiApiKey || ''}
              onChange={(e) =>
                setSettings({ ...settings, geminiApiKey: e.target.value })
              }
              placeholder="AIzaSy…"
              className="w-full h-10 bg-surface-subtle border border-stone rounded-xl px-3.5 text-sm text-ink font-mono placeholder:text-ink-subtle focus:outline-none focus:border-cobalt"
            />
          </section>

          {/* 5. Data Management */}
          <section className="pt-5 border-t border-stone">
            {!confirmReset ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-surface-subtle border border-stone">
                <div>
                  <div className="text-sm font-semibold text-ink">
                    Reset sample memories
                  </div>
                  <p className="text-xs text-ink-muted">
                    Restore the default student memories in localStorage.
                  </p>
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setConfirmReset(true)}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reset data</span>
                </Button>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-coral-soft border border-coral/30 space-y-3 animate-fade-in">
                <p className="text-xs sm:text-sm font-medium text-coral-deep">
                  Replace your current saved memories with the default sample set? This cannot be undone.
                </p>
                <div className="flex items-center justify-end gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setConfirmReset(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="coral"
                    size="sm"
                    onClick={handleConfirmedReset}
                  >
                    Confirm reset
                  </Button>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-stone bg-surface-subtle flex items-center justify-end gap-2.5">
          <Button variant="ghost" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="md" onClick={handleSave}>
            {savedSuccess && <Check className="w-4 h-4" />}
            <span>{savedSuccess ? 'Saved' : 'Save preferences'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
