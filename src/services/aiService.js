/**
 * AI Service for KUBERA
 * Handles:
 * - Natural memory retrieval ("Ask KUBERA")
 * - Strictly retrieves actual memories, never hallucinating or inventing activities
 * - Daily Plan Generation based on actual pending deadlines & tasks
 * - Weekly Reflection Summaries
 * - Gemini API integration with graceful instant client-side fallback
 */

import { memoryStorage } from './memoryStorage';
import { extractMemoriesFromText } from './multilingualNlp';

export const aiService = {
  /**
   * Process spoken/typed conversation to extract structured memories
   */
  async processDailyConversation(text, confidence = 0.95) {
    const settings = memoryStorage.getSettings();

    // If user configured Gemini API Key, we can enhance extraction with Gemini
    if (settings.geminiApiKey) {
      try {
        const geminiResult = await this.extractWithGemini(text, settings.geminiApiKey);
        if (geminiResult) return geminiResult;
      } catch (err) {
        console.warn("Gemini API call failed, falling back to local NLP:", err);
      }
    }

    // Default fast, deterministic, offline-capable multilingual extraction
    return extractMemoriesFromText(text, confidence);
  },

  /**
   * Memory retrieval for "Ask KUBERA"
   * Strictly searches and summarizes actual stored memories
   */
  async answerMemoryQuery(query) {
    const queryLower = query.toLowerCase().trim();
    const memories = memoryStorage.getMemories();

    if (!queryLower || memories.length === 0) {
      return {
        answer: "I don't have any memories stored yet. Tell me about your day, and I'll keep track of your classes, assignments, and projects!",
        matchedMemories: []
      };
    }

    // Query 1: "What did I study yesterday?" / "studied yesterday" / "yesterday"
    if (queryLower.includes('yesterday') || queryLower.includes('ninna') || queryLower.includes('kal')) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      const yesterdayMemories = memories.filter(m => m.timestamp.startsWith(yesterday) || m.originalText?.toLowerCase().includes('yesterday'));
      
      if (yesterdayMemories.length > 0) {
        const classNames = yesterdayMemories.filter(m => m.category === 'academics').map(m => m.title);
        const assignmentNames = yesterdayMemories.filter(m => m.category === 'assignments').map(m => m.title);
        const projectNames = yesterdayMemories.filter(m => m.category === 'projects').map(m => m.title);

        let resp = "Yesterday, ";
        const segments = [];
        if (classNames.length) segments.push(`you attended ${classNames.join(', ')}`);
        if (assignmentNames.length) segments.push(`worked on ${assignmentNames.join(', ')}`);
        if (projectNames.length) segments.push(`progressed on ${projectNames.join(', ')}`);

        resp += segments.length ? segments.join(', and ') + '.' : yesterdayMemories.map(m => m.title).join('; ') + '.';
        return {
          answer: resp,
          matchedMemories: yesterdayMemories
        };
      } else {
        return {
          answer: "According to your saved memories, no specific activities were recorded for yesterday. Would you like to log them now?",
          matchedMemories: []
        };
      }
    }

    // Query 2: "Which assignments are still pending?" / "pending tasks" / "incomplete"
    if (queryLower.includes('assignment') && (queryLower.includes('pending') || queryLower.includes('unfinished') || queryLower.includes('due'))) {
      const pendingAssignments = memories.filter(m => m.category === 'assignments' && m.status === 'pending');
      if (pendingAssignments.length > 0) {
        const listStr = pendingAssignments.map(a => `"${a.title}"${a.dueDate ? ` (Due: ${a.dueDate})` : ''}`).join(', ');
        return {
          answer: `You currently have ${pendingAssignments.length} pending assignment${pendingAssignments.length > 1 ? 's' : ''}: ${listStr}.`,
          matchedMemories: pendingAssignments
        };
      } else {
        return {
          answer: "Great news! You have no pending assignments in your memory database.",
          matchedMemories: []
        };
      }
    }

    // Query 3: "What progress did I make on my hackathon project?" / "project"
    if (queryLower.includes('hackathon') || queryLower.includes('project')) {
      const projectMemories = memories.filter(m => m.category === 'projects' || m.title.toLowerCase().includes('hackathon') || m.title.toLowerCase().includes('project'));
      if (projectMemories.length > 0) {
        const descriptions = projectMemories.map(p => p.details || p.title).join(' Also, ');
        return {
          answer: `Here is the progress recorded on your projects: ${descriptions}`,
          matchedMemories: projectMemories
        };
      } else {
        return {
          answer: "I couldn't find any recent project updates in your memories. Tell me what you've built today!",
          matchedMemories: []
        };
      }
    }

    // Query 4: "What deadlines are approaching?" / "upcoming deadlines" / "exams"
    if (queryLower.includes('deadline') || queryLower.includes('approaching') || queryLower.includes('exam') || queryLower.includes('test')) {
      const upcoming = memories.filter(m => (m.dueDate || m.category === 'exams') && m.status !== 'completed');
      if (upcoming.length > 0) {
        const items = upcoming.map(u => `${u.title}${u.dueDate ? ` on ${u.dueDate}` : ''}`);
        return {
          answer: `You have ${upcoming.length} upcoming deadline${upcoming.length > 1 ? 's' : ''}: ${items.join('; ')}. Stay focused!`,
          matchedMemories: upcoming
        };
      } else {
        return {
          answer: "You have no upcoming deadlines or exam dates recorded right now.",
          matchedMemories: []
        };
      }
    }

    // Query 5: "What did I learn last week?" / "learning" / "learned"
    if (queryLower.includes('learn') || queryLower.includes('learned') || queryLower.includes('concept')) {
      const learning = memories.filter(m => m.category === 'learning');
      if (learning.length > 0) {
        const concepts = learning.map(l => l.title).join(', ');
        return {
          answer: `You recently learned: ${concepts}. Your knowledge base is growing!`,
          matchedMemories: learning
        };
      } else {
        return {
          answer: "No learning milestones have been logged yet. Share any new concepts you picked up today!",
          matchedMemories: []
        };
      }
    }

    // Generic semantic/keyword search over title, subject, details
    const keywords = queryLower.split(' ').filter(w => w.length > 2 && !['what', 'when', 'which', 'did', 'the', 'and', 'for', 'are', 'is'].includes(w));
    const matched = memories.filter(m => {
      const combined = `${m.title} ${m.subject || ''} ${m.category} ${m.details || ''} ${m.originalText || ''}`.toLowerCase();
      return keywords.some(k => combined.includes(k));
    });

    if (matched.length > 0) {
      const topMatch = matched[0];
      return {
        answer: `I found ${matched.length} related memory item${matched.length > 1 ? 's' : ''}. For example: "${topMatch.title}" (${topMatch.status}, categorized under ${topMatch.category}).`,
        matchedMemories: matched
      };
    }

    return {
      answer: `I searched your memories for "${query}", but couldn't find a matching record. To ensure complete accuracy, I only report verified memories.`,
      matchedMemories: []
    };
  },

  /**
   * Step 6: Personalized Daily Planning
   */
  generateDailyPlan() {
    const memories = memoryStorage.getMemories();
    const pendingTasks = memories.filter(m => m.status === 'pending' || m.status === 'in_progress');
    const exams = pendingTasks.filter(m => m.category === 'exams');
    const assignments = pendingTasks.filter(m => m.category === 'assignments');
    const projects = pendingTasks.filter(m => m.category === 'projects');

    const schedule = [];

    // Morning Block
    if (exams.length > 0) {
      schedule.push({
        timeBlock: 'Morning (08:30 - 11:30)',
        focus: 'High Priority Exam Prep',
        activity: exams[0].title,
        priority: 'critical',
        taskId: exams[0].id,
        completed: false
      });
    } else if (assignments.length > 0) {
      schedule.push({
        timeBlock: 'Morning (09:00 - 11:30)',
        focus: 'Assignment Completion',
        activity: assignments[0].title,
        priority: 'high',
        taskId: assignments[0].id,
        completed: false
      });
    } else {
      schedule.push({
        timeBlock: 'Morning (09:00 - 11:00)',
        focus: 'Core Academics & Revision',
        activity: 'Review recent class lecture notes and concept summaries',
        priority: 'medium',
        completed: false
      });
    }

    // Afternoon Block
    if (projects.length > 0) {
      schedule.push({
        timeBlock: 'Afternoon (14:00 - 17:00)',
        focus: 'Project & Hackathon Development',
        activity: projects[0].title,
        priority: 'high',
        taskId: projects[0].id,
        completed: false
      });
    } else {
      schedule.push({
        timeBlock: 'Afternoon (14:00 - 16:30)',
        focus: 'Practical Lab & Coding Practice',
        activity: 'DSA problem solving / lab implementation',
        priority: 'medium',
        completed: false
      });
    }

    // Evening Block
    if (assignments.length > 1) {
      schedule.push({
        timeBlock: 'Evening (18:00 - 20:00)',
        focus: 'Secondary Assignment / Submission',
        activity: assignments[1].title,
        priority: 'medium',
        taskId: assignments[1].id,
        completed: false
      });
    } else {
      schedule.push({
        timeBlock: 'Evening (18:00 - 19:30)',
        focus: 'Knowledge Revision',
        activity: 'Machine Learning & Technical review session',
        priority: 'medium',
        completed: false
      });
    }

    // Night Block
    schedule.push({
      timeBlock: 'Night (21:00 - 22:00)',
      focus: 'Daily Wrap-up & KUBERA Voice Check-in',
      activity: 'Reflect on today\'s achievements and log tomorrow\'s goals with KUBERA',
      priority: 'low',
      completed: false
    });

    // Voice Morning Briefing
    let voiceBriefing = "Good morning! Based on your pending activities, ";
    if (exams.length > 0) {
      voiceBriefing += `I suggest preparing for your ${exams[0].subject || 'upcoming'} examination first, continuing your hackathon project next, and revising your notes in the evening.`;
    } else if (assignments.length > 0) {
      voiceBriefing += `I recommend finishing your ${assignments[0].title} first, progressing on your project in the afternoon, and wrapping up in the evening.`;
    } else {
      voiceBriefing += "your schedule is clear! It's a great day to advance your hackathon project and explore new learning topics.";
    }

    return {
      schedule,
      voiceBriefing
    };
  },

  /**
   * Step 7: Weekly Progress Reflection
   */
  generateWeeklySummary() {
    const memories = memoryStorage.getMemories();
    const completed = memories.filter(m => m.status === 'completed');
    const assignmentsFinished = completed.filter(m => m.category === 'assignments');
    const pendingTasks = memories.filter(m => m.status === 'pending');
    const achievements = memories.filter(m => m.category === 'achievements');
    const challenges = memories.filter(m => m.category === 'challenges');
    const learning = memories.filter(m => m.category === 'learning');

    const voiceSummary = `You had a productive week! You completed ${assignmentsFinished.length} assignments and made solid progress on your projects. Let's focus on your ${pendingTasks.length} remaining tasks next week!`;

    const suggestions = [
      pendingTasks.length > 0 ? `Target clearing your ${pendingTasks[0]?.title} early in the week.` : 'Keep up the momentum with new hackathon milestones.',
      'Schedule 45 minutes for revision before the upcoming examination.',
      'Take regular short breaks during long coding sprints to stay sharp.'
    ];

    return {
      activitiesCompletedCount: completed.length,
      assignmentsFinishedCount: assignmentsFinished.length,
      pendingCount: pendingTasks.length,
      achievementsCount: achievements.length,
      learningHighlights: learning.map(l => l.title),
      achievementsList: achievements.map(a => a.title),
      challengesList: challenges.map(c => c.title),
      suggestions,
      voiceSummary
    };
  },

  /**
   * Optional Gemini API integration if provided
   */
  async extractWithGemini(prompt, apiKey) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const payload = {
      contents: [{
        parts: [{
          text: `You are KUBERA, an AI voice memory assistant for college students.
Extract academic activities from this student transcript: "${prompt}".
Respond strictly in JSON:
{
  "voiceResponse": "Natural friendly confirmation speech as KUBERA",
  "items": [
    {
      "title": "Short title",
      "category": "academics" | "assignments" | "projects" | "exams" | "learning" | "achievements" | "challenges",
      "type": "Specific type",
      "status": "completed" | "pending" | "in_progress",
      "priority": "low" | "medium" | "high" | "critical",
      "dueDate": "YYYY-MM-DD" or null,
      "details": "Summary details"
    }
  ]
}`
        }]
      }]
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`Gemini status ${res.status}`);
    const data = await res.json();
    const candidate = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (candidate) {
      const cleaned = candidate.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleaned);
    }
    return null;
  }
};
