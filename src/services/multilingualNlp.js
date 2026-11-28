/**
 * Multilingual NLP & Memory Extraction Engine for KUBERA
 * Supports:
 * - Pure English & Indian English Academic Terminology
 * - Tenglish (Telugu + English code-mixing)
 * - Hinglish (Hindi + English code-mixing)
 * - Background noise detection & confidence-aware clarification
 */

// Common Telugu marker words in student code-mixing
const TELUGU_MARKERS = [
  { pattern: /\b(attend chesanu|chesanu|ayipoyindi|complete chesa|chaduvukunna|vellanu)\b/i, meaning: 'completed/attended' },
  { pattern: /\b(cheyyali|chadavali|rayali|submit cheyyali|prepare avvali)\b/i, meaning: 'need to do/pending' },
  { pattern: /\b(undi|unayi|undhi)\b/i, meaning: 'is scheduled / pending' },
  { pattern: /\b(repu|eroju|ninna|monday|tuesday|wednesday)\b/i, meaning: 'temporal' },
  { pattern: /\b(project review|exam|assignment|class)\b/i, meaning: 'academic entity' },
];

// Common Hindi marker words in student code-mixing
const HINDI_MARKERS = [
  { pattern: /\b(attend kiya|padha|khatam ho gaya|kar liya|gaya tha|complete kiya)\b/i, meaning: 'completed/attended' },
  { pattern: /\b(karna hai|baaki hai|dena hai|padhna hai|prepare karna hai|banaana hai)\b/i, meaning: 'need to do/pending' },
  { pattern: /\b(hai|hoga|hogi)\b/i, meaning: 'is scheduled' },
  { pattern: /\b(aaj|kal|parso)\b/i, meaning: 'temporal' }
];

export function detectLanguages(text) {
  const detected = ['English'];
  let isTeluguMixed = false;
  let isHindiMixed = false;

  for (const item of TELUGU_MARKERS) {
    if (item.pattern.test(text)) {
      isTeluguMixed = true;
      break;
    }
  }

  for (const item of HINDI_MARKERS) {
    if (item.pattern.test(text)) {
      isHindiMixed = true;
      break;
    }
  }

  if (isTeluguMixed) detected.push('Telugu (Tenglish)');
  if (isHindiMixed) detected.push('Hindi (Hinglish)');

  return {
    languages: detected,
    isCodeMixed: isTeluguMixed || isHindiMixed,
    primaryMix: isTeluguMixed ? 'Telugu' : isHindiMixed ? 'Hindi' : 'English'
  };
}

/**
 * Normalizes mixed language sentences into English equivalents for clear tracking
 */
export function translateMixedSpeech(text) {
  let translated = text;

  // Telugu phrases translation
  translated = translated
    .replace(/\battend chesanu\b/gi, 'attended')
    .replace(/\bcomplete chesa\b/gi, 'completed')
    .replace(/\bcomplete cheyyali\b/gi, 'need to complete')
    .replace(/\bprepare avvali\b/gi, 'need to prepare')
    .replace(/\bchadavali\b/gi, 'need to study')
    .replace(/\brayali\b/gi, 'need to write')
    .replace(/\bsubmit cheyyali\b/gi, 'need to submit')
    .replace(/\brepu\b/gi, 'tomorrow')
    .replace(/\beroju\b/gi, 'today')
    .replace(/\bninna\b/gi, 'yesterday')
    .replace(/\bundi\b/gi, 'is scheduled')
    .replace(/\bayipoyindi\b/gi, 'is completed');

  // Hindi phrases translation
  translated = translated
    .replace(/\battend kiya\b/gi, 'attended')
    .replace(/\bkar liya\b/gi, 'completed')
    .replace(/\bkhatam ho gaya\b/gi, 'finished')
    .replace(/\bkarna hai\b/gi, 'need to do')
    .replace(/\bbaaki hai\b/gi, 'is pending')
    .replace(/\bprepare karna hai\b/gi, 'need to prepare')
    .replace(/\bdena hai\b/gi, 'need to give/submit')
    .replace(/\bpadhna hai\b/gi, 'need to study')
    .replace(/\baaj\b/gi, 'today')
    .replace(/\bkal\b/gi, 'tomorrow');

  return translated;
}

/**
 * Intelligent entity and memory extraction from conversation transcript
 */
export function extractMemoriesFromText(text, confidence = 0.95) {
  // Check for noise or inaudible speech
  if (confidence < 0.45 || !text || text.trim().length < 5) {
    return {
      needsClarification: true,
      clarificationPrompt: "Sorry, I couldn't hear that clearly. Could you please repeat the last part?",
      items: [],
      summary: ''
    };
  }

  const { isCodeMixed, primaryMix, languages } = detectLanguages(text);
  const normalizedText = translateMixedSpeech(text);

  const items = [];
  const now = new Date();
  const dateStr = now.toISOString();

  // Split clauses by punctuation, conjunctions
  const clauses = normalizedText.split(/[,;.]|\band\b|\balso\b|\bplus\b|\bthen\b/gi)
    .map(c => c.trim())
    .filter(c => c.length > 3);

  for (const rawClause of clauses) {
    const clause = rawClause.toLowerCase();

    // 1. Classes & Academics attended
    if (clause.match(/\b(attended|attended class|went to|class|lecture|lab)\b/i) && !clause.match(/tomorrow|next week|need to|pending/i)) {
      let title = rawClause;
      // Extract subject name
      const subjectMatch = rawClause.match(/(machine learning|blockchain|data structures|algorithms|ai|java|python|operating systems|dbms|compiler design|web dev|cloud|math|physics|cn|computer networks|embedded systems|chemistry|robotics)/i);
      const subject = subjectMatch ? subjectMatch[0] : 'Academic';
      items.push({
        id: 'mem_' + Math.random().toString(36).substring(2, 9),
        title: rawClause.replace(/^(today|yesterday|i)\s+/i, '').trim(),
        category: 'academics',
        type: 'Class Attended',
        subject: subject,
        status: 'completed',
        priority: 'medium',
        timestamp: dateStr,
        details: `Attended ${subject} lecture/session.`,
        originalText: rawClause,
        confidence: confidence
      });
      continue;
    }

    // 2. Completed Assignments or Tasks
    if (clause.match(/\b(completed|finished|submitted|done with|solved)\b/i) && clause.match(/assignment|homework|lab record|project|report|quiz|exercise/i)) {
      items.push({
        id: 'mem_' + Math.random().toString(36).substring(2, 9),
        title: rawClause.replace(/^(today|yesterday|i)\s+/i, '').trim(),
        category: 'assignments',
        type: 'Completed Assignment',
        status: 'completed',
        priority: 'high',
        timestamp: dateStr,
        details: 'Assignment marked as completed.',
        originalText: rawClause,
        confidence: confidence
      });
      continue;
    }

    // 3. Pending Assignments or Tasks to complete
    if (clause.match(/\b(need to complete|pending|still need to|have to finish|need to submit|yet to do|cheyyali|karna hai|baaki hai)\b/i) && clause.match(/assignment|homework|lab|report|task/i)) {
      items.push({
        id: 'mem_' + Math.random().toString(36).substring(2, 9),
        title: rawClause.replace(/^(today|i|still)\s+/i, '').trim(),
        category: 'assignments',
        type: 'Pending Assignment',
        status: 'pending',
        priority: 'high',
        dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // default tomorrow
        timestamp: dateStr,
        details: 'Assignment pending submission.',
        originalText: rawClause,
        confidence: confidence
      });
      continue;
    }

    // 4. Exams & Preparation
    if (clause.match(/\b(exam|examination|test|midterm|quiz|viva|review)\b/i)) {
      const isTomorrow = clause.match(/tomorrow|repu|kal/i);
      const isPending = clause.match(/need to prepare|still need to|prepare|study for|preparation/i);
      items.push({
        id: 'mem_' + Math.random().toString(36).substring(2, 9),
        title: rawClause.replace(/^(today|i|still)\s+/i, '').trim(),
        category: 'exams',
        type: isTomorrow ? 'Upcoming Examination' : 'Exam Preparation',
        status: isPending ? 'pending' : 'in_progress',
        priority: 'critical',
        dueDate: isTomorrow ? new Date(Date.now() + 86400000).toISOString().split('T')[0] : new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
        timestamp: dateStr,
        details: isTomorrow ? 'High priority exam review required before tomorrow.' : 'Exam preparation tracking.',
        originalText: rawClause,
        confidence: confidence
      });
      continue;
    }

    // 5. Hackathon & Projects
    if (clause.match(/\b(hackathon|project|repo|github|build|coded|working on|app|website|model)\b/i)) {
      items.push({
        id: 'mem_' + Math.random().toString(36).substring(2, 9),
        title: rawClause.replace(/^(today|i)\s+/i, '').trim(),
        category: 'projects',
        type: 'Project Progress',
        status: 'in_progress',
        priority: 'high',
        timestamp: dateStr,
        details: 'Progress recorded on student project/hackathon.',
        originalText: rawClause,
        confidence: confidence
      });
      continue;
    }

    // 6. Learning & Concepts
    if (clause.match(/\b(learned|understood|explored|read about|discovered|figured out)\b/i)) {
      items.push({
        id: 'mem_' + Math.random().toString(36).substring(2, 9),
        title: rawClause.replace(/^(today|i)\s+/i, '').trim(),
        category: 'learning',
        type: 'Key Concept Learned',
        status: 'completed',
        priority: 'medium',
        timestamp: dateStr,
        details: 'Academic knowledge retained.',
        originalText: rawClause,
        confidence: confidence
      });
      continue;
    }

    // 7. Challenges & Blockers
    if (clause.match(/\b(struggled|difficult|bug|error|could not|hard|stuck|blocker|confused)\b/i)) {
      items.push({
        id: 'mem_' + Math.random().toString(36).substring(2, 9),
        title: rawClause.replace(/^(today|i)\s+/i, '').trim(),
        category: 'challenges',
        type: 'Challenge / Blocker',
        status: 'in_progress',
        priority: 'high',
        timestamp: dateStr,
        details: 'Recorded challenge to review or get assistance on.',
        originalText: rawClause,
        confidence: confidence
      });
      continue;
    }

    // 8. Achievements
    if (clause.match(/\b(won|selected|cleared|certificate|solved|achievement|proud|ranked|published)\b/i)) {
      items.push({
        id: 'mem_' + Math.random().toString(36).substring(2, 9),
        title: rawClause.replace(/^(today|i)\s+/i, '').trim(),
        category: 'achievements',
        type: 'Achievement',
        status: 'completed',
        priority: 'high',
        timestamp: dateStr,
        details: 'Special accomplishment recorded.',
        originalText: rawClause,
        confidence: confidence
      });
      continue;
    }

    // General academic or activity fallback if it has substance
    if (rawClause.length > 10) {
      items.push({
        id: 'mem_' + Math.random().toString(36).substring(2, 9),
        title: rawClause,
        category: 'academics',
        type: 'Activity Log',
        status: 'completed',
        priority: 'medium',
        timestamp: dateStr,
        details: 'General daily activity recorded by KUBERA.',
        originalText: rawClause,
        confidence: confidence
      });
    }
  }

  // Synthesize KUBERA voice response confirmation
  const completedList = items.filter(i => i.status === 'completed').map(i => i.title);
  const pendingList = items.filter(i => i.status === 'pending').map(i => i.title);
  const projectList = items.filter(i => i.category === 'projects').map(i => i.title);

  let voiceResponse = "";
  if (isCodeMixed) {
    voiceResponse = `Got it! I detected you spoke in ${languages.join(' & ')}. Here is what I organized: `;
  } else {
    voiceResponse = "That sounds like a productive day! ";
  }

  const parts = [];
  if (completedList.length > 0) {
    parts.push(`I've remembered your ${completedList.slice(0, 2).join(' and ')}`);
  }
  if (projectList.length > 0) {
    parts.push(`your ${projectList[0]}`);
  }
  if (pendingList.length > 0) {
    parts.push(`I've also added ${pendingList[0]} to your pending tasks`);
  }

  if (parts.length > 0) {
    voiceResponse += parts.join(', ') + '.';
  } else {
    voiceResponse += "I've structured your memories and added them to your dashboard.";
  }

  return {
    needsClarification: false,
    isCodeMixed,
    languages,
    items,
    voiceResponse,
    normalizedText
  };
}
