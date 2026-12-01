import React, { useEffect, useRef, useState } from 'react';
import { Paperclip, RotateCcw, Send, Sparkles, Square, Trash2, X } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { AiAttachment, askManatechAiStream, createTokenPacer } from '../services/aiService';
import { DifficultyLevel } from '../types/lms';

const AI_MODES = [
  'Explain Simply',
  'Step-by-Step',
  'Give Me a Hint',
  'Show an Example',
  'Test Me',
  'Summarise',
  'Help Me Debug',
  'Practice With Me',
];

const STARTER_PROMPTS = [
  'Explain the Excel VLOOKUP vs XLOOKUP difference simply',
  'Give me a hint on calculating student averages with =AVERAGE()',
  'Help me fix a Python IndentationError in a for loop',
  'How do I create an automatic Table of Contents in Microsoft Word?',
];

interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  mode?: string;
  streaming?: boolean;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome-ai',
  role: 'ai',
  text: 'Hello! I am ManaLearn AI (powered by MANATECH), your patient digital skills tutor. Choose a response mode above—such as Explain Simply, Give Me a Hint, or Practice With Me—and ask anything about Excel, Word, PowerPoint, coding, or AI.',
};

export const AiAssistantView: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { courses, selectedCourseId, selectedLessonId, profile, markAiInteraction, showToast } = useLms();
  const activeCourse = courses.find((c) => c.id === selectedCourseId);
  const activeLesson = activeCourse?.modules
    .flatMap((m) => m.lessons)
    .find((l) => l.id === selectedLessonId);

  const [mode, setMode] = useState<string>('Explain Simply');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(
    profile?.preferredDifficulty || 'beginner'
  );
  const [useCourseContext, setUseCourseContext] = useState(true);
  const [input, setInput] = useState('');
  const [attachment, setAttachment] = useState<AiAttachment | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);
  const feedRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const pacerRef = useRef<ReturnType<typeof createTokenPacer> | null>(null);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      pacerRef.current?.stop();
      abortRef.current?.abort();
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        const base64 = result.split(',')[1] || '';
        setAttachment({ name: file.name, mimeType: file.type, dataBase64: base64 });
        showToast('success', 'Image Attached', file.name);
      };
      reader.onerror = () => {
        showToast('error', 'Attachment Failed', `Could not read ${file.name}.`);
      };
      reader.readAsDataURL(file);
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        setAttachment({
          name: file.name,
          mimeType: file.type || 'text/plain',
          textContent: String(reader.result || '').slice(0, 8000),
        });
        showToast('success', 'File Attached', file.name);
      };
      reader.onerror = () => {
        showToast('error', 'Attachment Failed', `Could not read ${file.name}.`);
      };
      reader.readAsText(file);
    }
  };

  const handleStop = () => {
    pacerRef.current?.stop();
    pacerRef.current = null;
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    setMessages((prev) =>
      prev.map((m) =>
        m.streaming
          ? {
              ...m,
              streaming: false,
              text: m.text ? `${m.text}\n\n[Stopped]` : '[Stopped before reply started]',
            }
          : m
      )
    );
  };

  const handleSend = async (customText?: string) => {
    const text = (customText ?? input).trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    };
    const aiMsgId = `ai-${Date.now() + 1}`;
    const placeholderAi: ChatMessage = {
      id: aiMsgId,
      role: 'ai',
      text: '',
      mode,
      streaming: true,
    };

    const historyPayload = [...messages, userMsg]
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg, placeholderAi]);
    if (!customText) setInput('');
    setLoading(true);
    setError('');
    setLastFailedPrompt(null);

    const controller = new AbortController();
    abortRef.current = controller;

    pacerRef.current?.stop();
    const pacer = createTokenPacer((visibleText) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === aiMsgId ? { ...m, text: visibleText } : m))
      );
    });
    pacerRef.current = pacer;

    try {
      await askManatechAiStream(
        {
          message: text,
          mode,
          difficulty,
          courseContext:
            useCourseContext && activeCourse
              ? { id: activeCourse.id, title: activeCourse.title, category: activeCourse.category }
              : null,
          lessonContext:
            useCourseContext && activeLesson
              ? { id: activeLesson.id, title: activeLesson.title, content: activeLesson.content.slice(0, 700) }
              : null,
          history: historyPayload,
          attachment,
        },
        {
          signal: controller.signal,
          onDelta: (chunk) => {
            pacer.push(chunk);
          },
          onDone: () => {
            pacer.flush();
            setMessages((prev) =>
              prev.map((m) => (m.id === aiMsgId ? { ...m, streaming: false } : m))
            );
          },
        }
      );

      pacer.flush();
      setMessages((prev) =>
        prev.map((m) => (m.id === aiMsgId ? { ...m, streaming: false } : m))
      );
      setAttachment(null);
      markAiInteraction();
    } catch (err) {
      pacer.stop();
      const errMsg = err instanceof Error ? err.message : 'Unable to reach ManaLearn AI.';
      setMessages((prev) => prev.filter((m) => !(m.id === aiMsgId && !m.text.trim())));
      if (!controller.signal.aborted) {
        setError(errMsg);
        setLastFailedPrompt(text);
        showToast('error', 'AI Tutor Error', errMsg);
      }
    } finally {
      pacer.stop();
      if (pacerRef.current === pacer) pacerRef.current = null;
      abortRef.current = null;
      setLoading(false);
    }
  };

  return (
    <div className={`flex flex-col ${compact ? 'h-[520px]' : 'min-h-[calc(100vh-11rem)]'} bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden`}>
      {/* Header Controls */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-700 dark:text-blue-400" />
            <div>
              <h1 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                ManaLearn AI Learning Assistant
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Powered by MANATECH · Patient Socratic tutor · Live streaming responses
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Learner level"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg capitalize"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>

            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={useCourseContext}
                onChange={(e) => setUseCourseContext(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>Course context ({activeCourse?.title.slice(0, 22)}...)</span>
            </label>

            <button
              onClick={() => {
                if (loading) handleStop();
                setError('');
                setLastFailedPrompt(null);
                setMessages([INITIAL_MESSAGE]);
              }}
              title="Clear conversation"
              className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 8 Response Modes */}
        <div className="flex flex-wrap gap-1.5">
          {AI_MODES.map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === m
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Feed */}
      <div ref={feedRef} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {msg.mode && msg.role === 'ai' && (
                <div className="text-[11px] font-semibold text-blue-700 dark:text-blue-400 mb-1">
                  Mode: {msg.mode}
                </div>
              )}
              {msg.text || (msg.streaming ? 'Thinking...' : '')}
              {msg.streaming && msg.text && (
                <span aria-hidden="true" className="inline-block ml-0.5 text-blue-600 dark:text-blue-400 font-bold">
                  ▎
                </span>
              )}
            </div>
          </div>
        ))}

        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center justify-between gap-3">
            <span>{error}</span>
            {lastFailedPrompt && (
              <button
                onClick={() => void handleSend(lastFailedPrompt)}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-700 hover:bg-red-800 text-white rounded font-semibold shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Retry</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Quick Prompts & Composer */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3 bg-slate-50/70 dark:bg-slate-950/60">
        {!compact && messages.length <= 2 && (
          <div className="flex flex-wrap gap-2">
            {STARTER_PROMPTS.map((sp) => (
              <button
                key={sp}
                onClick={() => handleSend(sp)}
                className="text-xs px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-blue-600 text-left"
              >
                {sp}
              </button>
            ))}
          </div>
        )}

        {attachment && (
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 rounded-lg text-xs text-blue-800 dark:text-blue-200">
            <span>Attached: {attachment.name}</span>
            <button onClick={() => setAttachment(null)} aria-label="Remove attachment">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="flex items-end gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.csv,.py,.js,.ts,.html,.css,.sql,.json,.md,image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            onClick={() => fileRef.current?.click()}
            title="Attach code, CSV, text, or screenshot"
            className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-600 dark:text-slate-300 hover:text-blue-700 shrink-0"
          >
            <Paperclip className="w-4 h-4" />
          </button>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void handleSend();
              }
            }}
            rows={1}
            placeholder={`Ask ManaLearn AI (${mode})...`}
            className="flex-1 px-3.5 py-2.5 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg resize-none focus:outline-none focus:border-blue-600"
          />
          {loading ? (
            <button
              onClick={handleStop}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-sm font-semibold rounded-lg shrink-0"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              onClick={() => handleSend()}
              disabled={!input.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-sm font-semibold rounded-lg shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

