# HumanCentric AI – Powered by KUBERA

> **Tagline:** *Your day, remembered. Your tomorrow, smarter.*

**HumanCentric AI** is a modern, responsive, AI-powered web application featuring **KUBERA**, an intelligent personal AI voice memory companion tailored for college students to track academic milestones, classes, assignments, hackathon projects, and exam schedules without tedious manual note-taking.

---

## 🌟 Key Capabilities & Features

### 1. Step-by-Step Voice Interaction Flow
- **Step 1: Welcoming Greeting**:
  - Greeted immediately with KUBERA's natural voice:
    > *"Hey! Welcome back. I'm KUBERA, your personal AI memory companion. How was your day? Tell me what happened, and I'll make sure the important things are remembered."*
  - Dedicated "Listen to Greeting" audio button.
- **Step 2: Voice-Based Conversation**:
  - Prominent pulsating radial microphone orb with live frequency waveform visualizer via Web Audio API `AnalyserNode`.
  - Speech-to-text recognition with real-time transcript streaming.
  - Interactive transcript editor allowing manual adjustments before final submission.
  - Built-in one-click student demo scenarios (Academic Day, Tenglish, Hinglish, Ambient Noise).
- **Step 3: Intelligent Memory Extraction**:
  - Automatically categorizes speech into:
    - 🎓 **Academics** (Lectures, subjects, labs attended)
    - 📝 **Completed & Pending Assignments**
    - 💻 **Project & Hackathon Progress**
    - ⏳ **Upcoming Deadlines & Examinations**
    - 💡 **Key Concepts Learned**
    - 🏆 **Achievements & Challenges**
- **Step 4: Confirmation & Permanent Persistence**:
  - KUBERA speaks voice confirmation:
    > *"That sounds like a productive day! I've remembered your machine learning class, your completed blockchain assignment, and your hackathon progress. I've also added exam preparation to your pending tasks."*
  - Interactive item review cards with edit/delete controls before saving.
  - Celebratory confetti on confirmation.
- **Step 5: Ask KUBERA – Memory Retrieval**:
  - Voice-enabled or text search over verified memories.
  - Natural answers to queries such as:
    - *"What did I study yesterday?"*
    - *"Which assignments are still pending?"*
    - *"What progress did I make on my hackathon project?"*
    - *"What deadlines are approaching?"*
    - *"What did I learn last week?"*
  - **Zero Hallucination Guarantee:** Displays verified source memories and timestamps directly from the database.
- **Step 6: Personalized Daily Planning**:
  - Analyzes pending tasks, upcoming exams, and deadlines to generate an optimized time-blocked daily schedule (Morning, Afternoon, Evening, Night).
  - Plays KUBERA's morning audio briefing aloud.
  - Interactive task completion toggles.
- **Step 7: Weekly Progress Reflection**:
  - Metrics on completed activities, finished assignments, pending tasks, and achievements.
  - KUBERA's weekly audio reflection:
    > *"You had a productive week! You completed four assignments and made good progress on your project. Let's focus on your remaining tasks next week."*

---

## 🌐 Real-World Robustness: Accents, Noise & Mixed Languages

1. **Background Noise Suppression**:
   - Hardware-level `noiseSuppression`, `echoCancellation`, and `autoGainControl` via `getUserMedia`.
   - Transcription confidence monitoring. When confidence drops below threshold or speech is garbled, KUBERA politely asks:
     > *"Sorry, I couldn't hear that clearly. Could you please repeat the last part?"*
2. **Different Accents & Academic Terminology**:
   - Optimized for Indian English (`en-IN`), US, UK, and Australian accents.
   - Broad vocabulary coverage for academic terms: Neural Networks, Blockchain, Raft consensus, Solildity, Paging, Semaphores, DSA, DBMS, Viva, etc.
3. **Mixed Language Understanding (Tenglish & Hinglish)**:
   - Built-in multilingual parser that recognizes mixed student speech, e.g.:
     - **Telugu Mixed (Tenglish):** *"Today Java class attend chesanu, assignment complete cheyyali, and tomorrow project review undi."*
     - **Hindi Mixed (Hinglish):** *"Aaj Data Structures class attend kiya, hackathon project pe kaam kiya, aur kal compiler design ka test prepare karna hai."*
   - Normalizes, structures, and outputs clear English summaries while preserving original context.

---

## 🛠️ Technology Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS, Lucide Icons, Canvas Confetti
- **Voice Synthesis & Recognition:** Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`), Web SpeechSynthesis API
- **Audio Processing:** Web Audio API (`AudioContext`, `AnalyserNode`, `MediaStreamAudioSourceNode`)
- **Intelligence Engine:** Built-in multilingual extraction NLP engine + optional Google Gemini API support
- **Storage:** LocalStorage with structured schemas, preloaded with realistic student test data

---

## 🚀 Running the Application

The application is running live:
- At Vercel:https://humancentric-ai-smoky.vercel.app/

