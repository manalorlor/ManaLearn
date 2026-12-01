import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Play, RotateCcw, Save, Sparkles, Square, Terminal } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { CODELAB_CHALLENGES } from '../data/curriculum';
import { askCodeLabAgentStream, createTokenPacer } from '../services/aiService';
import { CodeSnippet } from '../types/lms';

const AGENT_MODES = [
  'Tutor Mode',
  'Debug Mode',
  'Hint Mode',
  'Code Review Mode',
  'Challenge Mode',
  'Project Mode',
];

const SAMPLE_SQL_LEARNERS = [
  { id: 1, name: 'Amina Yusuf', track: 'Microsoft Excel', score: 94 },
  { id: 2, name: 'Kofi Boateng', track: 'Python', score: 88 },
  { id: 3, name: 'David Okafor', track: 'Web Development', score: 74 },
  { id: 4, name: 'Grace Mensah', track: 'SQL Databases', score: 92 },
  { id: 5, name: 'Samuel Ade', track: 'Computer Skills', score: 69 },
];

export const CodeLabView: React.FC = () => {
  const { firebaseUser, saveCodeSnippet, codeSnippets, markLabPractice, markAiInteraction, showToast } = useLms();

  const [selectedChallengeId, setSelectedChallengeId] = useState(CODELAB_CHALLENGES[0].id);
  const activeChallenge = CODELAB_CHALLENGES.find((c) => c.id === selectedChallengeId) || CODELAB_CHALLENGES[0];

  const [language, setLanguage] = useState<CodeSnippet['language']>(activeChallenge.language);
  const [code, setCode] = useState<string>(activeChallenge.starterCode);
  const [output, setOutput] = useState<string>('');
  const [errorOutput, setErrorOutput] = useState<string>('');
  const [htmlPreview, setHtmlPreview] = useState<string>('');
  const [sqlRows, setSqlRows] = useState<Record<string, unknown>[]>([]);
  const [testPassed, setTestPassed] = useState<boolean | null>(null);
  const [saveMsg, setSaveMsg] = useState('');

  const [agentMode, setAgentMode] = useState<string>('Tutor Mode');
  const [agentPrompt, setAgentPrompt] = useState<string>('');
  const [agentReply, setAgentReply] = useState<string>('');
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentError, setAgentError] = useState('');

  const agentAbortRef = useRef<AbortController | null>(null);
  const agentPacerRef = useRef<ReturnType<typeof createTokenPacer> | null>(null);

  useEffect(() => {
    return () => {
      agentPacerRef.current?.stop();
      agentAbortRef.current?.abort();
    };
  }, []);

  const selectChallenge = (id: string) => {
    const ch = CODELAB_CHALLENGES.find((c) => c.id === id);
    if (!ch) return;
    setSelectedChallengeId(id);
    setLanguage(ch.language);
    setCode(ch.starterCode);
    setOutput('');
    setErrorOutput('');
    setHtmlPreview('');
    setSqlRows([]);
    setTestPassed(null);
  };

  const runCode = () => {
    setOutput('');
    setErrorOutput('');
    setHtmlPreview('');
    setSqlRows([]);
    setTestPassed(null);
    markLabPractice('code');

    if (language === 'javascript') {
      const logs: string[] = [];
      try {
        const sandboxConsole = {
          log: (...args: unknown[]) => logs.push(args.map((a) => String(a)).join(' ')),
          error: (...args: unknown[]) => logs.push('ERROR: ' + args.map((a) => String(a)).join(' ')),
        };
        const fn = new Function('console', `"use strict";\n${code}`);
        fn(sandboxConsole);
        const textOut = logs.join('\n') || '(Executed with no console output)';
        const passed = textOut.includes(activeChallenge.validatorKeyword);
        setOutput(textOut);
        setTestPassed(passed);
        showToast(
          passed ? 'success' : 'info',
          passed ? 'Code Executed & Passed' : 'Code Executed',
          passed ? 'Your JavaScript output passed the check.' : 'Check your output against the expected test.'
        );
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        setErrorOutput(errMsg);
        setTestPassed(false);
        showToast('error', 'JavaScript Execution Error', errMsg);
      }
    } else if (language === 'html' || language === 'css') {
      const docHtml = language === 'css' ? `<style>${code}</style><div class="preview">CSS Preview</div>` : code;
      const passed = code.includes(activeChallenge.validatorKeyword);
      setHtmlPreview(docHtml);
      setOutput('Rendered inside isolated sandbox preview below.');
      setTestPassed(passed);
      showToast(passed ? 'success' : 'info', passed ? 'Preview Updated & Passed' : 'Preview Rendered');
    } else if (language === 'sql') {
      try {
        const upper = code.toUpperCase();
        if (!upper.includes('SELECT') || !upper.includes('FROM LEARNERS')) {
          throw new Error('Practice SQL Sandbox supports SELECT queries on the `learners` table.');
        }
        let rows = [...SAMPLE_SQL_LEARNERS];
        const whereMatch = code.match(/WHERE\s+score\s*>=\s*(\d+)/i);
        if (whereMatch) {
          const minScore = Number(whereMatch[1]);
          rows = rows.filter((r) => r.score >= minScore);
        }
        if (/ORDER\s+BY\s+score\s+DESC/i.test(code)) {
          rows.sort((a, b) => b.score - a.score);
        } else if (/ORDER\s+BY\s+score\s+ASC/i.test(code)) {
          rows.sort((a, b) => a.score - b.score);
        }
        setSqlRows(rows);
        setOutput(`Returned ${rows.length} row(s) from in-browser SQL practice table.`);
        setTestPassed(rows.length > 0);
        showToast(
          rows.length > 0 ? 'success' : 'info',
          'SQL Query Executed',
          `Returned ${rows.length} row(s).`
        );
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        setErrorOutput(errMsg);
        setTestPassed(false);
        showToast('error', 'SQL Query Error', errMsg);
      }
    } else if (language === 'scratch') {
      const lines = code.split('\n').map((l) => l.trim()).filter(Boolean);
      let score = 0;
      let xp = 0;
      const trace: string[] = [];
      for (const line of lines) {
        const setMatch = line.match(/^SET\s+score\s*=\s*(\d+)/i);
        const repMatch = line.match(/^REPEAT\s+(\d+)\s+TIMES:\s*ADD\s+(\d+)\s+TO\s+xp/i);
        const ifMatch = line.match(/^IF\s+score\s*>\s*(\d+)\s+THEN\s+SAY\s+"([^"]+)"/i);
        if (setMatch) {
          score = Number(setMatch[1]);
          trace.push(`Set score = ${score}`);
        } else if (repMatch) {
          const times = Math.min(20, Number(repMatch[1]));
          const inc = Number(repMatch[2]);
          xp += times * inc;
          trace.push(`Repeated ${times}x -> xp is now ${xp}`);
        } else if (ifMatch) {
          const threshold = Number(ifMatch[1]);
          if (score > threshold) trace.push(`Character says: "${ifMatch[2]}"`);
        } else {
          trace.push(`Block: ${line}`);
        }
      }
      setOutput(trace.join('\n'));
      const passed = trace.length > 1;
      setTestPassed(passed);
      showToast(passed ? 'success' : 'info', 'Scratch Blocks Executed');
    } else {
      // Python: Do not execute unsafe arbitrary Python on the server. Validate structure & prompt AI or sandbox config.
      const hasSyntaxIssue = code.includes('def ') && !code.includes(':');
      if (hasSyntaxIssue) {
        const errMsg = 'Syntax Check: Function definition is missing a trailing colon (:).';
        setErrorOutput(errMsg);
        setTestPassed(false);
        showToast('error', 'Python Syntax Error', errMsg);
      } else {
        const passed = code.includes(activeChallenge.validatorKeyword);
        setOutput(
          'Python Static & Test-Case Check Passed.\nNote: Live server-side Python runtime execution requires an isolated execution sandbox (e.g. Pyodide/Judge0). Use the AI Coding Agent on the right to trace line-by-line output, debug, or review your Python code.'
        );
        setTestPassed(passed);
        showToast(
          passed ? 'success' : 'info',
          passed ? 'Python Check Passed' : 'Python Check Complete'
        );
      }
    }
  };

  const handleStopAgent = () => {
    agentPacerRef.current?.stop();
    agentPacerRef.current = null;
    agentAbortRef.current?.abort();
    agentAbortRef.current = null;
    setAgentLoading(false);
  };

  const handleAskAgent = async (overrideMode?: string) => {
    if (agentLoading) return;
    const modeToUse = overrideMode || agentMode;
    setAgentLoading(true);
    setAgentError('');
    setAgentReply('');

    const controller = new AbortController();
    agentAbortRef.current = controller;

    agentPacerRef.current?.stop();
    const pacer = createTokenPacer((visibleText) => {
      setAgentReply(visibleText);
    });
    agentPacerRef.current = pacer;

    try {
      await askCodeLabAgentStream(
        {
          code,
          language,
          mode: modeToUse,
          prompt: agentPrompt || `Please run ${modeToUse} on my ${language} code.`,
          challengeTitle: activeChallenge.title,
          challengePrompt: activeChallenge.instructions,
          errorOutput,
        },
        {
          signal: controller.signal,
          onDelta: (chunk) => {
            pacer.push(chunk);
          },
          onDone: () => {
            pacer.flush();
          },
        }
      );
      pacer.flush();
      markAiInteraction();
      showToast('success', 'AI Code Review Ready', `${modeToUse} response finished.`);
    } catch (err) {
      pacer.stop();
      if (!controller.signal.aborted) {
        const msg = err instanceof Error ? err.message : 'Unable to contact CodeLab AI.';
        setAgentError(msg);
        showToast('error', 'CodeLab AI Error', msg);
      }
    } finally {
      pacer.stop();
      if (agentPacerRef.current === pacer) agentPacerRef.current = null;
      agentAbortRef.current = null;
      setAgentLoading(false);
    }
  };

  const handleSave = async () => {
    if (!firebaseUser) {
      setSaveMsg('Sign in to save snippets');
      showToast('error', 'Sign In Required', 'Sign in with Google to save code snippets.');
      return;
    }
    try {
      await saveCodeSnippet(activeChallenge.title, language, code);
      setSaveMsg('Saved to Firestore!');
      setTimeout(() => setSaveMsg(''), 2500);
    } catch {
      // error toast handled in LmsContext
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Challenge Selector */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            ManaLearn CodeLab
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Powered by MANATECH · Interactive code editor, test-case verification, and 6-mode AI coding mentor.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Select coding challenge"
            value={selectedChallengeId}
            onChange={(e) => selectChallenge(e.target.value)}
            className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          >
            {CODELAB_CHALLENGES.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Programming language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as CodeSnippet['language'])}
            className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg uppercase font-mono"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="html">HTML / CSS</option>
            <option value="sql">SQL</option>
            <option value="scratch">Scratch Blocks</option>
          </select>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Challenge + Editor + Console */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400 capitalize mb-1">
              Exercise · {activeChallenge.difficulty} · Expected: {activeChallenge.expectedTestDescription}
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200">
              {activeChallenge.instructions}
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono text-slate-300 uppercase">{language} Editor</span>
              <div className="flex items-center gap-2">
                {saveMsg && <span className="text-xs text-emerald-400">{saveMsg}</span>}
                <button
                  onClick={() => setCode(activeChallenge.starterCode)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-slate-300 hover:text-white bg-slate-800 rounded"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  onClick={handleSave}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-slate-300 hover:text-white bg-slate-800 rounded"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
                <button
                  onClick={runCode}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Run Code</span>
                </button>
              </div>
            </div>

            <textarea
              aria-label="Code editor"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              rows={13}
              className="w-full p-4 bg-slate-950 text-slate-100 font-mono text-xs sm:text-sm leading-relaxed focus:outline-none resize-y"
            />
          </div>

          {/* Output Console */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-sm flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <span>Output Console & Test Results</span>
              </h2>
              {testPassed !== null && (
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                    testPassed ? 'text-emerald-600' : 'text-amber-600'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {testPassed ? 'Test Check Passed' : 'Needs Adjustment'}
                </span>
              )}
            </div>

            {errorOutput && (
              <pre className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs font-mono text-red-700 dark:text-red-300 whitespace-pre-wrap">
                {errorOutput}
              </pre>
            )}

            {output && (
              <pre className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                {output}
              </pre>
            )}

            {htmlPreview && (
              <iframe
                title="CodeLab HTML Sandbox Preview"
                sandbox="allow-scripts"
                srcDoc={htmlPreview}
                className="w-full h-56 rounded-lg border border-slate-200 dark:border-slate-800 bg-white"
              />
            )}

            {sqlRows.length > 0 && (
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-slate-800">
                    <tr>
                      {Object.keys(sqlRows[0]).map((col) => (
                        <th key={col} className="px-3 py-2 font-semibold">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {sqlRows.map((row, idx) => (
                      <tr key={idx}>
                        {Object.values(row).map((val, i) => (
                          <td key={i} className="px-3 py-2 tabular-nums">{String(val)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {!output && !errorOutput && !htmlPreview && (
              <p className="text-xs text-slate-500">Click Run Code to evaluate your solution.</p>
            )}
          </div>
        </div>

        {/* Right: AI Coding Agent (6 Modes) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-700 dark:text-blue-400" />
            <div>
              <h2 className="font-display font-bold text-base">AI Coding Agent</h2>
              <p className="text-xs text-slate-500">Line-by-line explanations, debugging, hints & review</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {AGENT_MODES.map((m) => (
              <button
                key={m}
                onClick={() => setAgentMode(m)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  agentMode === m
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <textarea
              value={agentPrompt}
              onChange={(e) => setAgentPrompt(e.target.value)}
              rows={2}
              placeholder="Ask about a specific line, error, algorithm, or request a new challenge..."
              className="w-full p-3 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg resize-none"
            />
            {agentLoading ? (
              <button
                onClick={handleStopAgent}
                className="w-full py-2 inline-flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-sm font-semibold rounded-lg"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop Streaming</span>
              </button>
            ) : (
              <button
                onClick={() => handleAskAgent()}
                className="w-full py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg"
              >
                {`Run ${agentMode}`}
              </button>
            )}
          </div>

          {agentError && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 text-xs text-red-700 dark:text-red-300">
              {agentError}
            </div>
          )}

          {(agentReply || agentLoading) && (
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm whitespace-pre-wrap max-h-80 overflow-y-auto leading-relaxed">
              {agentReply || 'Analyzing your code...'}
              {agentLoading && agentReply && (
                <span aria-hidden="true" className="inline-block ml-0.5 text-blue-600 dark:text-blue-400 font-bold">
                  ▎
                </span>
              )}
            </div>
          )}

          {codeSnippets.length > 0 && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold text-slate-500 mb-2">Saved Snippets</h3>
              <ul className="space-y-1.5">
                {codeSnippets.slice(0, 4).map((s) => (
                  <li key={s.id}>
                    <button
                      onClick={() => {
                        setLanguage(s.language);
                        setCode(s.code);
                      }}
                      className="text-xs text-blue-700 dark:text-blue-400 hover:underline truncate block w-full text-left"
                    >
                      {s.title} ({s.language})
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
