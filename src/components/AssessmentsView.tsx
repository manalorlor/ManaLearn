import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Sparkles, XCircle } from 'lucide-react';
import { BUILTIN_QUIZZES, useLms } from '../context/LmsContext';
import { generateAiQuiz } from '../services/aiService';
import { DifficultyLevel, Quiz, QuizQuestion } from '../types/lms';

export const AssessmentsView: React.FC = () => {
  const { quizAttempts, recordQuizAttempt, firebaseUser, markAiInteraction, showToast } = useLms();

  const [quizzes, setQuizzes] = useState<Quiz[]>(BUILTIN_QUIZZES);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [randomize, setRandomize] = useState(true);

  // AI Quiz Generator state
  const [aiTopic, setAiTopic] = useState('Excel XLOOKUP and PivotTables');
  const [aiCategory, setAiCategory] = useState('Microsoft Excel');
  const [aiDifficulty, setAiDifficulty] = useState<DifficultyLevel>('intermediate');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  useEffect(() => {
    if (!activeQuiz || submitted) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          void handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [activeQuiz, submitted]);

  const startQuiz = (quiz: Quiz) => {
    const qs = randomize
      ? [...quiz.questions].sort(() => Math.random() - 0.5)
      : [...quiz.questions];
    setActiveQuiz(quiz);
    setQuestions(qs);
    setCurrentIdx(0);
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(quiz.durationMinutes * 60);
  };

  const handleGenerateAiQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiLoading(true);
    setAiError('');
    try {
      const res = await generateAiQuiz({
        topic: aiTopic,
        category: aiCategory,
        difficulty: aiDifficulty,
        count: 5,
      });
      const newQuiz: Quiz = {
        id: `ai-quiz-${Date.now()}`,
        courseId: 'excel-beginners',
        courseTitle: aiCategory,
        title: res.title || `${aiTopic} AI Practice Quiz`,
        level: aiDifficulty,
        durationMinutes: 10,
        passMarkPercent: 70,
        questions: res.questions,
      };
      setQuizzes((prev) => [newQuiz, ...prev]);
      markAiInteraction();
      showToast('success', 'AI Practice Quiz Ready', newQuiz.title);
      startQuiz(newQuiz);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to generate AI quiz.';
      setAiError(msg);
      showToast('error', 'Quiz Generation Failed', msg);
    } finally {
      setAiLoading(false);
    }
  };

  const computeScore = () => {
    if (questions.length === 0) return 0;
    let correct = 0;
    for (const q of questions) {
      const ans = (answers[q.id] || '').trim().toLowerCase();
      const target = q.correctAnswer.trim().toLowerCase();
      if (ans && ans === target) correct += 1;
    }
    return Math.round((correct / questions.length) * 100);
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz || submitted) return;
    setSubmitted(true);
    const score = computeScore();
    const passed = score >= activeQuiz.passMarkPercent;
    if (firebaseUser) {
      try {
        await recordQuizAttempt(
          activeQuiz.id,
          activeQuiz.courseId,
          score,
          passed,
          questions.length
        );
      } catch {
        // error toast handled in LmsContext
      }
    } else {
      showToast(
        passed ? 'success' : 'error',
        passed ? 'Quiz Passed!' : 'Review Recommended',
        `Score: ${score}% (Sign in to save attempt history).`
      );
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (activeQuiz) {
    const activeQ = questions[currentIdx];
    const score = computeScore();
    const passed = score >= activeQuiz.passMarkPercent;

    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500 capitalize">
              {activeQuiz.courseTitle} · {activeQuiz.level} · Pass mark {activeQuiz.passMarkPercent}%
            </div>
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {activeQuiz.title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-sm font-mono tabular-nums px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <Clock className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              {formatTimer(secondsLeft)}
            </span>
            <button
              onClick={() => setActiveQuiz(null)}
              className="px-3 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              Exit Quiz
            </button>
          </div>
        </div>

        {!submitted && activeQ ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
            {/* Question Navigation Numbers */}
            <div className="flex flex-wrap gap-1.5">
              {questions.map((q, idx) => (
                <button
                  key={q.id}
                  onClick={() => setCurrentIdx(idx)}
                  className={`w-8 h-8 rounded-lg text-xs font-semibold tabular-nums ${
                    idx === currentIdx
                      ? 'bg-blue-700 text-white'
                      : answers[q.id]
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <div>
              <div className="text-xs text-slate-500 capitalize mb-2">
                Question {currentIdx + 1} of {questions.length} · {activeQ.type.replace('-', ' ')}
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-4">
                {activeQ.prompt}
              </h2>

              {activeQ.options && activeQ.options.length > 0 ? (
                <div className="space-y-2.5">
                  {activeQ.options.map((opt) => {
                    const selected = answers[activeQ.id] === opt;
                    return (
                      <button
                        key={opt}
                        onClick={() => setAnswers((prev) => ({ ...prev, [activeQ.id]: opt }))}
                        className={`w-full text-left p-3.5 rounded-lg border text-sm transition-colors ${
                          selected
                            ? 'border-blue-700 bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100 font-medium'
                            : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <input
                  type="text"
                  value={answers[activeQ.id] || ''}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [activeQ.id]: e.target.value }))}
                  placeholder="Type your exact answer..."
                  className="w-full px-4 py-3 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => i - 1)}
                className="px-4 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg disabled:opacity-40"
              >
                Previous
              </button>

              {currentIdx < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="px-4 py-2 text-sm font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-lg"
                >
                  Next Question
                </button>
              ) : (
                <button
                  onClick={handleSubmitQuiz}
                  className="px-5 py-2 text-sm font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg"
                >
                  Submit Assessment
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="font-display text-2xl font-bold tabular-nums">
                  Score: {score}% — {passed ? 'Passed' : 'Review Recommended'}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {passed
                    ? 'Great work! Your attempt has been recorded.'
                    : 'Review the explanations below and retake to build mastery.'}
                </p>
              </div>
              <button
                onClick={() => startQuiz(activeQuiz)}
                className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg"
              >
                Retake Quiz
              </button>
            </div>

            <div className="space-y-4">
              {questions.map((q, idx) => {
                const userAns = (answers[q.id] || '').trim();
                const isCorrect = userAns.toLowerCase() === q.correctAnswer.trim().toLowerCase();
                return (
                  <div key={q.id} className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold text-sm">
                        {idx + 1}. {q.prompt}
                      </div>
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                      )}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      Your answer: <span className="font-semibold">{userAns || '(No answer)'}</span> · Correct answer:{' '}
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">{q.correctAnswer}</span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {q.explanation}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Quizzes, Tests & Assessments
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Practice across beginner, intermediate, and advanced assessments or generate custom AI quizzes.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
          <input type="checkbox" checked={randomize} onChange={(e) => setRandomize(e.target.checked)} />
          <span>Randomise Question Order</span>
        </label>
      </div>

      {/* AI Quiz Generator */}
      <form
        onSubmit={handleGenerateAiQuiz}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          <h2 className="font-display font-bold text-base">Generate Custom Practice Quiz with ManaLearn AI</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            required
            value={aiTopic}
            onChange={(e) => setAiTopic(e.target.value)}
            placeholder="Topic (e.g. Python Loops)"
            className="sm:col-span-2 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
          <select
            value={aiCategory}
            onChange={(e) => setAiCategory(e.target.value)}
            className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
          >
            <option>Microsoft Excel</option>
            <option>Microsoft Word</option>
            <option>Microsoft PowerPoint</option>
            <option>Programming and Coding</option>
            <option>Computer and Digital Skills</option>
            <option>AI and Emerging Technology</option>
          </select>
          <select
            value={aiDifficulty}
            onChange={(e) => setAiDifficulty(e.target.value as DifficultyLevel)}
            className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg capitalize"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>

        {aiError && <p className="text-xs text-red-600">{aiError}</p>}

        <button
          type="submit"
          disabled={aiLoading}
          className="px-4 py-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-sm font-semibold rounded-lg"
        >
          {aiLoading ? 'Generating Quiz...' : 'Generate & Start AI Quiz'}
        </button>
      </form>

      {/* Available Quizzes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {quizzes.map((quiz) => (
          <div
            key={quiz.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="text-xs text-slate-500 capitalize mb-1">
                {quiz.courseTitle} · {quiz.level}
              </div>
              <h3 className="font-display font-bold text-base mb-2">{quiz.title}</h3>
              <p className="text-xs text-slate-500 tabular-nums">
                {quiz.questions.length} questions · {quiz.durationMinutes} min · Pass {quiz.passMarkPercent}%
              </p>
            </div>
            <button
              onClick={() => startQuiz(quiz)}
              className="w-full py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg"
            >
              Start Assessment
            </button>
          </div>
        ))}
      </div>

      {/* Recent Attempts */}
      {quizAttempts.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h2 className="font-display font-bold text-base mb-3">Attempt History & Topic Insights</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <tr>
                  <th className="py-2 pr-4">Course</th>
                  <th className="py-2 pr-4">Score</th>
                  <th className="py-2 pr-4">Result</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {quizAttempts.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2.5 pr-4 font-medium">{a.courseId}</td>
                    <td className="py-2.5 pr-4 tabular-nums">{a.scorePercent}%</td>
                    <td className="py-2.5 pr-4">
                      <span className={a.passed ? 'text-emerald-600 font-semibold' : 'text-amber-600 font-semibold'}>
                        {a.passed ? 'Passed' : 'Needs Review'}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-500">{a.completedAtLabel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
