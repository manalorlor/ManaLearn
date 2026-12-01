import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Code2,
  FileCheck2,
  Flame,
  Mic,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLms } from '../context/LmsContext';
import { BUILTIN_QUIZZES, SAMPLE_WEEKLY_ACTIVITY } from '../data/curriculum';
import { fetchAiRecommendations } from '../services/aiService';

export const StudentDashboard: React.FC = () => {
  const {
    profile,
    courses,
    enrollments,
    quizAttempts,
    assignments,
    submissions,
    badges,
    setActiveView,
    setSelectedCourseId,
    setSelectedLessonId,
    enrollInCourse,
    markAiInteraction,
    showToast,
  } = useLms();

  const [aiInsight, setAiInsight] = useState<string>('');
  const [aiRecs, setAiRecs] = useState<{ courseId: string; courseTitle: string; reason: string; focusSkill: string }[]>([]);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [recsError, setRecsError] = useState('');

  const enrolledCourses = enrollments
    .map((e) => ({
      enrollment: e,
      course: courses.find((c) => c.id === e.courseId),
    }))
    .filter((item) => Boolean(item.course));

  const completedCount = enrollments.filter((e) => e.status === 'completed').length;
  const avgProgress =
    enrollments.length > 0
      ? Math.round(enrollments.reduce((acc, e) => acc + e.progressPercent, 0) / enrollments.length)
      : 0;
  const earnedBadges = badges.filter((b) => b.earned);
  const continueItem = enrolledCourses[0];
  const recommendedCourses = courses.filter((c) => !enrollments.some((e) => e.courseId === c.id)).slice(0, 3);

  const pendingAssignments = assignments.filter(
    (a) => !submissions.some((s) => s.assignmentId === a.id)
  );

  const handleGenerateAiRecommendations = async () => {
    setLoadingRecs(true);
    setRecsError('');
    try {
      const completedTitles = enrolledCourses
        .filter((item) => item.enrollment.status === 'completed')
        .map((item) => item.course!.title);
      const data = await fetchAiRecommendations({
        completedCourses: completedTitles,
        quizScores: quizAttempts.map((q) => ({ courseId: q.courseId, scorePercent: q.scorePercent })),
        goals: `Build practical ${profile?.preferredDifficulty || 'beginner'} fluency in Office, Python, and AI tools`,
        availableCourses: courses.map((c) => ({
          id: c.id,
          title: c.title,
          category: c.category,
          level: c.level,
        })),
      });
      setAiInsight(data.adaptiveInsight || '');
      setAiRecs(data.recommendations || []);
      markAiInteraction();
      showToast('success', 'AI Recommendations Ready', 'Personalized learning path updated.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not fetch AI recommendations.';
      setRecsError(msg);
      showToast('error', 'Recommendation Error', msg);
    } finally {
      setLoadingRecs(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {profile?.photoURL ? (
            <img
              src={profile.photoURL}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-full object-cover border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-blue-700 text-white font-display font-bold text-lg flex items-center justify-center">
              {(profile?.displayName || 'M').charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Welcome back, {profile?.displayName || 'Learner'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              Level <span className="tabular-nums font-semibold">{profile?.level || 1}</span>
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">{profile?.xp || 0}</span> XP
              <span aria-hidden="true"> · </span>
              Preferred track: <span className="capitalize">{profile?.preferredDifficulty || 'beginner'}</span>
            </p>
          </div>
        </div>

        {/* Quick Access Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setActiveView('ai-assistant')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>Ask ManaLearn AI</span>
          </button>
          <button
            onClick={() => setActiveView('codelab')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Code2 className="w-4 h-4" />
            <span>CodeLab</span>
          </button>
          <button
            onClick={() => setActiveView('voice-learning')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Mic className="w-4 h-4" />
            <span>Voice Learning</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Overall Progress</span>
            <TrendingUp className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          </div>
          <div className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {avgProgress}%
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {enrolledCourses.length} enrolled · {completedCount} completed
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Learning Streak</span>
            <Flame className="w-4 h-4 text-amber-600" />
          </div>
          <div className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {profile?.streakDays || 1} Days
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Consistent daily practice
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Total Learning Hours</span>
            <BookOpen className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          </div>
          <div className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {profile?.totalHours || 1.5} hrs
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Across courses & labs
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Badges Earned</span>
            <Award className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {earnedBadges.length} / {badges.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {quizAttempts.length} quizzes attempted
          </div>
        </div>
      </div>

      {/* Continue Learning & Weekly Activity Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-4">
              Continue Learning
            </h2>
            {continueItem && continueItem.course ? (
              <div>
                <div className="aspect-[16/9] rounded-lg overflow-hidden mb-4 bg-slate-100 dark:bg-slate-800">
                  <img
                    src={continueItem.course.thumbnail}
                    alt={continueItem.course.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                  {continueItem.course.category} · {continueItem.course.level}
                </div>
                <h3 className="font-display font-bold text-slate-900 dark:text-white text-base mb-2">
                  {continueItem.course.title}
                </h3>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-2">
                  <div
                    className="h-full bg-blue-700 dark:bg-blue-500 rounded-full transition-all"
                    style={{ width: `${continueItem.enrollment.progressPercent}%` }}
                  />
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mb-4">
                  {continueItem.enrollment.progressPercent}% complete · {continueItem.enrollment.completedLessons.length} lessons done
                </div>
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
                  You have not enrolled in a course yet. Start with Microsoft Excel for Beginners or Python Fundamentals.
                </p>
                <button
                  onClick={() => enrollInCourse('excel-beginners')}
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  Start Excel for Beginners
                </button>
              </div>
            )}
          </div>

          {continueItem && continueItem.course && (
            <button
              onClick={() => {
                setSelectedCourseId(continueItem.course!.id);
                setSelectedLessonId(
                  continueItem.enrollment.lastLessonId ||
                    continueItem.course!.modules[0].lessons[0].id
                );
                setActiveView('course-player');
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              <span>Resume Lesson</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Weekly Activity Chart */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Weekly Learning Activity
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sample weekly study hours & XP cadence
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SAMPLE_WEEKLY_ACTIVITY}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} unit="h" />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="hours" name="Study Hours" fill="#1d4ed8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Upcoming Assignments, Quizzes, and Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Upcoming Assignments
            </h2>
            <button
              onClick={() => setActiveView('assignments')}
              className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
            >
              View All
            </button>
          </div>
          {pendingAssignments.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              All current assignments submitted!
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {pendingAssignments.slice(0, 3).map((a) => (
                <li key={a.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">{a.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {a.type} · Due {a.dueDate}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Available Quizzes
            </h2>
            <button
              onClick={() => setActiveView('assessments')}
              className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
            >
              Open Assessments
            </button>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {BUILTIN_QUIZZES.map((q) => (
              <li key={q.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">{q.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 capitalize tabular-nums">
                    {q.level} · {q.questions.length} questions · {q.durationMinutes} min
                  </div>
                </div>
                <FileCheck2 className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Recent Badges
            </h2>
            <button
              onClick={() => setActiveView('achievements')}
              className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
            >
              All Badges
            </button>
          </div>
          <ul className="space-y-3">
            {badges.slice(0, 4).map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-2 text-sm">
                <div>
                  <div className={`font-medium ${b.earned ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'}`}>
                    {b.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{b.requirement}</div>
                </div>
                <span className={`text-xs font-semibold tabular-nums ${b.earned ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                  {b.earned ? 'Earned' : `+${b.xpReward} XP`}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* AI Personalized Recommendations */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              AI-Generated Learning Recommendations
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Adaptive suggestions tailored to your progress, quiz scores, and goals.
            </p>
          </div>
          <button
            onClick={handleGenerateAiRecommendations}
            disabled={loadingRecs}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loadingRecs ? 'Analyzing Progress...' : 'Refresh AI Recommendations'}</span>
          </button>
        </div>

        {recsError && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
            {recsError}
          </div>
        )}

        {aiInsight && (
          <div className="mb-5 p-4 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-sm text-slate-800 dark:text-slate-200">
            <strong className="font-semibold text-blue-800 dark:text-blue-300">ManaLearn AI Insight: </strong>
            {aiInsight}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {(aiRecs.length > 0 ? aiRecs : recommendedCourses.map((c) => ({
            courseId: c.id,
            courseTitle: c.title,
            reason: c.description,
            focusSkill: `${c.category} · ${c.level}`,
          }))).map((rec) => (
            <div
              key={rec.courseId}
              className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="text-xs text-blue-700 dark:text-blue-400 font-medium mb-1">
                  {rec.focusSkill}
                </div>
                <h3 className="font-display font-bold text-slate-900 dark:text-white text-base mb-2">
                  {rec.courseTitle}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                  {rec.reason}
                </p>
              </div>
              <button
                onClick={() => enrollInCourse(rec.courseId)}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline self-start"
              >
                <span>Open Course</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
