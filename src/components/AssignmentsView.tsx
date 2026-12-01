import React, { useState } from 'react';
import { CheckCircle2, FileUp, Send } from 'lucide-react';
import { useLms } from '../context/LmsContext';

export const AssignmentsView: React.FC = () => {
  const { assignments, submissions, submitAssignment, firebaseUser, authReady, profile, openAuthModal, courses, showToast } = useLms();

  const [selectedAssignmentId, setSelectedAssignmentId] = useState(assignments[0]?.id || '');
  const [content, setContent] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent, assignmentId: string, courseId: string) => {
    e.preventDefault();
    if (!firebaseUser) {
      if (authReady) openAuthModal('signup');
      return;
    }
    if (!content.trim()) {
      showToast('error', 'Missing Solution', 'Please enter your solution or project notes before submitting.');
      return;
    }
    setSubmitting(true);
    setMessage('');
    try {
      await submitAssignment(assignmentId, courseId, content, attachmentUrl);
      setContent('');
      setAttachmentUrl('');
      setMessage('Assignment submitted successfully! Your instructor can now review and grade it.');
    } catch {
      // error toast handled in LmsContext
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Assignments & Practical Projects
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Submit spreadsheet, document, presentation, and coding projects for instructor feedback.
        </p>
      </div>

      {message && (
        <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-sm text-emerald-800 dark:text-emerald-200">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Assignment List */}
        <div className="lg:col-span-5 space-y-3">
          {assignments.map((a) => {
            const sub = submissions.find((s) => s.assignmentId === a.id && s.userId === firebaseUser?.uid);
            const courseName = a.courseTitle || courses.find((c) => c.id === a.courseId)?.title || a.courseId;
            const active = selectedAssignmentId === a.id;

            return (
              <button
                key={a.id}
                onClick={() => setSelectedAssignmentId(a.id)}
                className={`w-full text-left p-5 rounded-xl border transition-colors ${
                  active
                    ? 'bg-white dark:bg-slate-900 border-blue-700'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                  {courseName} · {a.type}
                </div>
                <div className="font-display font-bold text-base text-slate-900 dark:text-white mb-2">
                  {a.title}
                </div>
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="text-slate-500">Due {a.dueDate}</span>
                  {sub ? (
                    <span className={`font-semibold capitalize ${sub.status === 'graded' ? 'text-emerald-600' : 'text-blue-700 dark:text-blue-400'}`}>
                      {sub.status}{sub.status === 'graded' ? ` (${sub.grade}%)` : ''}
                    </span>
                  ) : (
                    <span className="text-amber-600 font-medium">Pending</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Assignment Detail & Submission Form */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          {(() => {
            const active = assignments.find((a) => a.id === selectedAssignmentId) || assignments[0];
            if (!active) return <p className="text-sm text-slate-500">No assignments available.</p>;
            const existingSub = submissions.find((s) => s.assignmentId === active.id && s.userId === firebaseUser?.uid);

            return (
              <div className="space-y-5">
                <div>
                  <div className="text-xs text-slate-500 mb-1 tabular-nums">
                    {active.type} · Due {active.dueDate}
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {active.title}
                  </h2>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {active.instructions}
                </p>

                {existingSub && (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        Submission Status: <span className="capitalize">{existingSub.status}</span>
                      </span>
                      {existingSub.status === 'graded' && (
                        <span className="tabular-nums text-sm">Grade: {existingSub.grade} / 100</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                      {existingSub.content}
                    </p>
                    {existingSub.feedback && (
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-blue-800 dark:text-blue-300">
                        <strong>Instructor Feedback:</strong> {existingSub.feedback}
                      </div>
                    )}
                  </div>
                )}

                {(!existingSub || existingSub.status === 'returned') && (
                  <form onSubmit={(e) => handleSubmit(e, active.id, active.courseId)} className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        Your Solution / Project Notes / Code
                      </label>
                      <textarea
                        required
                        rows={5}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Paste your formulas, code, report summary, or project reflection..."
                        className="w-full p-3 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        Optional Project Link or File Reference
                      </label>
                      <div className="flex items-center gap-2">
                        <FileUp className="w-4 h-4 text-slate-400 shrink-0" />
                        <input
                          type="text"
                          value={attachmentUrl}
                          onChange={(e) => setAttachmentUrl(e.target.value)}
                          placeholder="https://... or filename (e.g. Student_Performance.xlsx)"
                          className="flex-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
                        />
                      </div>
                    </div>

                    {firebaseUser && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Submitting as <span className="font-semibold text-slate-800 dark:text-slate-200">{profile?.displayName || firebaseUser.displayName || 'Learner'}</span>
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting || !authReady}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-sm font-semibold rounded-lg"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? 'Submitting...' : !authReady ? 'Checking session...' : firebaseUser ? 'Submit Assignment' : 'Sign In to Submit'}</span>
                    </button>
                  </form>
                )}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};
