import 'dotenv/config';
import dns from 'node:dns';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

dns.setDefaultResultOrder('ipv4first');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_ID = 'gemini-4-hydrogen';
const DEFAULT_AI_TIMEOUT_MS = 25000;

let cachedAiKey: string | undefined;
let cachedAiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment. Configure it in Settings > Secrets.');
  }
  if (!cachedAiClient || cachedAiKey !== apiKey) {
    cachedAiKey = apiKey;
    cachedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: DEFAULT_AI_TIMEOUT_MS,
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAiClient;
}

function extractReadableError(raw: string): string {
  let current = raw.trim();
  for (let depth = 0; depth < 3; depth++) {
    try {
      const parsed = JSON.parse(current);
      const next = parsed?.error?.message || parsed?.message;
      if (typeof next === 'string' && next.trim()) {
        current = next.trim();
        continue;
      }
    } catch {
      break;
    }
    break;
  }
  return current
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[REDACTED_KEY]')
    .replace(/([?&]key=)[^&\s]+/gi, '$1[REDACTED]');
}

function classifyAiError(error: unknown, context: string): { status: number; error: string; code: string } {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const cleanMessage = extractReadableError(rawMessage);
  console.error(`[ManaLearn AI Error - ${context}]:`, cleanMessage);

  const lower = cleanMessage.toLowerCase();
  if (lower.includes('abort') || lower.includes('timed out') || lower.includes('timeout')) {
    return {
      status: 504,
      error: `ManaLearn AI took too long to respond while handling ${context}. Please retry.`,
      code: 'AI_TIMEOUT',
    };
  }
  if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand') || lower.includes('overloaded')) {
    return {
      status: 503,
      error: 'AI model is experiencing a brief high-demand spike. Please click Retry in a moment.',
      code: 'MODEL_BUSY',
    };
  }
  if (lower.includes('api_key') || lower.includes('permission_denied') || lower.includes('403') || lower.includes('not configured')) {
    return {
      status: 403,
      error: 'Gemini API key is missing or invalid. Please verify GEMINI_API_KEY in Settings > Secrets.',
      code: 'API_KEY_ERROR',
    };
  }
  if (
    lower.includes('resource_exhausted') ||
    lower.includes('429') ||
    lower.includes('quota') ||
    lower.includes('rate limit') ||
    rawMessage.includes('429')
  ) {
    return {
      status: 429,
      error: 'AI daily or per-minute quota reached. Please try again shortly or check API billing/quota in Settings.',
      code: 'QUOTA_EXCEEDED',
    };
  }
  return {
    status: 500,
    error: `Unable to complete AI ${context}: ${cleanMessage}`,
    code: 'AI_REQUEST_FAILED',
  };
}

function handleAiError(res: Response, error: unknown, context: string) {
  const info = classifyAiError(error, context);
  if (res.headersSent) {
    return;
  }
  return res.status(info.status).json({ error: info.error, code: info.code });
}

function createTimeoutController(res: Response, timeoutMs = DEFAULT_AI_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('Request timed out')), timeoutMs);
  const onClose = () => {
    if (!res.writableEnded) {
      controller.abort(new Error('Client disconnected'));
    }
  };
  res.on('close', onClose);
  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timer);
      res.off('close', onClose);
    },
  };
}

async function withRetry<T>(fn: () => Promise<T>, retries = 1): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message.toLowerCase() : '';
      if (
        msg.includes('api_key') ||
        msg.includes('permission_denied') ||
        msg.includes('400') ||
        msg.includes('429') ||
        msg.includes('quota') ||
        msg.includes('resource_exhausted') ||
        msg.includes('abort') ||
        msg.includes('timed out')
      ) {
        throw err;
      }
      if (i < retries) {
        await new Promise((r) => setTimeout(r, 300 * Math.pow(2, i)));
      }
    }
  }
  throw lastError;
}

function wantsSseStream(req: Request): boolean {
  return (
    Boolean(req.body?.stream) ||
    String(req.headers.accept || '').includes('text/event-stream')
  );
}

async function streamGeminiSse(params: {
  res: Response;
  signal: AbortSignal;
  cleanup: () => void;
  context: string;
  contents: string | { parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> };
  systemInstruction: string;
  startMeta?: Record<string, unknown>;
  doneMeta?: Record<string, unknown>;
  emptyFallback?: string;
  transformDelta?: (delta: string) => string;
}) {
  const {
    res,
    signal,
    cleanup,
    context,
    contents,
    systemInstruction,
    startMeta,
    doneMeta,
    emptyFallback = 'I could not generate a response. Please try rephrasing your question.',
    transformDelta,
  } = params;
  const startMs = Date.now();

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  const writeEvent = (payload: Record<string, unknown>) => {
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    }
  };

  const keepAlive = setInterval(() => {
    if (!res.writableEnded) res.write(': ping\n\n');
  }, 6000);

  try {
    const ai = getAiClient();
    writeEvent({ type: 'start', ...(startMeta || {}) });

    const startModelStream = (modelId: string) =>
      withRetry(() =>
        ai.models.generateContentStream({
          model: modelId,
          contents,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            abortSignal: signal,
          },
        })
      );

    let stream;
    try {
      stream = await startModelStream(MODEL_ID);
    } catch (primaryErr) {
      const msg = primaryErr instanceof Error ? primaryErr.message.toLowerCase() : '';
      const canFallback =
        !signal.aborted &&
        (msg.includes('503') ||
          msg.includes('unavailable') ||
          msg.includes('high demand') ||
          msg.includes('overloaded') ||
          msg.includes('429') ||
          msg.includes('quota') ||
          msg.includes('resource_exhausted'));
      if (!canFallback) throw primaryErr;
      console.warn(`[ManaLearn AI - ${context}] Primary model busy/limited, retrying with gemini-3.1-flash-lite`);
      stream = await startModelStream('gemini-3.1-flash-lite');
    }

    let fullText = '';
    for await (const chunk of stream) {
      if (signal.aborted) break;
      const rawDelta = chunk.text || '';
      const delta = transformDelta ? transformDelta(rawDelta) : rawDelta;
      if (delta) {
        fullText += delta;
        writeEvent({ type: 'delta', text: delta });
      }
    }

    if (!fullText && !signal.aborted) {
      writeEvent({ type: 'delta', text: emptyFallback });
    }
    writeEvent({ type: 'done', latencyMs: Date.now() - startMs, ...(doneMeta || {}) });
    res.end();
  } catch (error) {
    if (!signal.aborted || String(error).toLowerCase().includes('timed out')) {
      const info = classifyAiError(error, context);
      writeEvent({ type: 'error', error: info.error, code: info.code });
    }
    if (!res.writableEnded) res.end();
  } finally {
    clearInterval(keepAlive);
    cleanup();
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // Health Check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      platform: 'ManaLearn (powered by MANATECH)',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // 1. ManaLearn AI Learning Assistant (Streaming SSE + JSON fallback, 8 Modes + Multimodal Files)
  app.post('/api/ai/assistant', async (req: Request, res: Response) => {
    const wantsStream =
      Boolean(req.body?.stream) ||
      String(req.headers.accept || '').includes('text/event-stream');

    const {
      message,
      mode = 'Explain Simply',
      difficulty = 'beginner',
      courseContext,
      lessonContext,
      history = [],
      attachment,
    } = req.body ?? {};

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ error: 'Please provide a question or message for ManaLearn AI.' });
    }

    const modeDirectives: Record<string, string> = {
      'Explain Simply': 'Use clear everyday analogies and jargon-free language tailored to the learner level. Keep answers focused and easy to scan.',
      'Step-by-Step': 'Break the concept or solution down into numbered, sequential steps with quick checkpoints.',
      'Give Me a Hint': 'Do NOT give the full answer immediately. Offer 1-2 guiding hints and ask one probing question to help the learner discover the solution.',
      'Show an Example': 'Provide one concrete worked example (Excel formula, Word layout, PowerPoint tip, or clean code) and explain why it works.',
      'Test Me': 'Respond with 2 short diagnostic practice questions on this topic and wait for the learner to answer before revealing solutions.',
      'Summarise': 'Produce a crisp structured summary with Key Takeaways, Common Mistakes to Avoid, and a Quick Practice Tip.',
      'Help Me Debug': 'Identify the root cause of the error or formatting issue, explain why it happened, and show the exact fix.',
      'Practice With Me': 'Start an interactive guided exercise where you give Task 1, ask the learner to try it, and adapt based on their reply.',
    };

    const compactCourse =
      courseContext && typeof courseContext === 'object'
        ? `${String(courseContext.title || '')} (${String(courseContext.category || '')})`
        : 'General Digital Skills';
    const compactLesson =
      lessonContext && typeof lessonContext === 'object'
        ? `${String(lessonContext.title || '')}: ${String(lessonContext.content || '').slice(0, 700)}`
        : '';

    const systemInstruction = `You are ManaLearn AI, the patient, crisp, domain-expert tutor for ManaLearn, powered by MANATECH ("Learn. Practice. Create. Innovate.").
Level: ${String(difficulty).toUpperCase()} | Mode: ${mode} — ${modeDirectives[mode] || modeDirectives['Explain Simply']}
Course: ${compactCourse}${compactLesson ? `\nLesson Excerpt: ${compactLesson}` : ''}
Rules: Be concise, direct, and actionable. Format formulas/code cleanly. Guide practice with hints rather than spoiling answers prematurely.`;

    const recentHistory = Array.isArray(history)
      ? history
          .slice(-6)
          .map((h: { role?: string; text?: string }) => `${h.role === 'user' ? 'Learner' : 'ManaLearn AI'}: ${String(h.text || '').slice(0, 600)}`)
          .join('\n')
      : '';

    const promptText = recentHistory
      ? `Recent conversation:\n${recentHistory}\n\nLearner message:\n${message.trim()}`
      : message.trim();

    const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];
    if (attachment && typeof attachment === 'object') {
      if (attachment.dataBase64 && attachment.mimeType && String(attachment.mimeType).startsWith('image/')) {
        parts.push({
          inlineData: {
            mimeType: String(attachment.mimeType),
            data: String(attachment.dataBase64),
          },
        });
      }
      if (attachment.textContent) {
        parts.push({
          text: `Attached file (${String(attachment.name || 'file')}):\n\`\`\`\n${String(attachment.textContent).slice(0, 8000)}\n\`\`\``,
        });
      } else if (attachment.name && !attachment.dataBase64) {
        parts.push({ text: `Attached file name: ${String(attachment.name)}` });
      }
    }
    parts.push({ text: promptText });

    const { signal, cleanup } = createTimeoutController(res, 24000);
    const startMs = Date.now();

    if (wantsStream) {
      await streamGeminiSse({
        res,
        signal,
        cleanup,
        context: 'assistant stream',
        contents: { parts },
        systemInstruction,
      });
      return;
    }

    try {
      const ai = getAiClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_ID,
          contents: { parts },
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            abortSignal: signal,
          },
        })
      );

      res.json({
        reply: response.text || 'I could not generate a response. Please try rephrasing your question.',
        latencyMs: Date.now() - startMs,
      });
    } catch (error) {
      handleAiError(res, error, 'assistant');
    } finally {
      cleanup();
    }
  });

  // 2. ManaLearn CodeLab AI Coding Agent (6 Agent Modes — SSE Streaming + JSON)
  app.post('/api/ai/codelab', async (req: Request, res: Response) => {
    const wantsStream = wantsSseStream(req);
    const { signal, cleanup } = createTimeoutController(res, 25000);
    const {
      code = '',
      language = 'python',
      mode = 'Tutor Mode',
      prompt = '',
      challengeTitle = '',
      challengePrompt = '',
      errorOutput = '',
    } = req.body ?? {};

    const agentModes: Record<string, string> = {
      'Tutor Mode': 'Explain the code line-by-line or teach the requested programming concept clearly with beginner-friendly reasoning.',
      'Debug Mode': 'Identify syntax errors, logical bugs, or edge cases in the learner code, explain why each error happens, and show how to fix it.',
      'Hint Mode': 'Do NOT reveal the complete final solution. Give 1-2 targeted hints pointing to the exact line or logic gap so the learner solves it themselves.',
      'Code Review Mode': 'Review readability, naming, algorithm efficiency, edge cases, and suggest clean refactoring improvements.',
      'Challenge Mode': 'Generate a new practical coding challenge suited to this language with clear requirements, sample input/output, and 3 test cases.',
      'Project Mode': 'Guide the learner step-by-step through structuring and building a mini-project using best practices.',
    };

    const systemInstruction = `You are ManaLearn CodeLab AI, a senior software engineering mentor inside ManaLearn (powered by MANATECH).
Language: ${language}.
Active Agent Mode: ${mode} — ${agentModes[mode] || agentModes['Tutor Mode']}.
Keep feedback crisp, structured, and educational. Use clean code blocks when illustrating syntax.`;

    const userContent = `Challenge Context: ${challengeTitle || 'Freeform Sandbox'} ${challengePrompt ? `— ${challengePrompt}` : ''}
Learner Request: ${prompt || `Please assist in ${mode}`}
${errorOutput ? `Observed Output / Error:\n${errorOutput}` : ''}

Current Code (${language}):
\`\`\`${language}
${String(code).slice(0, 10000)}
\`\`\``;

    if (wantsStream) {
      await streamGeminiSse({
        res,
        signal,
        cleanup,
        context: 'codelab stream',
        contents: userContent,
        systemInstruction,
      });
      return;
    }

    try {
      const ai = getAiClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_ID,
          contents: userContent,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            abortSignal: signal,
          },
        })
      );

      res.json({ reply: response.text || '' });
    } catch (error) {
      handleAiError(res, error, 'codelab');
    } finally {
      cleanup();
    }
  });

  // 3. AI Quiz Generator (Structured JSON)
  app.post('/api/ai/quiz', async (req: Request, res: Response) => {
    const { signal, cleanup } = createTimeoutController(res, 25000);
    try {
      const { topic = 'Microsoft Excel Formulas', category = 'Microsoft Excel', difficulty = 'beginner', count = 5 } = req.body ?? {};
      const safeCount = Math.min(Math.max(Number(count) || 5, 2), 10);

      const ai = getAiClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_ID,
          contents: `Generate ${safeCount} practical LMS assessment questions for topic "${topic}" in category "${category}" at "${difficulty}" level. Mix multiple-choice and true/false questions. Each question must have 4 options (for true/false use ["True", "False"]), the exact correctAnswer string matching one option, and a helpful explanation.`,
          config: {
            systemInstruction: 'You are an instructional designer creating accurate, practical digital skills assessments for ManaLearn (powered by MANATECH).',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            abortSignal: signal,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      type: { type: Type.STRING },
                      prompt: { type: Type.STRING },
                      options: { type: Type.ARRAY, items: { type: Type.STRING } },
                      correctAnswer: { type: Type.STRING },
                      explanation: { type: Type.STRING },
                    },
                    required: ['id', 'type', 'prompt', 'options', 'correctAnswer', 'explanation'],
                  },
                },
              },
              required: ['title', 'questions'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error) {
      handleAiError(res, error, 'quiz generation');
    } finally {
      cleanup();
    }
  });

  // 4. AI Lesson Summarizer / Revision Notes / Study Plan (SSE Streaming + JSON)
  app.post('/api/ai/summary', async (req: Request, res: Response) => {
    const wantsStream = wantsSseStream(req);
    const { signal, cleanup } = createTimeoutController(res, 25000);
    const { courseTitle, lessonTitle, lessonContent, difficulty = 'beginner', action = 'summary' } = req.body ?? {};

    const actionPrompts: Record<string, string> = {
      summary: `Summarise the lesson "${lessonTitle}" from "${courseTitle}" for a ${difficulty} learner in clear bullet points with key takeaways.`,
      revision_notes: `Create structured revision notes & cheat-sheet flashcards for "${lessonTitle}" (${courseTitle}) tailored to a ${difficulty} learner.`,
      study_plan: `Create a realistic 7-day practical study and practice plan to master "${courseTitle}" starting from "${lessonTitle}" at ${difficulty} level.`,
    };
    const systemInstruction = 'You are ManaLearn AI creating clear, concise study guides and summaries.';
    const contents = `${actionPrompts[action] || actionPrompts.summary}\n\nLesson Material:\n${String(lessonContent || '').slice(0, 6000)}`;

    if (wantsStream) {
      await streamGeminiSse({
        res,
        signal,
        cleanup,
        context: 'lesson summary stream',
        contents,
        systemInstruction,
      });
      return;
    }

    try {
      const ai = getAiClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_ID,
          contents,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            abortSignal: signal,
          },
        })
      );

      res.json({ result: response.text || '' });
    } catch (error) {
      handleAiError(res, error, 'lesson summary');
    } finally {
      cleanup();
    }
  });

  // 5. AI Personalized Recommendations
  app.post('/api/ai/recommendations', async (req: Request, res: Response) => {
    const { signal, cleanup } = createTimeoutController(res, 25000);
    try {
      const { completedCourses = [], quizScores = [], goals = 'Master practical office and coding skills', availableCourses = [] } = req.body ?? {};
      const ai = getAiClient();

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_ID,
          contents: `Learner profile:
Completed Courses: ${JSON.stringify(completedCourses)}
Recent Quiz Scores: ${JSON.stringify(quizScores)}
Learner Goal: ${goals}
Available Course Catalog: ${JSON.stringify(availableCourses.slice(0, 18))}

Recommend 3 courses from the catalog with personalized reasoning and 1 adaptive study tip (e.g., simplify if struggling or advance to projects if scoring high).`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            abortSignal: signal,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                adaptiveInsight: { type: Type.STRING },
                recommendations: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      courseId: { type: Type.STRING },
                      courseTitle: { type: Type.STRING },
                      reason: { type: Type.STRING },
                      focusSkill: { type: Type.STRING },
                    },
                    required: ['courseId', 'courseTitle', 'reason', 'focusSkill'],
                  },
                },
              },
              required: ['adaptiveInsight', 'recommendations'],
            },
          },
        })
      );

      res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (error) {
      handleAiError(res, error, 'recommendations');
    } finally {
      cleanup();
    }
  });

  // 6. ManaLearn Voice Conversational Command Router (Fast Plain-Text SSE + JSON)
  app.post('/api/ai/voice', async (req: Request, res: Response) => {
    const wantsStream =
      Boolean(req.body?.stream) ||
      String(req.headers.accept || '').includes('text/event-stream');

    const {
      transcript,
      currentCourse = '',
      currentLesson = '',
      lessonExcerpt = '',
      progressSummary = '',
      simplerMode = false,
    } = req.body ?? {};

    if (!transcript || typeof transcript !== 'string' || !transcript.trim()) {
      return res.status(400).json({ error: 'Voice transcript is required.' });
    }

    const cleanTranscript = transcript.trim();
    const lower = cleanTranscript.toLowerCase();

    let inferredIntent = 'chat';
    if (lower.includes('quiz') || lower.includes('test me')) inferredIntent = 'give_quiz';
    else if (lower.includes('debug') || lower.includes('fix') || lower.includes('error')) inferredIntent = 'debug_code';
    else if (lower.includes('hint')) inferredIntent = 'give_hint';
    else if (lower.includes('summari')) inferredIntent = 'summarize';
    else if (lower.includes('simpler') || lower.includes('simply')) inferredIntent = 'simplify';
    else if (lower.includes('explain this lesson') || lower.includes('this lesson')) inferredIntent = 'explain_lesson';
    else if (lower.includes('explain') || lower.includes('what is') || lower.includes('how do')) inferredIntent = 'explain_concept';

    const systemInstruction = `You are ManaLearn Voice, a crisp spoken tutor for ManaLearn (powered by MANATECH).
Reply in 1 to 3 short, clear sentences optimized for text-to-speech.
Use plain spoken words only: NO markdown, NO bullet asterisks, NO backticks, NO emojis.
${simplerMode ? 'Use very simple everyday language suitable for a complete beginner.' : ''}`;

    const userPrompt = `Learner said: "${cleanTranscript}"
Course: ${currentCourse || 'General Digital Skills'} | Lesson: ${currentLesson || 'None'}
${lessonExcerpt ? `Lesson Excerpt: ${String(lessonExcerpt).slice(0, 400)}` : ''}
${progressSummary ? `Progress: ${progressSummary}` : ''}`;

    const { signal, cleanup } = createTimeoutController(res, 20000);
    const startMs = Date.now();

    if (wantsStream) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();

      const writeEvent = (payload: Record<string, unknown>) => {
        if (!res.writableEnded) {
          res.write(`data: ${JSON.stringify(payload)}\n\n`);
        }
      };

      const keepAlive = setInterval(() => {
        if (!res.writableEnded) res.write(': ping\n\n');
      }, 6000);

      try {
        const ai = getAiClient();
        writeEvent({ type: 'start', intent: inferredIntent });

        const stream = await withRetry(() =>
          ai.models.generateContentStream({
            model: MODEL_ID,
            contents: userPrompt,
            config: {
              systemInstruction,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              abortSignal: signal,
            },
          })
        );

        let fullText = '';
        for await (const chunk of stream) {
          if (signal.aborted) break;
          const delta = (chunk.text || '').replace(/[*_`#]/g, '');
          if (delta) {
            fullText += delta;
            writeEvent({ type: 'delta', text: delta });
          }
        }

        if (!fullText && !signal.aborted) {
          writeEvent({
            type: 'delta',
            text: 'I did not catch a clear question there. Try asking me to explain a concept or open a course.',
          });
        }

        writeEvent({
          type: 'done',
          intent: inferredIntent,
          latencyMs: Date.now() - startMs,
        });
        res.end();
      } catch (error) {
        if (!signal.aborted || String(error).toLowerCase().includes('timed out')) {
          const info = classifyAiError(error, 'voice assistant');
          writeEvent({ type: 'error', error: info.error, code: info.code });
        }
        if (!res.writableEnded) res.end();
      } finally {
        clearInterval(keepAlive);
        cleanup();
      }
      return;
    }

    try {
      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: userPrompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          abortSignal: signal,
        },
      });

      const spokenResponse = (response.text || '').replace(/[*_`#]/g, '').trim();
      res.json({
        intent: inferredIntent,
        spokenResponse:
          spokenResponse ||
          'I could not generate a spoken answer right now. Please try asking again.',
        latencyMs: Date.now() - startMs,
      });
    } catch (error) {
      handleAiError(res, error, 'voice assistant');
    } finally {
      cleanup();
    }
  });

  // 7. Interactive Microsoft Office Lab AI Coach
  app.post('/api/ai/office-feedback', async (req: Request, res: Response) => {
    const { signal, cleanup } = createTimeoutController(res, 25000);
    try {
      const { app: officeApp = 'excel', taskTitle, userSubmission, expectedCriteria } = req.body ?? {};
      const ai = getAiClient();

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_ID,
          contents: `Evaluate this ${officeApp.toUpperCase()} practice lab submission for ManaLearn (powered by MANATECH).
Task: ${taskTitle}
Criteria: ${expectedCriteria}
Learner Submission: ${JSON.stringify(userSubmission)}

Provide constructive feedback, point out what they did well, and give one actionable improvement tip.`,
          config: {
            systemInstruction: 'You are an expert Microsoft Office trainer providing encouraging, precise feedback.',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            abortSignal: signal,
          },
        })
      );

      res.json({ feedback: response.text || '' });
    } catch (error) {
      handleAiError(res, error, 'office lab feedback');
    } finally {
      cleanup();
    }
  });

  // Vite dev middleware or static production build
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ManaLearn (powered by MANATECH) server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ManaLearn (powered by MANATECH) server:', err);
  process.exit(1);
});
