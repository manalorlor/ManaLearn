import React, { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BookPlus, CheckCircle2, ClipboardCheck, Megaphone } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { CourseCategory, DifficultyLevel } from '../types/lms';

const COURSE_ANALYTICS_SAMPLE = [
  { name: 'Excel Beg.', completion: 86, avgScore: 84 },
  { name: 'Excel Int.', completion: 72, avgScore: 79 },
  { name: 'Word Mastery', completion: 81, avgScore: 88 },
  { name: 'PowerPoint', completion: 78, avgScore: 85 },
  { name: 'Python', completion: 69, avgScore: 76 },
  { name: 'AI Prompting', completion: 84, avgScore: 90 },
];

export const InstructorConsole: React.FC<{ initialTab?: 'overview' | 'builder' | 'grading' }> = ({
  initialTab = 'overview',
}) => {
  const {
    courses,
    submissions,
    gradeSubmission,
    createCustomCourse,
    createAssignment,
    createAnnouncement,
    firebaseUser,
  } = useLms();

  const [tab, setTab] = useState<'overview' | 'builder' | 'grading'>(initialTab);

  // Course Builder Form
  const [cTitle, setCTitle] = useState('');
  const [cCategory, setCCategory] = useState<CourseCategory>('Microsoft Excel');
  const [cLevel, setCLevel] = useState<DifficultyLevel>('beginner');
  const [cHours, setCHours] = useState(8);
  const [cDesc, setCDesc] = useState('');
  const [courseMsg, setCourseMsg] = useState('');

  // Assignment Builder Form
  const [aCourseId, setACourseId] = useState(courses[0]?.id || 'excel-beginners');
  const [aTitle, setATitle] = useState('');
  const [aType, setAType] = useState('Spreadsheet Submission');
  const [aDue, setADue] = useState('2026-12-22');
  const [aInstr, setAInstr] = useState('');
  const [assignMsg, setAssignMsg] = useState('');

  // Announcement Form
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annMsg, setAnnMsg] = useState('');

  // Grading State
  const [gradeInputs, setGradeInputs] = useState<Record<string, { grade: number; feedback: string }>>({});

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    try {
      await createCustomCourse({
        title: cTitle,
        category: cCategory,
        level: cLevel,
        description: cDesc,
        durationHours: cHours,
      });
      setCTitle('');
      setCDesc('');
      setCourseMsg('Course created and published to the course library!');
    } catch {
      // error toast handled in LmsContext
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    try {
      await createAssignment({
        courseId: aCourseId,
        title: aTitle,
        type: aType,
        instructions: aInstr,
        dueDate: aDue,
      });
      setATitle('');
      setAInstr('');
      setAssignMsg('Assignment added for learners!');
    } catch {
      // error toast handled in LmsContext
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    try {
      await createAnnouncement(annTitle, annBody);
      setAnnTitle('');
      setAnnBody('');
      setAnnMsg('Announcement posted to Community!');
    } catch {
      // error toast handled in LmsContext
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Instructor Studio
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Build courses, author assignments, review submissions, and monitor cohort performance.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            onClick={() => setTab('overview')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md ${tab === 'overview' ? 'bg-white dark:bg-slate-900 shadow-sm' : ''}`}
          >
            Analytics & Announcements
          </button>
          <button
            onClick={() => setTab('builder')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md ${tab === 'builder' ? 'bg-white dark:bg-slate-900 shadow-sm' : ''}`}
          >
            Course & Assignment Builder
          </button>
          <button
            onClick={() => setTab('grading')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md ${tab === 'grading' ? 'bg-white dark:bg-slate-900 shadow-sm' : ''}`}
          >
            Grading Queue ({submissions.length})
          </button>
        </div>
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <h2 className="font-display font-bold text-base mb-1">Course Completion & Quiz Scores</h2>
            <p className="text-xs text-slate-500 mb-4">Sample cohort performance across active courses</p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={COURSE_ANALYTICS_SAMPLE}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} unit="%" />
                  <Tooltip />
                  <Bar dataKey="completion" name="Completion %" fill="#1d4ed8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="avgScore" name="Avg Quiz %" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <form
            onSubmit={handleCreateAnnouncement}
            className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <h2 className="font-display font-bold text-base">Post Cohort Announcement</h2>
            </div>
            {annMsg && <p className="text-xs text-emerald-600">{annMsg}</p>}
            <input
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement title"
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
            <textarea
              required
              rows={4}
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              placeholder="Share live office hours, deadline updates, or study reminders..."
              className="w-full p-3 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg"
            >
              Publish Announcement
            </button>
          </form>
        </div>
      )}

      {tab === 'builder' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleCreateCourse}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <BookPlus className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              <h2 className="font-display font-bold text-lg">Create New Course</h2>
            </div>
            {courseMsg && <p className="text-xs text-emerald-600">{courseMsg}</p>}

            <input
              type="text"
              required
              value={cTitle}
              onChange={(e) => setCTitle(e.target.value)}
              placeholder="Course Title (e.g. Excel Financial Modeling)"
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
            />

            <div className="grid grid-cols-3 gap-3">
              <select
                value={cCategory}
                onChange={(e) => setCCategory(e.target.value as CourseCategory)}
                className="col-span-2 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
              >
                <option>Microsoft Excel</option>
                <option>Microsoft Word</option>
                <option>Microsoft PowerPoint</option>
                <option>Programming and Coding</option>
                <option>Computer and Digital Skills</option>
                <option>AI and Emerging Technology</option>
              </select>
              <select
                value={cLevel}
                onChange={(e) => setCLevel(e.target.value as DifficultyLevel)}
                className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg capitalize"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Estimated Duration (Hours)</label>
              <input
                type="number"
                min={1}
                max={200}
                value={cHours}
                onChange={(e) => setCHours(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
              />
            </div>

            <textarea
              required
              rows={4}
              value={cDesc}
              onChange={(e) => setCDesc(e.target.value)}
              placeholder="Course overview, modules, and learning outcomes..."
              className="w-full p-3 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
            />

            <button
              type="submit"
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg"
            >
              Publish Course to Library
            </button>
          </form>

          <form
            onSubmit={handleCreateAssignment}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              <h2 className="font-display font-bold text-lg">Create Course Assignment</h2>
            </div>
            {assignMsg && <p className="text-xs text-emerald-600">{assignMsg}</p>}

            <select
              value={aCourseId}
              onChange={(e) => setACourseId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>

            <input
              type="text"
              required
              value={aTitle}
              onChange={(e) => setATitle(e.target.value)}
              placeholder="Assignment Title"
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
            />

            <div className="grid grid-cols-2 gap-3">
              <select
                value={aType}
                onChange={(e) => setAType(e.target.value)}
                className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
              >
                <option>Spreadsheet Submission</option>
                <option>Document Submission</option>
                <option>Presentation Submission</option>
                <option>Coding Submission</option>
                <option>Project Submission</option>
              </select>
              <input
                type="date"
                value={aDue}
                onChange={(e) => setADue(e.target.value)}
                className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
              />
            </div>

            <textarea
              required
              rows={4}
              value={aInstr}
              onChange={(e) => setAInstr(e.target.value)}
              placeholder="Detailed assignment instructions & grading rubric..."
              className="w-full p-3 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
            />

            <button
              type="submit"
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg"
            >
              Create Assignment
            </button>
          </form>
        </div>
      )}

      {tab === 'grading' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="font-display font-bold text-lg">Student Assignment Submissions</h2>
          {submissions.length === 0 ? (
            <p className="text-sm text-slate-500">No learner submissions received yet.</p>
          ) : (
            <div className="space-y-4">
              {submissions.map((sub) => {
                const draft = gradeInputs[sub.id] || { grade: sub.grade || 85, feedback: sub.feedback || '' };
                return (
                  <div
                    key={sub.id}
                    className="p-4 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-sm">
                        {sub.userName} · Assignment: {sub.assignmentId}
                      </span>
                      <span className="capitalize font-semibold text-blue-700 dark:text-blue-400">
                        Status: {sub.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-3 rounded-lg whitespace-pre-wrap">
                      {sub.content}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={draft.grade}
                        onChange={(e) =>
                          setGradeInputs((prev) => ({
                            ...prev,
                            [sub.id]: { ...draft, grade: Number(e.target.value) },
                          }))
                        }
                        className="w-28 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg tabular-nums"
                      />
                      <input
                        type="text"
                        value={draft.feedback}
                        onChange={(e) =>
                          setGradeInputs((prev) => ({
                            ...prev,
                            [sub.id]: { ...draft, feedback: e.target.value },
                          }))
                        }
                        placeholder="Write constructive feedback..."
                        className="flex-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
                      />
                      <button
                        onClick={() => void gradeSubmission(sub.id, 'graded', draft.grade, draft.feedback).catch(() => {})}
                        className="inline-flex items-center gap-1 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark Graded</span>
                      </button>
                      <button
                        onClick={() => void gradeSubmission(sub.id, 'returned', draft.grade, draft.feedback).catch(() => {})}
                        className="px-3 py-2 border border-slate-200 dark:border-slate-700 text-xs font-semibold rounded-lg"
                      >
                        Return for Correction
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
