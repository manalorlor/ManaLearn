import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, RotateCcw, Send, Square, Trash2, Volume2, VolumeX } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { createTokenPacer, sendVoiceCommandStream } from '../services/aiService';
import { Course } from '../types/lms';

const VOICE_COMMAND_EXAMPLES = [
  'Read this lesson aloud',
  'Next lesson',
  'Previous lesson',
  'Repeat that explanation',
  'Open my Excel course',
  'Open CodeLab',
  'Give me a quiz',
  'Show my learning progress',
  'Save my progress',
  'Explain the SUM function',
  'Make the explanation simpler',
  'Stop reading',
];

function stripWakePhrase(raw: string): string {
  return raw
    .trim()
    .replace(/^(hey|hi|ok|okay|hello)?\s*(manalearn|manatech)[\s,.:!?-]*/i, '')
    .trim();
}

function findMatchingCourse(courses: Course[], queryText: string): Course | undefined {
  const q = queryText.toLowerCase();
  const keywordMap: { test: RegExp; match: (c: Course) => boolean }[] = [
    { test: /\bexcel\b|\bspreadsheet\b|\bxlookup\b|\bvlookup\b|\bpivot/, match: (c) => c.category === 'Microsoft Excel' },
    { test: /\bword\b|\bdocument\b|\bmail merge\b|\bcv\b|\bresume\b/, match: (c) => c.category === 'Microsoft Word' },
    { test: /\bpowerpoint\b|\bslide\b|\bpresentation\b/, match: (c) => c.category === 'Microsoft PowerPoint' },
    { test: /\bpython\b/, match: (c) => c.id.includes('python') || c.title.toLowerCase().includes('python') },
    { test: /\bsql\b|\bdatabase/, match: (c) => c.id.includes('sql') || c.title.toLowerCase().includes('sql') },
    { test: /\bweb\b|\bhtml\b|\bcss\b|\bjavascript\b|\breact\b/, match: (c) => c.id.includes('web') || c.title.toLowerCase().includes('web') },
    { test: /\bcomputer\b|\bcybersecurity\b|\bwindows\b|\bnetwork/, match: (c) => c.category === 'Computer and Digital Skills' },
    { test: /\bai\b|\bartificial intelligence\b|\bprompt\b|\bmachine learning\b|\brobotics\b/, match: (c) => c.category === 'AI and Emerging Technology' },
  ];

  for (const entry of keywordMap) {
    if (entry.test.test(q)) {
      const found = courses.find(entry.match);
      if (found) return found;
    }
  }
  return courses.find(
    (c) =>
      c.title.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q)
  );
}

export const VoiceLearningView: React.FC = () => {
  const {
    firebaseUser,
    profile,
    courses,
    enrollments,
    selectedCourseId,
    selectedLessonId,
    setSelectedCourseId,
    setSelectedLessonId,
    setActiveView,
    enrollInCourse,
    setLastVisitedLesson,
    toggleLessonBookmark,
    markAiInteraction,
    showToast,
  } = useLms();

  const activeCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];
  const flatLessons = activeCourse.modules.flatMap((m) => m.lessons);
  const activeLessonIdx = Math.max(
    0,
    flatLessons.findIndex((l) => l.id === selectedLessonId)
  );
  const activeLesson = flatLessons[activeLessonIdx] || flatLessons[0];

  const [listening, setListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [muted, setMuted] = useState(false);
  const [continuousMode, setContinuousMode] = useState(false);
  const [speechRate, setSpeechRate] = useState(1.05);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');
  const [typedCommand, setTypedCommand] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [transcriptLog, setTranscriptLog] = useState<
    { id: string; speaker: 'learner' | 'manatech'; text: string; intent?: string; instant?: boolean }[]
  >([
    {
      id: 'voice-welcome',
      speaker: 'manatech',
      text: 'ManaLearn Voice is ready. Tap the microphone and speak naturally, or try any sharp command below.',
    },
  ]);

  const recognitionRef = useRef<any>(null);
  const abortRef = useRef<AbortController | null>(null);
  const pacerRef = useRef<ReturnType<typeof createTokenPacer> | null>(null);
  const lastSpokenRef = useRef<string>(
    'ManaLearn Voice is ready. Tap the microphone or type a command to begin.'
  );
  const logContainerRef = useRef<HTMLDivElement>(null);
  const continuousRef = useRef(continuousMode);
  continuousRef.current = continuousMode;

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [transcriptLog, loading]);

  useEffect(() => {
    if (!ttsSupported) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      if (list.length > 0 && !selectedVoiceURI) {
        const eng =
          list.find((v) => v.lang.startsWith('en') && v.localService) ||
          list.find((v) => v.lang.startsWith('en')) ||
          list[0];
        setSelectedVoiceURI(eng.voiceURI);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      recognitionRef.current?.abort?.();
      pacerRef.current?.stop();
      abortRef.current?.abort();
    };
  }, [ttsSupported]);

  const appendLog = (
    speaker: 'learner' | 'manatech',
    text: string,
    intent?: string,
    instant?: boolean
  ) => {
    setTranscriptLog((prev) => [
      ...prev,
      { id: `${speaker}-${Date.now()}-${Math.random()}`, speaker, text, intent, instant },
    ]);
  };

  const speakText = (text: string, options?: { allowAutoListen?: boolean; rateOverride?: number }) => {
    lastSpokenRef.current = text;
    if (!ttsSupported || muted) return;
    window.speechSynthesis.cancel();
    const cleanSpeech = text.replace(/[*_`#]/g, '').replace(/\s+/g, ' ').trim();
    const utterance = new SpeechSynthesisUtterance(cleanSpeech);
    utterance.rate = options?.rateOverride ?? speechRate;
    const chosen = voices.find((v) => v.voiceURI === selectedVoiceURI);
    if (chosen) utterance.voice = chosen;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => {
      setSpeaking(false);
      if (options?.allowAutoListen && continuousRef.current && speechSupported) {
        setTimeout(() => startListening(), 250);
      }
    };
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (ttsSupported) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const cancelAiRequest = () => {
    pacerRef.current?.stop();
    pacerRef.current = null;
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
  };

  const openCourseCleanly = async (match: Course) => {
    const firstLessonId = match.modules[0]?.lessons[0]?.id || '';
    if (firebaseUser) {
      await enrollInCourse(match.id);
    } else {
      setSelectedCourseId(match.id);
      if (firstLessonId) setSelectedLessonId(firstLessonId);
      setActiveView('course-player');
    }
  };

  const tryInstantCommand = async (rawCommand: string): Promise<boolean> => {
    const normalized = stripWakePhrase(rawCommand).toLowerCase().replace(/[.!?]+$/g, '').trim();
    if (!normalized) return false;

    // 1. Stop reading / audio
    if (
      /^(stop|stop reading|stop speaking|stop audio|be quiet|quiet|silence|pause reading)$/.test(normalized) ||
      normalized.includes('stop reading') ||
      normalized.includes('stop speaking')
    ) {
      stopSpeaking();
      appendLog('manatech', 'Audio playback stopped.', 'stop_reading', true);
      return true;
    }

    // 2. Repeat last explanation
    if (
      /^(repeat|repeat that|repeat explanation|repeat that explanation|say that again|pardon)$/.test(normalized)
    ) {
      const replay = lastSpokenRef.current || 'There is nothing recent to repeat yet.';
      appendLog('manatech', replay, 'repeat', true);
      speakText(replay, { allowAutoListen: true });
      return true;
    }

    // 3. Speed adjustments
    if (/\b(slow down|speak slower|slower)\b/.test(normalized)) {
      const nextRate = Math.max(0.7, Number((speechRate - 0.15).toFixed(2)));
      setSpeechRate(nextRate);
      const reply = `Slowing down playback speed to ${nextRate}x.`;
      appendLog('manatech', reply, 'slow_down', true);
      speakText(reply, { allowAutoListen: true, rateOverride: nextRate });
      return true;
    }

    if (/\b(speed up|speak faster|faster)\b/.test(normalized)) {
      const nextRate = Math.min(1.4, Number((speechRate + 0.15).toFixed(2)));
      setSpeechRate(nextRate);
      const reply = `Increasing playback speed to ${nextRate}x.`;
      appendLog('manatech', reply, 'speed_up', true);
      speakText(reply, { allowAutoListen: true, rateOverride: nextRate });
      return true;
    }

    // 4. Read active lesson aloud
    if (/\b(read this lesson|read lesson|read aloud|read it aloud)\b/.test(normalized)) {
      const lessonSpeech = `${activeLesson.title}. ${activeLesson.content.replace(/\n+/g, ' ')}`.slice(0, 1400);
      appendLog('manatech', `Reading aloud: ${activeLesson.title}`, 'read_lesson', true);
      speakText(lessonSpeech, { allowAutoListen: false });
      return true;
    }

    // 5. Next / Previous Lesson
    if (/^(go to )?(the )?(next lesson|next)$/.test(normalized) || normalized.includes('next lesson')) {
      if (activeLessonIdx < flatLessons.length - 1) {
        const next = flatLessons[activeLessonIdx + 1];
        setSelectedLessonId(next.id);
        if (firebaseUser) void setLastVisitedLesson(activeCourse.id, next.id);
        const reply = `Moving to the next lesson: ${next.title}.`;
        appendLog('manatech', reply, 'next_lesson', true);
        speakText(reply, { allowAutoListen: true });
      } else {
        const reply = `You are already on the final lesson of ${activeCourse.title}.`;
        appendLog('manatech', reply, 'next_lesson', true);
        speakText(reply, { allowAutoListen: true });
      }
      return true;
    }

    if (
      /^(go to )?(the )?(previous lesson|last lesson|go back|previous)$/.test(normalized) ||
      normalized.includes('previous lesson')
    ) {
      if (activeLessonIdx > 0) {
        const prev = flatLessons[activeLessonIdx - 1];
        setSelectedLessonId(prev.id);
        if (firebaseUser) void setLastVisitedLesson(activeCourse.id, prev.id);
        const reply = `Going back to: ${prev.title}.`;
        appendLog('manatech', reply, 'prev_lesson', true);
        speakText(reply, { allowAutoListen: true });
      } else {
        const reply = `You are on the first lesson of ${activeCourse.title}.`;
        appendLog('manatech', reply, 'prev_lesson', true);
        speakText(reply, { allowAutoListen: true });
      }
      return true;
    }

    // 6. Save progress / bookmark
    if (/\b(save my progress|save progress|bookmark this lesson|bookmark lesson)\b/.test(normalized)) {
      if (firebaseUser) {
        await setLastVisitedLesson(activeCourse.id, activeLesson.id);
        if (normalized.includes('bookmark')) {
          await toggleLessonBookmark(activeCourse.id, activeLesson.id);
        }
        const reply = `Saved your checkpoint at ${activeLesson.title} in ${activeCourse.title}.`;
        appendLog('manatech', reply, 'save_progress', true);
        speakText(reply, { allowAutoListen: true });
      } else {
        const reply = `Please sign in with Google first so I can save your progress to your ManaLearn profile.`;
        appendLog('manatech', reply, 'save_progress', true);
        speakText(reply, { allowAutoListen: true });
      }
      return true;
    }

    // 7. Show progress / dashboard
    if (/\b(show my learning progress|show my progress|show progress|my progress|how am i doing|open dashboard)\b/.test(normalized)) {
      const completedCount = enrollments.reduce((acc, e) => acc + e.completedLessons.length, 0);
      const reply = firebaseUser
        ? `You are enrolled in ${enrollments.length} course${enrollments.length === 1 ? '' : 's'}, with ${completedCount} completed lesson${completedCount === 1 ? '' : 's'} and ${profile?.xp || 0} XP. Opening your dashboard.`
        : `Opening your learning dashboard. Sign in anytime to track XP, streaks, and completed courses.`;
      appendLog('manatech', reply, 'show_progress', true);
      speakText(reply, { allowAutoListen: false });
      setActiveView('dashboard');
      return true;
    }

    // 8. Quiz shortcut
    if (/\b(give me a quiz|start a quiz|start quiz|take a quiz|open quiz|open assessments)\b/.test(normalized)) {
      const reply = `Opening assessments so you can test your skills on ${activeCourse.title}.`;
      appendLog('manatech', reply, 'give_quiz', true);
      speakText(reply, { allowAutoListen: false });
      setActiveView('assessments');
      return true;
    }

    // 9. CodeLab & Office Labs shortcuts
    if (/\b(open codelab|start coding|practice coding|coding lab)\b/.test(normalized)) {
      const reply = 'Opening ManaLearn CodeLab.';
      appendLog('manatech', reply, 'start_practice', true);
      speakText(reply, { allowAutoListen: false });
      setActiveView('codelab');
      return true;
    }

    if (/\b(open office lab|office labs|practice excel|excel lab|word lab|powerpoint lab)\b/.test(normalized)) {
      const reply = 'Opening Microsoft Office Practice Labs.';
      appendLog('manatech', reply, 'start_practice', true);
      speakText(reply, { allowAutoListen: false });
      setActiveView('office-labs');
      return true;
    }

    // 10. Open specific course
    if (/^(open|launch|start|switch to|go to)\b/.test(normalized)) {
      const match = findMatchingCourse(courses, normalized);
      if (match) {
        const reply = `Opening ${match.title}.`;
        appendLog('manatech', reply, 'open_course', true);
        speakText(reply, { allowAutoListen: false });
        await openCourseCleanly(match);
        return true;
      }
    }

    return false;
  };

  const executeVoiceTranscript = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean) return;

    if (loading) {
      cancelAiRequest();
    }

    setError('');
    setInterimTranscript('');
    appendLog('learner', clean);

    const handledInstantly = await tryInstantCommand(clean);
    if (handledInstantly) return;

    const strippedPrompt = stripWakePhrase(clean) || clean;
    setLoading(true);
    const controller = new AbortController();
    abortRef.current = controller;

    const replyId = `manatech-${Date.now()}-${Math.random()}`;
    setTranscriptLog((prev) => [
      ...prev,
      { id: replyId, speaker: 'manatech', text: '', intent: 'thinking', instant: false },
    ]);

    pacerRef.current?.stop();
    const pacer = createTokenPacer((visibleText) => {
      setTranscriptLog((prev) =>
        prev.map((item) => (item.id === replyId ? { ...item, text: visibleText } : item))
      );
    });
    pacerRef.current = pacer;

    try {
      const progressSummary = `${enrollments.length} enrolled courses, current course ${activeCourse.title}`;
      const res = await sendVoiceCommandStream(
        {
          transcript: strippedPrompt,
          currentCourse: activeCourse.title,
          currentLesson: activeLesson.title,
          lessonExcerpt: activeLesson.content.slice(0, 450),
          progressSummary,
          simplerMode: strippedPrompt.toLowerCase().includes('simpler'),
        },
        {
          signal: controller.signal,
          onStart: (intent) => {
            setTranscriptLog((prev) =>
              prev.map((item) => (item.id === replyId ? { ...item, intent } : item))
            );
          },
          onDelta: (chunk) => {
            pacer.push(chunk);
          },
        }
      );

      pacer.flush();
      setTranscriptLog((prev) =>
        prev.map((item) =>
          item.id === replyId
            ? { ...item, intent: res.intent, text: res.spokenResponse }
            : item
        )
      );
      if (res.spokenResponse) {
        speakText(res.spokenResponse, { allowAutoListen: true });
      }
      markAiInteraction();

      if (res.intent === 'give_quiz') {
        setActiveView('assessments');
      }
    } catch (err) {
      pacer.stop();
      setTranscriptLog((prev) => prev.filter((item) => !(item.id === replyId && !item.text.trim())));
      if (!controller.signal.aborted) {
        const msg = err instanceof Error ? err.message : 'Unable to process voice command.';
        setError(msg);
        showToast('error', 'Voice Assistant Error', msg);
      }
    } finally {
      pacer.stop();
      if (pacerRef.current === pacer) pacerRef.current = null;
      abortRef.current = null;
      setLoading(false);
    }
  };

  const startListening = () => {
    setError('');
    setInterimTranscript('');
    if (!speechSupported) {
      const msg = 'Live browser speech recognition is unavailable here. Use the command input or quick commands.';
      setError(msg);
      showToast('error', 'Speech Recognition Unavailable', msg);
      return;
    }

    stopSpeaking();
    try {
      recognitionRef.current?.abort?.();
    } catch {
      // ignore prior instance abort
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SpeechRec();
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    let finalFired = false;

    rec.onstart = () => setListening(true);
    rec.onend = () => {
      setListening(false);
      setInterimTranscript('');
    };
    rec.onerror = (ev: any) => {
      setListening(false);
      setInterimTranscript('');
      if (ev.error !== 'aborted' && ev.error !== 'no-speech') {
        const msg = `Microphone notice: ${ev.error || 'Permission denied or unavailable'}. You can type commands anytime.`;
        setError(msg);
        showToast('error', 'Microphone Error', msg);
      }
    };
    rec.onresult = (ev: any) => {
      let interim = '';
      let finalText = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const result = ev.results[i];
        const txt = result[0]?.transcript || '';
        if (result.isFinal) finalText += txt;
        else interim += txt;
      }
      if (interim) setInterimTranscript(interim.trim());
      if (finalText.trim() && !finalFired) {
        finalFired = true;
        setInterimTranscript('');
        rec.stop();
        void executeVoiceTranscript(finalText.trim());
      }
    };

    recognitionRef.current = rec;
    rec.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
    setInterimTranscript('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            ManaLearn Voice Learning
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Powered by MANATECH · Instant hands-free course commands, live transcription, and crisp spoken AI tutoring.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer">
            <input
              type="checkbox"
              checked={continuousMode}
              onChange={(e) => setContinuousMode(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>Hands-Free Loop</span>
          </label>

          <button
            onClick={() => {
              if (muted) setMuted(false);
              else {
                setMuted(true);
                stopSpeaking();
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg"
          >
            {muted ? <VolumeX className="w-4 h-4 text-red-600" /> : <Volume2 className="w-4 h-4 text-blue-700 dark:text-blue-400" />}
            <span>{muted ? 'Muted' : 'Audio On'}</span>
          </button>

          {voices.length > 0 && (
            <select
              aria-label="Select voice"
              value={selectedVoiceURI}
              onChange={(e) => setSelectedVoiceURI(e.target.value)}
              className="px-2.5 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg max-w-[180px]"
            >
              {voices.slice(0, 12).map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          )}

          <label className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2 tabular-nums">
            <span>Speed ({speechRate}x)</span>
            <input
              type="range"
              min="0.7"
              max="1.4"
              step="0.05"
              value={speechRate}
              onChange={(e) => setSpeechRate(Number(e.target.value))}
              className="w-20"
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Mic & Sharp Controls */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col items-center text-center space-y-5">
          <button
            onClick={listening ? stopListening : startListening}
            aria-label={listening ? 'Stop listening' : 'Start listening'}
            className={`w-24 h-24 rounded-full flex items-center justify-center transition-transform active:scale-95 ${
              listening
                ? 'bg-red-600 text-white shadow-lg ring-4 ring-red-200 dark:ring-red-900/50'
                : 'bg-blue-700 hover:bg-blue-800 text-white shadow-md'
            }`}
          >
            {listening ? <MicOff className="w-9 h-9" /> : <Mic className="w-9 h-9" />}
          </button>

          <div>
            <div className="font-display font-bold text-base text-slate-900 dark:text-white">
              {listening
                ? 'Listening — speak your command...'
                : loading
                ? 'Thinking...'
                : speaking
                ? 'Speaking response...'
                : 'Tap Microphone to Speak'}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Active lesson: {activeLesson.title}
            </p>
          </div>

          {interimTranscript && (
            <div className="w-full px-3.5 py-2 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-xs text-blue-900 dark:text-blue-100 text-left">
              <span className="font-semibold">Hearing: </span>
              {interimTranscript}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2">
            {speaking && (
              <button
                onClick={stopSpeaking}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
              >
                <Square className="w-3 h-3 fill-current" />
                <span>Stop Reading</span>
              </button>
            )}
            <button
              onClick={() => void executeVoiceTranscript('Repeat that explanation')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Repeat Last</span>
            </button>
          </div>

          {!speechSupported && (
            <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 p-3 rounded-lg">
              Browser Speech Recognition is not available in this browser. Type commands or tap any quick command below.
            </p>
          )}

          {error && (
            <p className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 p-3 rounded-lg w-full">
              {error}
            </p>
          )}

          <div className="w-full pt-4 border-t border-slate-100 dark:border-slate-800 text-left">
            <div className="text-xs font-bold text-slate-500 mb-2">Sharp Voice Commands</div>
            <div className="flex flex-wrap gap-1.5">
              {VOICE_COMMAND_EXAMPLES.map((cmd) => (
                <button
                  key={cmd}
                  onClick={() => void executeVoiceTranscript(cmd)}
                  className="text-xs px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-blue-600 text-left"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Transcript & Command Input */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col h-[540px] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="font-display font-bold text-sm">Voice Conversation Transcript</span>
            <button
              onClick={() => {
                stopSpeaking();
                cancelAiRequest();
                setTranscriptLog([transcriptLog[0]]);
              }}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>

          <div ref={logContainerRef} className="flex-1 overflow-y-auto p-5 space-y-3">
            {transcriptLog.map((entry, idx) => {
              const isStreamingEntry = loading && idx === transcriptLog.length - 1 && entry.speaker === 'manatech';
              return (
                <div
                  key={entry.id}
                  className={`p-3.5 rounded-xl text-sm ${
                    entry.speaker === 'learner'
                      ? 'bg-blue-700 text-white ml-10'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 mr-10'
                  }`}
                >
                  {entry.intent && (
                    <div className="text-[11px] text-blue-700 dark:text-blue-400 font-medium mb-1">
                      Command: {entry.intent}{entry.instant ? ' · Instant' : ''}
                    </div>
                  )}
                  {entry.text || (isStreamingEntry ? 'Listening & generating...' : '')}
                  {isStreamingEntry && entry.text && (
                    <span aria-hidden="true" className="inline-block ml-0.5 text-blue-600 dark:text-blue-400 font-bold">
                      ▎
                    </span>
                  )}
                </div>
              );
            })}
            {loading && (
              <div className="flex items-center justify-between gap-3 text-xs text-slate-500 bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5 rounded-lg mr-10">
                <span>Generating crisp voice answer...</span>
                <button
                  onClick={cancelAiRequest}
                  className="font-semibold text-slate-700 dark:text-slate-200 hover:underline"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void executeVoiceTranscript(typedCommand);
              setTypedCommand('');
            }}
            className="p-4 border-t border-slate-200 dark:border-slate-800 flex gap-2"
          >
            <input
              type="text"
              value={typedCommand}
              onChange={(e) => setTypedCommand(e.target.value)}
              placeholder="Type a voice command (e.g. 'Next lesson' or 'Explain XLOOKUP')..."
              className="flex-1 px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
            <button
              type="submit"
              disabled={loading || !typedCommand.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-sm font-semibold rounded-lg"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

