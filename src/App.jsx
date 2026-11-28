import React, { useState, useEffect } from 'react';
import {
  Mic,
  BookOpen,
  CheckSquare,
  Clock,
  MessageCircleQuestion,
  CalendarDays,
  BarChart2,
  Settings,
  Users,
  MoreHorizontal,
  X,
} from 'lucide-react';
import VoiceCompanion from './components/VoiceCompanion';
import TodayMemories from './components/TodayMemories';
import TaskBoard from './components/TaskBoard';
import UpcomingDeadlines from './components/UpcomingDeadlines';
import AskKubera from './components/AskKubera';
import DailyPlanner from './components/DailyPlanner';
import WeeklyInsights from './components/WeeklyInsights';
import VoiceAgentRoster from './components/VoiceAgentRoster';
import SettingsModal from './components/SettingsModal';
import CompanionChip from './components/ui/CompanionChip';
import { memoryStorage } from './services/memoryStorage';
import { getPersonaById, getDefaultPersona } from './services/agentPersonas';
import { voiceService } from './services/voiceService';

export default function App() {
  const [activeTab, setActiveTab] = useState('companion');
  const [memories, setMemories] = useState([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMobileMoreOpen, setIsMobileMoreOpen] = useState(false);
  const [activePersona, setActivePersona] = useState(getDefaultPersona());

  useEffect(() => {
    const loaded = memoryStorage.getMemories();
    setMemories(loaded);

    const settings = memoryStorage.getSettings();
    if (settings.activeAgentId) {
      const persona = getPersonaById(settings.activeAgentId);
      setActivePersona(persona);
      voiceService.setAgentPersona(persona);
    }
  }, []);

  const handleSelectPersona = (newPersona) => {
    setActivePersona(newPersona);
    const settings = memoryStorage.getSettings();
    memoryStorage.saveSettings({ ...settings, activeAgentId: newPersona.id });
    voiceService.setAgentPersona(newPersona);
  };

  const handleMemorySaved = (newItems) => {
    memoryStorage.addMultipleMemories(newItems);
    setMemories(memoryStorage.getMemories());
  };

  const handleDeleteMemory = (id) => {
    const updated = memoryStorage.deleteMemory(id);
    setMemories(updated);
  };

  const handleToggleTaskStatus = (id) => {
    const target = memories.find((m) => m.id === id);
    if (target) {
      const nextStatus = target.status === 'completed' ? 'pending' : 'completed';
      memoryStorage.updateMemory(id, { status: nextStatus });
      setMemories(memoryStorage.getMemories());
    }
  };

  const handleAddTask = (newTask) => {
    memoryStorage.addMemory(newTask);
    setMemories(memoryStorage.getMemories());
  };

  const handleResetData = () => {
    const reset = memoryStorage.resetToDefault();
    setMemories(reset);
  };

  const pendingCount = memories.filter((m) => m.status === 'pending').length;
  const deadlineCount = memories.filter(
    (m) => (m.dueDate || m.category === 'exams') && m.status !== 'completed'
  ).length;
  const isFemale = activePersona.gender === 'female';
  const companionName = activePersona.name === 'TARA' ? 'TARA' : 'KUBERA';

  const navGroups = [
    {
      label: 'Capture',
      items: [
        { id: 'companion', label: 'Voice Studio', icon: Mic, accentDot: true },
        { id: 'agents', label: 'Companions', icon: Users },
      ],
    },
    {
      label: 'Memory',
      items: [
        { id: 'today', label: 'Daybook', icon: BookOpen, count: memories.length },
        { id: 'tasks', label: 'Tasks', icon: CheckSquare, count: pendingCount },
        {
          id: 'deadlines',
          label: 'Deadlines',
          icon: Clock,
          count: deadlineCount,
          urgent: deadlineCount > 0,
        },
      ],
    },
    {
      label: 'Reflect',
      items: [
        { id: 'ask', label: `Ask ${companionName}`, icon: MessageCircleQuestion },
        { id: 'planner', label: 'Daily Plan', icon: CalendarDays },
        { id: 'insights', label: 'Weekly Review', icon: BarChart2 },
      ],
    },
  ];

  const allNavItems = navGroups.flatMap((g) => g.items);
  const mobilePrimaryIds = ['companion', 'today', 'tasks', 'ask'];
  const mobilePrimaryItems = mobilePrimaryIds
    .map((id) => allNavItems.find((item) => item.id === id))
    .filter(Boolean);
  const mobileOverflowItems = allNavItems.filter(
    (item) => !mobilePrimaryIds.includes(item.id)
  );

  const handleNavigate = (tabId) => {
    setActiveTab(tabId);
    setIsMobileMoreOpen(false);
  };

  const [todayLabel] = useState(() =>
    new Date().toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })
  );

  const activeNavClass = isFemale
    ? 'bg-botanical-soft text-botanical font-semibold border-botanical/20'
    : 'bg-cobalt-soft text-cobalt-deep font-semibold border-cobalt/20';

  const activeIconClass = isFemale ? 'text-botanical' : 'text-cobalt';

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col lg:flex-row font-sans">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 shrink-0 bg-surface-subtle border-r border-stone sticky top-0 h-screen">
        {/* Brand Identity */}
        <div className="px-5 pt-6 pb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleNavigate('companion')}
            className="flex items-center gap-2.5 text-left group focus-visible:outline-none"
          >
            <span className="w-8 h-8 rounded-xl bg-ink text-canvas flex items-center justify-center relative shrink-0 shadow-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-coral" />
            </span>
            <div>
              <div className="font-display text-lg font-semibold tracking-tight text-ink leading-none">
                HumanCentric
              </div>
              <div className="text-[11px] text-ink-muted mt-0.5">
                Personal memory studio
              </div>
            </div>
          </button>
        </div>

        {/* Companion Identity Indicator (Single Roster Entry Point) */}
        <div className="px-4 pb-4">
          <CompanionChip
            persona={activePersona}
            isActiveView={activeTab === 'agents'}
            onClick={() => handleNavigate('agents')}
          />
        </div>

        {/* Grouped Navigation */}
        <nav
          aria-label="Primary Workspace Navigation"
          className="flex-1 overflow-y-auto px-3 py-1 space-y-5"
        >
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="px-3 mb-1.5 text-[11px] font-semibold text-ink-subtle tracking-wide">
                {group.label}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      className={`hc-press w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-sm border transition-colors ${
                        isActive
                          ? activeNavClass
                          : 'text-ink-muted hover:text-ink hover:bg-surface-muted/70 border-transparent'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? activeIconClass : 'text-ink-subtle'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>

                      {item.accentDot && (
                        <span
                          className="w-2 h-2 rounded-full bg-coral shrink-0"
                          title="Voice capture"
                        />
                      )}

                      {item.count !== undefined && item.count > 0 && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-medium shrink-0 ${
                            item.urgent
                              ? 'bg-coral-soft text-coral-deep'
                              : isActive
                              ? 'bg-surface text-ink border border-stone'
                              : 'bg-surface-muted text-ink-muted'
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer: Local Status & Single Settings Trigger */}
        <div className="p-4 border-t border-stone space-y-2.5 bg-surface-subtle">
          <div className="flex items-center justify-between px-1 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-botanical" aria-hidden="true" />
              <span>{memories.length} memories</span>
            </span>
            <span className="font-mono text-[11px] text-ink-subtle">{todayLabel}</span>
          </div>

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="hc-press w-full flex items-center justify-between px-3 py-2 rounded-xl bg-surface border border-stone hover:border-stone-strong text-sm font-medium text-ink"
          >
            <span className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-ink-muted" />
              <span>Settings</span>
            </span>
            <span className="text-[11px] text-ink-subtle">Voice &amp; AI</span>
          </button>
        </div>
      </aside>

      {/* Tablet & Mobile Top Header (< lg) */}
      <header className="lg:hidden sticky top-0 z-30 bg-canvas/95 backdrop-blur-sm border-b border-stone">
        <div className="px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleNavigate('companion')}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="w-7 h-7 rounded-lg bg-ink flex items-center justify-center shrink-0">
              <span className="w-2 h-2 rounded-full bg-coral" />
            </span>
            <span className="font-display text-base font-semibold tracking-tight text-ink">
              HumanCentric
            </span>
          </button>

          <div className="flex items-center gap-2">
            <CompanionChip
              compact
              persona={activePersona}
              isActiveView={activeTab === 'agents'}
              onClick={() => handleNavigate('agents')}
            />

            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              aria-label="Open settings"
              className="hc-press w-9 h-9 rounded-full bg-surface border border-stone flex items-center justify-center text-ink-muted hover:text-ink"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tablet Navigation Strip (md to lg) */}
        <nav
          aria-label="Tablet Navigation"
          className="hidden md:flex items-center gap-1 px-6 pb-2.5 overflow-x-auto no-scrollbar"
        >
          {allNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`hc-press flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs whitespace-nowrap border transition-colors ${
                  isActive
                    ? activeNavClass
                    : 'text-ink-muted hover:text-ink hover:bg-surface-muted border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {item.count !== undefined && item.count > 0 && (
                  <span className="font-mono text-[10px] opacity-80">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Workspace Stage */}
      <main className="flex-1 min-w-0 pb-24 md:pb-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-9">
          {activeTab === 'companion' && (
            <VoiceCompanion
              onMemorySaved={handleMemorySaved}
              memories={memories}
              activePersona={activePersona}
              onOpenRoster={() => handleNavigate('agents')}
            />
          )}

          {activeTab === 'agents' && (
            <VoiceAgentRoster
              activePersona={activePersona}
              onSelectPersona={handleSelectPersona}
            />
          )}

          {activeTab === 'today' && (
            <TodayMemories
              memories={memories}
              onDeleteMemory={handleDeleteMemory}
            />
          )}

          {activeTab === 'tasks' && (
            <TaskBoard
              memories={memories}
              onToggleStatus={handleToggleTaskStatus}
              onAddTask={handleAddTask}
            />
          )}

          {activeTab === 'deadlines' && (
            <UpcomingDeadlines
              memories={memories}
              onCompleteTask={handleToggleTaskStatus}
            />
          )}

          {activeTab === 'ask' && (
            <AskKubera memories={memories} activePersona={activePersona} />
          )}

          {activeTab === 'planner' && (
            <DailyPlanner
              memories={memories}
              onTaskStatusToggle={handleToggleTaskStatus}
              activePersona={activePersona}
            />
          )}

          {activeTab === 'insights' && (
            <WeeklyInsights
              memories={memories}
              activePersona={activePersona}
            />
          )}
        </div>
      </main>

      {/* Mobile Overflow Sheet (< md) */}
      {isMobileMoreOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex items-end bg-ink/30 backdrop-blur-[2px]">
          <div
            className="absolute inset-0"
            onClick={() => setIsMobileMoreOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-full bg-surface border-t border-stone rounded-t-3xl p-5 pb-24 shadow-sheet animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">
                  More spaces
                </h2>
                <p className="text-xs text-ink-muted">
                  Jump to companions, deadlines, plans, and insights
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMoreOpen(false)}
                aria-label="Close navigation menu"
                className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center text-ink-muted"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {mobileOverflowItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`hc-press flex items-center justify-between p-3.5 rounded-2xl border text-left ${
                      isActive
                        ? activeNavClass
                        : 'bg-surface-subtle border-stone text-ink'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 text-sm font-medium">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.count !== undefined && item.count > 0 && (
                      <span className="font-mono text-xs px-1.5 py-0.5 rounded-full bg-surface border border-stone">
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation (< md) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-surface/95 backdrop-blur-md border-t border-stone px-2 py-1.5"
      >
        <div className="grid grid-cols-5 gap-1">
          {mobilePrimaryItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`hc-press flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium min-h-[48px] ${
                  isActive
                    ? isFemale
                      ? 'text-botanical bg-botanical-soft/70'
                      : 'text-cobalt bg-cobalt-soft/70'
                    : 'text-ink-muted'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="truncate max-w-full px-1">{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setIsMobileMoreOpen((prev) => !prev)}
            className={`hc-press flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium min-h-[48px] ${
              isMobileMoreOpen ||
              mobileOverflowItems.some((item) => item.id === activeTab)
                ? isFemale
                  ? 'text-botanical bg-botanical-soft/70'
                  : 'text-cobalt bg-cobalt-soft/70'
                : 'text-ink-muted'
            }`}
          >
            <MoreHorizontal className="w-4 h-4 mb-0.5" />
            <span>More</span>
          </button>
        </div>
      </nav>

      {/* Settings Preferences Sheet */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onResetData={handleResetData}
      />
    </div>
  );
}
