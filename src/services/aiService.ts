export interface AiAttachment {
  name: string;
  mimeType: string;
  dataBase64?: string;
  textContent?: string;
}

async function postJson<T>(
  url: string,
  payload: Record<string, unknown>,
  options?: { signal?: AbortSignal; timeoutMs?: number }
): Promise<T> {
  const controller = new AbortController();
  const timeoutMs = options?.timeoutMs ?? 28000;
  const timer = setTimeout(() => controller.abort(new Error('Request timed out')), timeoutMs);

  const forwardAbort = () => controller.abort(options?.signal?.reason);
  if (options?.signal) {
    if (options.signal.aborted) {
      clearTimeout(timer);
      throw new Error('Request cancelled');
    }
    options.signal.addEventListener('abort', forwardAbort, { once: true });
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed with status ${res.status}`);
    }
    return data as T;
  } catch (err) {
    if (err instanceof Error && (err.name === 'AbortError' || err.message.toLowerCase().includes('timed out'))) {
      throw new Error('ManaLearn AI took too long to respond. Please try again.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
    options?.signal?.removeEventListener('abort', forwardAbort);
  }
}

export async function askManatechAi(params: {
  message: string;
  mode: string;
  difficulty: string;
  courseContext?: { id: string; title: string; category: string } | null;
  lessonContext?: { id: string; title: string; content: string } | null;
  history?: { role: 'user' | 'ai'; text: string }[];
  attachment?: AiAttachment | null;
}) {
  return postJson<{ reply: string; latencyMs?: number }>('/api/ai/assistant', params);
}

interface SseEventPayload {
  type?: string;
  text?: string;
  intent?: string;
  error?: string;
  latencyMs?: number;
}

async function streamSsePost(
  url: string,
  payload: Record<string, unknown>,
  callbacks: {
    onStart?: (evt: SseEventPayload) => void;
    onDelta: (chunk: string, fullText: string) => void;
    onDone?: (evt: SseEventPayload) => void;
    signal?: AbortSignal;
    timeoutMs?: number;
    fallbackField?: 'reply' | 'result' | 'spokenResponse';
  }
): Promise<{ fullText: string; doneEvent?: SseEventPayload }> {
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(new Error('Request timed out')),
    callbacks.timeoutMs ?? 30000
  );
  const forwardAbort = () => controller.abort(callbacks.signal?.reason);
  if (callbacks.signal) {
    if (callbacks.signal.aborted) {
      clearTimeout(timer);
      throw new Error('Generation stopped.');
    }
    callbacks.signal.addEventListener('abort', forwardAbort, { once: true });
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify({ ...payload, stream: true }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error || `Request failed with status ${res.status}`);
    }

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('text/event-stream') || !res.body) {
      const data = await res.json();
      const field = callbacks.fallbackField || 'reply';
      const text = String(data[field] || data.reply || data.result || data.spokenResponse || '');
      callbacks.onStart?.({ type: 'start', intent: data.intent });
      callbacks.onDelta(text, text);
      const doneEvt = { type: 'done', latencyMs: data.latencyMs, intent: data.intent };
      callbacks.onDone?.(doneEvt);
      return { fullText: text, doneEvent: doneEvt };
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let fullText = '';
    let doneEvent: SseEventPayload | undefined;

    const processFrame = (frame: string) => {
      const line = frame
        .split(/\r?\n/)
        .find((l) => l.startsWith('data:'));
      if (!line) return;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr) return;

      let evt: SseEventPayload;
      try {
        evt = JSON.parse(jsonStr);
      } catch {
        return;
      }

      if (evt.type === 'start') {
        callbacks.onStart?.(evt);
      } else if (evt.type === 'delta' && evt.text) {
        fullText += evt.text;
        callbacks.onDelta(evt.text, fullText);
      } else if (evt.type === 'error') {
        throw new Error(evt.error || 'ManaLearn AI encountered an error.');
      } else if (evt.type === 'done') {
        doneEvent = evt;
        callbacks.onDone?.(evt);
      }
    };

    while (true) {
      const { value, done } = await reader.read();
      if (done) {
        buffer += decoder.decode();
        if (buffer.trim()) {
          for (const trailing of buffer.split(/\r?\n\r?\n/)) {
            if (trailing.trim()) processFrame(trailing);
          }
        }
        break;
      }
      buffer += decoder.decode(value, { stream: true });
      const frames = buffer.split(/\r?\n\r?\n/);
      buffer = frames.pop() || '';
      for (const frame of frames) {
        if (frame.trim()) processFrame(frame);
      }
    }

    return { fullText, doneEvent };
  } catch (err) {
    if (callbacks.signal?.aborted) {
      throw new Error('Generation stopped.');
    }
    if (err instanceof Error && (err.name === 'AbortError' || err.message.toLowerCase().includes('timed out'))) {
      throw new Error('ManaLearn AI timed out. Please retry with a concise question.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
    callbacks.signal?.removeEventListener('abort', forwardAbort);
  }
}

/**
 * Smoothly reveals incoming SSE chunks token-by-token so multi-word Gemini
 * stream packets flow naturally on screen without delaying completion.
 */
export function createTokenPacer(onUpdate: (visibleText: string) => void) {
  const queue: string[] = [];
  let visible = '';
  let timer: ReturnType<typeof setInterval> | null = null;

  const tick = () => {
    if (queue.length === 0) {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      return;
    }
    const batchSize = Math.max(1, Math.ceil(queue.length / 8));
    for (let i = 0; i < batchSize && queue.length > 0; i++) {
      visible += queue.shift() || '';
    }
    onUpdate(visible);
  };

  return {
    push(chunk: string) {
      const tokens = chunk.match(/\S+\s*|\s+/g) || [chunk];
      queue.push(...tokens);
      if (!timer) {
        tick();
        timer = setInterval(tick, 18);
      }
    },
    flush() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      if (queue.length > 0) {
        visible += queue.splice(0, queue.length).join('');
        onUpdate(visible);
      }
    },
    stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      queue.length = 0;
    },
    getVisible() {
      return visible;
    },
  };
}

export async function askManatechAiStream(
  params: {
    message: string;
    mode: string;
    difficulty: string;
    courseContext?: { id: string; title: string; category: string } | null;
    lessonContext?: { id: string; title: string; content: string } | null;
    history?: { role: 'user' | 'ai'; text: string }[];
    attachment?: AiAttachment | null;
  },
  callbacks: {
    onDelta: (chunk: string, fullText: string) => void;
    onDone?: (latencyMs?: number) => void;
    signal?: AbortSignal;
  }
): Promise<string> {
  const { fullText } = await streamSsePost('/api/ai/assistant', params, {
    onDelta: callbacks.onDelta,
    onDone: (evt) => callbacks.onDone?.(evt.latencyMs),
    signal: callbacks.signal,
    timeoutMs: 32000,
    fallbackField: 'reply',
  });
  return fullText;
}

export async function askCodeLabAgent(params: {
  code: string;
  language: string;
  mode: string;
  prompt: string;
  challengeTitle?: string;
  challengePrompt?: string;
  errorOutput?: string;
}) {
  return postJson<{ reply: string }>('/api/ai/codelab', params);
}

export async function askCodeLabAgentStream(
  params: {
    code: string;
    language: string;
    mode: string;
    prompt: string;
    challengeTitle?: string;
    challengePrompt?: string;
    errorOutput?: string;
  },
  callbacks: {
    onDelta: (chunk: string, fullText: string) => void;
    onDone?: (latencyMs?: number) => void;
    signal?: AbortSignal;
  }
): Promise<string> {
  const { fullText } = await streamSsePost('/api/ai/codelab', params, {
    onDelta: callbacks.onDelta,
    onDone: (evt) => callbacks.onDone?.(evt.latencyMs),
    signal: callbacks.signal,
    timeoutMs: 30000,
    fallbackField: 'reply',
  });
  return fullText;
}

export async function generateAiQuiz(params: {
  topic: string;
  category: string;
  difficulty: string;
  count: number;
}) {
  return postJson<{
    title: string;
    questions: {
      id: string;
      type: 'multiple-choice' | 'true-false';
      prompt: string;
      options: string[];
      correctAnswer: string;
      explanation: string;
    }[];
  }>('/api/ai/quiz', params);
}

export async function generateLessonSummary(params: {
  courseTitle: string;
  lessonTitle: string;
  lessonContent: string;
  difficulty: string;
  action: 'summary' | 'revision_notes' | 'study_plan';
}) {
  return postJson<{ result: string }>('/api/ai/summary', params);
}

export async function generateLessonSummaryStream(
  params: {
    courseTitle: string;
    lessonTitle: string;
    lessonContent: string;
    difficulty: string;
    action: 'summary' | 'revision_notes' | 'study_plan';
  },
  callbacks: {
    onDelta: (chunk: string, fullText: string) => void;
    onDone?: (latencyMs?: number) => void;
    signal?: AbortSignal;
  }
): Promise<string> {
  const { fullText } = await streamSsePost('/api/ai/summary', params, {
    onDelta: callbacks.onDelta,
    onDone: (evt) => callbacks.onDone?.(evt.latencyMs),
    signal: callbacks.signal,
    timeoutMs: 30000,
    fallbackField: 'result',
  });
  return fullText;
}

export async function fetchAiRecommendations(params: {
  completedCourses: string[];
  quizScores: { courseId: string; scorePercent: number }[];
  goals: string;
  availableCourses: { id: string; title: string; category: string; level: string }[];
}) {
  return postJson<{
    adaptiveInsight: string;
    recommendations: {
      courseId: string;
      courseTitle: string;
      reason: string;
      focusSkill: string;
    }[];
  }>('/api/ai/recommendations', params);
}

export async function sendVoiceCommand(
  params: {
    transcript: string;
    currentCourse?: string;
    currentLesson?: string;
    lessonExcerpt?: string;
    progressSummary?: string;
    simplerMode?: boolean;
  },
  signal?: AbortSignal
) {
  return postJson<{
    intent: string;
    targetCourseKeyword?: string;
    spokenResponse: string;
    latencyMs?: number;
  }>('/api/ai/voice', params, { signal, timeoutMs: 25000 });
}

export async function sendVoiceCommandStream(
  params: {
    transcript: string;
    currentCourse?: string;
    currentLesson?: string;
    lessonExcerpt?: string;
    progressSummary?: string;
    simplerMode?: boolean;
  },
  callbacks: {
    onStart?: (intent: string) => void;
    onDelta: (chunk: string, fullText: string) => void;
    signal?: AbortSignal;
  }
): Promise<{ intent: string; spokenResponse: string }> {
  let activeIntent = 'chat';
  const { fullText, doneEvent } = await streamSsePost('/api/ai/voice', params, {
    onStart: (evt) => {
      if (evt.intent) activeIntent = evt.intent;
      callbacks.onStart?.(activeIntent);
    },
    onDelta: callbacks.onDelta,
    onDone: (evt) => {
      if (evt.intent) activeIntent = evt.intent;
    },
    signal: callbacks.signal,
    timeoutMs: 25000,
    fallbackField: 'spokenResponse',
  });
  return {
    intent: doneEvent?.intent || activeIntent,
    spokenResponse: fullText,
  };
}

export async function evaluateOfficeLab(params: {
  app: 'excel' | 'word' | 'powerpoint';
  taskTitle: string;
  userSubmission: unknown;
  expectedCriteria: string;
}) {
  return postJson<{ feedback: string }>('/api/ai/office-feedback', params);
}
