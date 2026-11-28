/**
 * Persistent Memory Storage for HumanCentric AI
 * Persists memories, tasks, deadlines, and reflections into LocalStorage
 * Preloaded with realistic sample data for an instant rich experience.
 */

const STORAGE_KEYS = {
  MEMORIES: 'humancentric_memories_v1',
  CONVERSATIONS: 'humancentric_conversations_v1',
  SETTINGS: 'humancentric_settings_v1',
  DAILY_PLAN: 'humancentric_daily_plan_v1'
};

// Initial realistic memories for college student
const INITIAL_MEMORIES = [
  {
    id: 'mem_init_1',
    title: 'Attended Machine Learning class on Neural Networks',
    category: 'academics',
    type: 'Class Attended',
    subject: 'Machine Learning',
    status: 'completed',
    priority: 'medium',
    timestamp: new Date(Date.now() - 86400000).toISOString(), // Yesterday
    details: 'Covered backpropagation, gradient descent, and activation functions.',
    originalText: 'Yesterday attended machine learning class and understood backpropagation.'
  },
  {
    id: 'mem_init_2',
    title: 'Completed Blockchain Smart Contract Assignment',
    category: 'assignments',
    type: 'Completed Assignment',
    subject: 'Blockchain',
    status: 'completed',
    priority: 'high',
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    details: 'Deployed Solidity ERC-20 token contract on Sepolia testnet.',
    originalText: 'Completed my blockchain assignment on Solidity.'
  },
  {
    id: 'mem_init_3',
    title: 'Hackathon Project: Built AI Voice Agent Audio Pipeline',
    category: 'projects',
    type: 'Project Progress',
    subject: 'HumanCentric AI',
    status: 'in_progress',
    priority: 'high',
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    details: 'Integrated Web Audio API and SpeechRecognition for real-time memory capture.',
    originalText: 'Worked on hackathon project KUBERA voice pipeline.'
  },
  {
    id: 'mem_init_4',
    title: 'Prepare for Operating Systems Examination',
    category: 'exams',
    type: 'Upcoming Examination',
    subject: 'Operating Systems',
    status: 'pending',
    priority: 'critical',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    timestamp: new Date().toISOString(),
    details: 'Revise virtual memory, paging, thrashing, and semaphores for tomorrow exam.',
    originalText: 'Still need to prepare for tomorrow Operating Systems examination.'
  },
  {
    id: 'mem_init_5',
    title: 'Submit Distributed Systems Lab Record',
    category: 'assignments',
    type: 'Pending Assignment',
    subject: 'Distributed Systems',
    status: 'pending',
    priority: 'high',
    dueDate: new Date(Date.now() + 172800000).toISOString().split('T')[0], // in 2 days
    timestamp: new Date().toISOString(),
    details: 'Complete Raft consensus experiment writeup and graphs.',
    originalText: 'Need to submit Distributed Systems lab record this week.'
  },
  {
    id: 'mem_init_6',
    title: 'Learned Vector Embeddings & Cosine Similarity',
    category: 'learning',
    type: 'Key Concept Learned',
    subject: 'AI / Information Retrieval',
    status: 'completed',
    priority: 'medium',
    timestamp: new Date(Date.now() - 172800000).toISOString(),
    details: 'Learned how high-dimensional vectors index memories for rapid semantic recall.',
    originalText: 'Learned about vector embeddings for semantic search.'
  },
  {
    id: 'mem_init_7',
    title: 'Won 1st Place in College Web3 Hackathon Round 1',
    category: 'achievements',
    type: 'Achievement',
    subject: 'Extracurricular',
    status: 'completed',
    priority: 'high',
    timestamp: new Date(Date.now() - 259200000).toISOString(),
    details: 'Qualified for grand finals with the decentralized storage prototype.',
    originalText: 'Got selected for grand finals in the hackathon!'
  }
];

export const memoryStorage = {
  getMemories() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MEMORIES);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.MEMORIES, JSON.stringify(INITIAL_MEMORIES));
        return INITIAL_MEMORIES;
      }
      return JSON.parse(data);
    } catch (e) {
      console.error("Error reading memories:", e);
      return INITIAL_MEMORIES;
    }
  },

  saveMemories(memories) {
    try {
      localStorage.setItem(STORAGE_KEYS.MEMORIES, JSON.stringify(memories));
    } catch (e) {
      console.error("Error saving memories:", e);
    }
  },

  addMemory(item) {
    const memories = this.getMemories();
    const newItem = {
      ...item,
      id: item.id || 'mem_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
      timestamp: item.timestamp || new Date().toISOString()
    };
    memories.unshift(newItem);
    this.saveMemories(memories);
    return newItem;
  },

  addMultipleMemories(items) {
    const memories = this.getMemories();
    const newItems = items.map(item => ({
      ...item,
      id: item.id || 'mem_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
      timestamp: item.timestamp || new Date().toISOString()
    }));
    const updated = [...newItems, ...memories];
    this.saveMemories(updated);
    return newItems;
  },

  updateMemory(id, updates) {
    const memories = this.getMemories();
    const index = memories.findIndex(m => m.id === id);
    if (index !== -1) {
      memories[index] = { ...memories[index], ...updates };
      this.saveMemories(memories);
      return memories[index];
    }
    return null;
  },

  deleteMemory(id) {
    const memories = this.getMemories().filter(m => m.id !== id);
    this.saveMemories(memories);
    return memories;
  },

  getTodayMemories() {
    const memories = this.getMemories();
    const todayStr = new Date().toISOString().split('T')[0];
    return memories.filter(m => m.timestamp.startsWith(todayStr));
  },

  getTasks() {
    const memories = this.getMemories();
    return memories.filter(m => 
      m.category === 'assignments' || 
      m.category === 'exams' || 
      m.category === 'projects' || 
      m.status === 'pending' || 
      m.status === 'in_progress' || 
      m.status === 'completed'
    );
  },

  getUpcomingDeadlines() {
    const memories = this.getMemories();
    return memories
      .filter(m => m.dueDate && m.status !== 'completed')
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  },

  getSettings() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      const defaults = {
        geminiApiKey: '',
        autoSpeak: true,
        speechRate: 1.0,
        speechPitch: 1.05,
        noiseSuppression: true,
        confidenceThreshold: 0.5,
        preferredAccent: 'en-IN',
        activeAgentId: 'kubera-peer'
      };
      return data ? { ...defaults, ...JSON.parse(data) } : defaults;
    } catch {
      return { autoSpeak: true, speechRate: 1.0, speechPitch: 1.05, activeAgentId: 'kubera-peer' };
    }
  },

  saveSettings(settings) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },

  resetToDefault() {
    localStorage.setItem(STORAGE_KEYS.MEMORIES, JSON.stringify(INITIAL_MEMORIES));
    return INITIAL_MEMORIES;
  }
};
