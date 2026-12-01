import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileText,
  PlayCircle,
  Save,
  Sparkles,
  Square,
  Video,
  Volume2,
  X,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { ASSETS } from '../data/curriculum';
import { createTokenPacer, generateLessonSummaryStream } from '../services/aiService';
import { downloadTextFile } from '../utils/download';
import { downloadPdfStudyNote, StudyNotePdfOptions } from '../utils/pdfGenerator';

export const CoursePlayer: React.FC = () => {
  const {
    firebaseUser,
    courses,
    enrollments,
    selectedCourseId,
    selectedLessonId,
    setSelectedLessonId,
    setActiveView,
    enrollInCourse,
    toggleLessonComplete,
    toggleLessonBookmark,
    setLastVisitedLesson,
    saveLessonNote,
    loadLessonNote,
    issueCertificate,
    certificates,
    profile,
    markAiInteraction,
    showToast,
  } = useLms();

  const course = useMemo(
    () => courses.find((c) => c.id === selectedCourseId) || courses[0],
    [courses, selectedCourseId]
  );

  const flatLessons = useMemo(
    () =>
      course.modules.flatMap((m) =>
        m.lessons.map((l) => ({ moduleTitle: m.title, lesson: l }))
      ),
    [course]
  );

  const currentIdx = Math.max(
    0,
    flatLessons.findIndex((item) => item.lesson.id === selectedLessonId)
  );
  const activeEntry = flatLessons[currentIdx] || flatLessons[0];
  const activeLesson = activeEntry?.lesson;

  const enrollment = enrollments.find((e) => e.courseId === course.id);
  const isCompleted = enrollment?.completedLessons.includes(activeLesson?.id || '') || false;
  const isBookmarked = enrollment?.bookmarkedLessons.includes(activeLesson?.id || '') || false;
  const existingCert = certificates.find((c) => c.courseId === course.id);

  const [personalNote, setPersonalNote] = useState('');
  const [noteStatus, setNoteStatus] = useState('');
  const [practiceInput, setPracticeInput] = useState('');
  const [practiceFeedback, setPracticeFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [aiOutput, setAiOutput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [showOverview, setShowOverview] = useState(false);
  const [speakingLesson, setSpeakingLesson] = useState(false);
  const [previewPdf, setPreviewPdf] = useState<StudyNotePdfOptions | null>(null);

  const aiAbortRef = useRef<AbortController | null>(null);
  const aiPacerRef = useRef<ReturnType<typeof createTokenPacer> | null>(null);
  const notesSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    aiPacerRef.current?.stop();
    aiPacerRef.current = null;
    aiAbortRef.current?.abort();
    aiAbortRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingLesson(false);
    setAiLoading(false);
    setPracticeInput('');
    setPracticeFeedback(null);
    setAiOutput('');
    setAiError('');
    if (activeLesson && firebaseUser && enrollment) {
      void setLastVisitedLesson(course.id, activeLesson.id);
      void loadLessonNote(activeLesson.id).then((txt) => setPersonalNote(txt));
    }
  }, [activeLesson?.id, course.id, firebaseUser]);

  useEffect(() => {
    return () => {
      aiPacerRef.current?.stop();
      aiAbortRef.current?.abort();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSaveNote = async () => {
    if (!activeLesson) return;
    try {
      await saveLessonNote(course.id, activeLesson.id, personalNote);
      setNoteStatus('Saved');
      setTimeout(() => setNoteStatus(''), 2000);
    } catch {
      // error toast handled in LmsContext
    }
  };

  const handleCheckPractice = () => {
    if (!activeLesson?.practice) return;
    const expected = (activeLesson.practice.expectedSubstring || '').toLowerCase().replace(/\s+/g, '');
    const userVal = practiceInput.toLowerCase().replace(/\s+/g, '');
    if (expected && userVal.includes(expected)) {
      const msg = 'Correct! Your answer matches the expected pattern.';
      setPracticeFeedback({ ok: true, msg });
      showToast('success', 'Practice Correct', msg);
    } else {
      const msg = `Not quite yet. Hint: ${activeLesson.practice.expectedHint}`;
      setPracticeFeedback({
        ok: false,
        msg,
      });
      showToast('error', 'Check Your Answer', `Hint: ${activeLesson.practice.expectedHint}`);
    }
  };

  const handleStopAi = () => {
    aiPacerRef.current?.stop();
    aiPacerRef.current = null;
    aiAbortRef.current?.abort();
    aiAbortRef.current = null;
    setAiLoading(false);
    showToast('info', 'AI Generation Stopped');
  };

  const handleAiStudyHelper = async (action: 'summary' | 'revision_notes' | 'study_plan') => {
    if (!activeLesson || aiLoading) return;
    setAiLoading(true);
    setAiError('');
    setAiOutput('');

    const controller = new AbortController();
    aiAbortRef.current = controller;

    aiPacerRef.current?.stop();
    const pacer = createTokenPacer((visibleText) => {
      setAiOutput(visibleText);
    });
    aiPacerRef.current = pacer;

    try {
      await generateLessonSummaryStream(
        {
          courseTitle: course.title,
          lessonTitle: activeLesson.title,
          lessonContent: activeLesson.content,
          difficulty: profile?.preferredDifficulty || course.level,
          action,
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
      showToast('success', 'AI Study Guide Ready', `Generated for ${activeLesson.title}.`);
    } catch (err) {
      pacer.stop();
      if (!controller.signal.aborted) {
        const msg = err instanceof Error ? err.message : 'Unable to reach ManaLearn AI.';
        setAiError(msg);
        showToast('error', 'ManaLearn AI Error', msg);
      }
    } finally {
      pacer.stop();
      if (aiPacerRef.current === pacer) aiPacerRef.current = null;
      aiAbortRef.current = null;
      setAiLoading(false);
    }
  };

  const handleClaimCertificate = async () => {
    try {
      const cert = await issueCertificate(course.id, course.title, course.instructorName);
      if (cert) {
        setActiveView('certificates');
      }
    } catch {
      // error toast handled in LmsContext
    }
  };

  if (!activeLesson) return null;

  const lessonTopicPdf: StudyNotePdfOptions = {
    title: `${activeLesson.title} — Study Notes`,
    subtitle: activeEntry.moduleTitle,
    category: course.category,
    level: course.level,
    instructor: course.instructorName,
    content: activeLesson.content,
    codeExample: activeLesson.codeExample,
    practicePrompt: activeLesson.practice?.prompt,
    fileName: `ManaLearn_${activeLesson.id}_Study_Notes.pdf`,
  };

  const explicitPdfResources = (activeLesson.resources || []).filter((r) => r.fileType === 'PDF');
  const otherResources = (activeLesson.resources || []).filter((r) => r.fileType !== 'PDF');

  const pdfNoteCards: { id: string; label: string; pdf: StudyNotePdfOptions }[] = [
    ...explicitPdfResources.map((r) => ({
      id: r.id,
      label: r.title,
      pdf: {
        title: r.title.replace(/\s*\(PDF\)\s*$/i, ''),
        subtitle: `${course.title} · ${activeEntry.moduleTitle}`,
        category: course.category,
        level: course.level,
        instructor: course.instructorName,
        content: r.content,
        fileName: r.fileName.toLowerCase().endsWith('.pdf')
          ? r.fileName
          : `${r.fileName.replace(/\.[^.]+$/, '')}.pdf`,
      },
    })),
    {
      id: `auto-pdf-${activeLesson.id}`,
      label: `${activeLesson.title} (Complete Lesson Note PDF)`,
      pdf: lessonTopicPdf,
    },
  ];

  const handleToggleSpeakLesson = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingLesson) {
      window.speechSynthesis.cancel();
      setSpeakingLesson(false);
      return;
    }
    window.speechSynthesis.cancel();
    const spoken = `${activeLesson.title}. ${activeLesson.content.replace(/\n+/g, ' ')}`.slice(0, 1800);
    const utt = new SpeechSynthesisUtterance(spoken);
    utt.rate = 1.02;
    utt.onstart = () => setSpeakingLesson(true);
    utt.onend = () => setSpeakingLesson(false);
    utt.onerror = () => setSpeakingLesson(false);
    window.speechSynthesis.speak(utt);
  };

  const handleDownloadPdf = (pdf: StudyNotePdfOptions) => {
    try {
      downloadPdfStudyNote(pdf);
      showToast('success', 'PDF Note Downloaded', pdf.fileName);
    } catch (err) {
      showToast('error', 'PDF Download Failed', err instanceof Error ? err.message : 'Could not generate PDF.');
    }
  };

  const handleDownloadFullCoursePdf = () => {
    const compiledBody = course.modules
      .map((mod) => {
        const modHeader = `${mod.title}${mod.levelStage ? ` (${mod.levelStage})` : ''}\n${
          mod.moduleSummary ? mod.moduleSummary + '\n' : ''
        }`;
        const lessonSections = mod.lessons
          .map(
            (l, idx) =>
              `Lesson ${idx + 1}: ${l.title}\n${l.content}${
                l.codeExample ? `\n\nExample (${l.codeExample.language}):\n${l.codeExample.code}` : ''
              }`
          )
          .join('\n\n');
        return `${modHeader}\n${lessonSections}`;
      })
      .join('\n\n============================================================\n\n');

    handleDownloadPdf({
      title: `${course.title} — Complete Study Pack`,
      subtitle: `${course.modules.length} Modules · ${flatLessons.length} Lessons`,
      category: course.category,
      level: course.level,
      instructor: course.instructorName,
      content: `${course.description}\n\nLearning Objectives:\n${course.objectives
        .map((o) => `- ${o}`)
        .join('\n')}\n\n============================================================\n\n${compiledBody}`,
      fileName: `ManaLearn_${course.id}_Complete_Study_Pack.pdf`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Course Breadcrumb & Overview Toggle */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            <span>{course.category}</span>
            <span aria-hidden="true"> / </span>
            <span className="capitalize">{course.level}</span>
            <span aria-hidden="true"> / </span>
            <span>Instructor: {course.instructorName}</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {course.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowOverview((o) => !o)}
            className="px-3.5 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            {showOverview ? 'Back to Lesson' : 'Course Overview & Syllabus'}
          </button>
          <button
            onClick={() => setActiveView('assessments')}
            className="px-3.5 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            Course Quiz
          </button>
          {!enrollment && (
            <button
              onClick={() => enrollInCourse(course.id)}
              className="px-4 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-lg whitespace-nowrap shrink-0"
            >
              Enrol to Save Progress
            </button>
          )}
        </div>
      </div>

      {showOverview ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <h2 className="font-display text-lg font-bold">Course Description</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {course.description}
              </p>
              <h3 className="font-display text-base font-bold pt-2">Learning Objectives</h3>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                {course.objectives.map((obj) => (
                  <li key={obj}>{obj}</li>
                ))}
              </ul>
            </div>
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 h-fit">
              <div className="flex items-center gap-3">
                <img
                  src={ASSETS.instructorAvatar}
                  alt={course.instructorName}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-full object-cover"
                />
                <div>
                  <div className="font-semibold text-sm">{course.instructorName}</div>
                  <div className="text-xs text-slate-500">Lead Course Instructor</div>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1.5 tabular-nums">
                <div>Duration: {course.durationHours} hours</div>
                <div>Modules: {course.modules.length} (Beginner to Advanced progression)</div>
                <div>Lessons: {flatLessons.length}</div>
                <div>Videos: Narrated walkthrough sections (Coming Soon)</div>
                <div>Certificate: Eligible at 100% completion</div>
              </div>
              <button
                onClick={handleDownloadFullCoursePdf}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Full Course Notes (.PDF)</span>
              </button>
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-4">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Structured Curriculum ({course.modules.length} Modules)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {course.modules.map((mod) => (
                <div
                  key={mod.id}
                  className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5"
                >
                  <div className="text-xs text-blue-700 dark:text-blue-400 font-semibold">
                    {mod.levelStage ? `${mod.levelStage} Stage` : 'Module'} · {mod.lessons.length} Lesson{mod.lessons.length === 1 ? '' : 's'}
                  </div>
                  <h4 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                    {mod.title}
                  </h4>
                  {mod.moduleSummary && (
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {mod.moduleSummary}
                    </p>
                  )}
                  <ul className="space-y-1 pt-1">
                    {mod.lessons.map((lesson) => (
                      <li key={lesson.id}>
                        <button
                          onClick={() => {
                            setSelectedLessonId(lesson.id);
                            setShowOverview(false);
                          }}
                          className="text-xs text-left text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 flex items-center justify-between gap-2 w-full py-1"
                        >
                          <span className="truncate">{lesson.title}</span>
                          <span className="text-[11px] text-slate-500 shrink-0">
                            Video (Soon) · PDF
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Syllabus Sidebar */}
          <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300 mb-2 tabular-nums">
                <span>Course Progress</span>
                <span>{enrollment?.progressPercent || 0}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-700 dark:bg-blue-500 rounded-full transition-all"
                  style={{ width: `${enrollment?.progressPercent || 0}%` }}
                />
              </div>
            </div>

            {enrollment?.progressPercent === 100 && (
              <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 space-y-2">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold text-sm">
                  <Award className="w-4 h-4" />
                  <span>Course Completed!</span>
                </div>
                <button
                  onClick={handleClaimCertificate}
                  className="w-full py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg"
                >
                  {existingCert ? 'View Certificate' : 'Generate Verified Certificate'}
                </button>
              </div>
            )}

            <div className="space-y-4">
              {course.modules.map((mod) => (
                <div key={mod.id} className="space-y-1.5">
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {mod.title}
                  </div>
                  {mod.levelStage && (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {mod.levelStage} Level · {mod.lessons.length} Lesson{mod.lessons.length === 1 ? '' : 's'}
                    </div>
                  )}
                  <ul className="space-y-1">
                    {mod.lessons.map((lesson) => {
                      const active = lesson.id === activeLesson.id;
                      const done = enrollment?.completedLessons.includes(lesson.id);
                      const saved = enrollment?.bookmarkedLessons.includes(lesson.id);
                      return (
                        <li key={lesson.id}>
                          <button
                            onClick={() => setSelectedLessonId(lesson.id)}
                            className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-start justify-between gap-2 transition-colors ${
                              active
                                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 font-semibold'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <span className="line-clamp-2">{lesson.title}</span>
                            <span className="flex items-center gap-1.5 shrink-0 pt-0.5 text-slate-400">
                              <Video className="w-3.5 h-3.5" aria-label="Video Coming Soon" />
                              <FileText className="w-3.5 h-3.5" aria-label="PDF Notes Included" />
                              {saved && <Bookmark className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />}
                              {done && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </aside>

          {/* Main Lesson Stage */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                    {activeEntry.moduleTitle} · {activeLesson.durationMinutes} min · {activeLesson.type}
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {activeLesson.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  {enrollment && (
                    <button
                      onClick={() => void toggleLessonBookmark(course.id, activeLesson.id).catch(() => {})}
                      aria-label="Bookmark lesson"
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-lg transition-colors ${
                        isBookmarked
                          ? 'border-amber-300 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                    </button>
                  )}
                  <button
                    onClick={() => {
                      if (!firebaseUser) {
                        showToast('error', 'Sign In Required', 'Sign in with Google to save lesson completion.');
                        return;
                      }
                      void toggleLessonComplete(course.id, activeLesson.id).catch(() => {});
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      isCompleted
                        ? 'bg-emerald-700 text-white'
                        : 'bg-blue-700 hover:bg-blue-800 text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isCompleted ? 'Completed' : 'Mark Completed'}</span>
                  </button>
                </div>
              </div>

              {/* Video Lecture Section (Coming Soon unless videoUrl is set) */}
              {activeLesson.videoUrl ? (
                <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
                  <video controls src={activeLesson.videoUrl} className="w-full aspect-video" />
                </div>
              ) : (
                <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-2 max-w-2xl">
                      <div className="text-xs font-medium text-blue-400 tabular-nums">
                        Video Lecture · Coming Soon · {activeLesson.videoDurationMinutes || activeLesson.durationMinutes} min walkthrough
                      </div>
                      <h3 className="font-display font-bold text-lg sm:text-xl text-white">
                        {activeLesson.videoTitle || activeLesson.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {activeLesson.videoDescription ||
                          'Our HD narrated video walkthrough for this topic is currently in production. While the video session is marked Coming Soon, you can listen to the lesson audio, read the full notes, and download the topic PDF below right now.'}
                      </p>
                    </div>
                    <PlayCircle className="w-12 h-12 text-blue-400/90 shrink-0 hidden sm:block" />
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-800">
                    <button
                      onClick={handleToggleSpeakLesson}
                      className="inline-flex items-center gap-2 px-3.5 py-2 bg-blue-700 hover:bg-blue-600 text-white text-xs font-semibold rounded-lg transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{speakingLesson ? 'Stop Audio Narration' : 'Listen to Lesson Notes'}</span>
                    </button>
                    <button
                      onClick={() => handleDownloadPdf(lessonTopicPdf)}
                      className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold rounded-lg transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Topic PDF</span>
                    </button>
                    <button
                      onClick={() => notesSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
                      className="inline-flex items-center gap-2 px-3.5 py-2 text-slate-300 hover:text-white text-xs font-medium rounded-lg transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Read Notes Below</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Lesson Prose */}
              <div
                ref={notesSectionRef}
                className="prose prose-slate dark:prose-invert max-w-none text-sm sm:text-base leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-200"
              >
                {activeLesson.content}
              </div>

              {/* Code or Formula Example */}
              {activeLesson.codeExample && (
                <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100">
                  <div className="px-4 py-2 border-b border-slate-800 text-xs font-mono text-slate-400 flex items-center justify-between">
                    <span>Example ({activeLesson.codeExample.language})</span>
                    <button
                      onClick={() => setActiveView('codelab')}
                      className="text-blue-400 hover:underline font-sans font-medium"
                    >
                      Try in CodeLab
                    </button>
                  </div>
                  <pre className="p-4 text-xs sm:text-sm font-mono overflow-x-auto">
                    <code>{activeLesson.codeExample.code}</code>
                  </pre>
                </div>
              )}

              {/* Interactive Practice Check */}
              {activeLesson.practice && (
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 bg-slate-50 dark:bg-slate-950/60 space-y-3">
                  <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                    Quick Practice Activity
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    {activeLesson.practice.prompt}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={practiceInput}
                      onChange={(e) => setPracticeInput(e.target.value)}
                      placeholder="Type your answer or formula..."
                      className="flex-1 px-3 py-2 text-sm font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg"
                    />
                    <button
                      onClick={handleCheckPractice}
                      className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg whitespace-nowrap shrink-0"
                    >
                      Check Answer
                    </button>
                  </div>
                  {practiceFeedback && (
                    <div
                      className={`text-xs font-medium px-3 py-2 rounded-lg ${
                        practiceFeedback.ok
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                      }`}
                    >
                      {practiceFeedback.msg}
                    </div>
                  )}
                </div>
              )}

              {/* PDF Topic Notes & Downloadable Learning Materials */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                    Topic PDF Notes & Learning Materials
                  </h3>
                  <button
                    onClick={handleDownloadFullCoursePdf}
                    className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                  >
                    Download Full Course PDF Pack
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {pdfNoteCards.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-3 p-3.5 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/60 dark:bg-slate-950/40"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-2">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            PDF Study Note · Ready to preview or download
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setPreviewPdf(item.pdf)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Preview</span>
                        </button>
                        <button
                          onClick={() => handleDownloadPdf(item.pdf)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-md"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download PDF</span>
                        </button>
                      </div>
                    </div>
                  ))}

                  {otherResources.map((res) => (
                    <button
                      key={res.id}
                      onClick={() => {
                        downloadTextFile(res.fileName, res.content);
                        showToast('success', 'Practice File Downloaded', res.fileName);
                      }}
                      className="flex items-center justify-between gap-3 p-3.5 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 text-left transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                        <div className="truncate">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                            {res.title}
                          </div>
                          <div className="text-[11px] text-slate-500">Practice File · {res.fileType}</div>
                        </div>
                      </div>
                      <Download className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Previous / Next Navigation */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  disabled={currentIdx === 0}
                  onClick={() => setSelectedLessonId(flatLessons[currentIdx - 1].lesson.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-slate-200 dark:border-slate-700 rounded-lg disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                <span className="text-xs text-slate-500 tabular-nums">
                  Lesson {currentIdx + 1} of {flatLessons.length}
                </span>
                <button
                  disabled={currentIdx >= flatLessons.length - 1}
                  onClick={() => setSelectedLessonId(flatLessons[currentIdx + 1].lesson.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium bg-blue-700 hover:bg-blue-800 text-white rounded-lg disabled:opacity-40"
                >
                  <span>Next Lesson</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* AI Lesson Tools + Personal Notes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-sm flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                    <span>ManaLearn AI Lesson Coach</span>
                  </h3>
                  <button
                    onClick={() => setActiveView('ai-assistant')}
                    className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                  >
                    Full Chat
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleAiStudyHelper('summary')}
                    disabled={aiLoading}
                    className="px-3 py-1.5 text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md"
                  >
                    Summarise Lesson
                  </button>
                  <button
                    onClick={() => handleAiStudyHelper('revision_notes')}
                    disabled={aiLoading}
                    className="px-3 py-1.5 text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md"
                  >
                    Revision Notes
                  </button>
                  <button
                    onClick={() => handleAiStudyHelper('study_plan')}
                    disabled={aiLoading}
                    className="px-3 py-1.5 text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 rounded-md"
                  >
                    7-Day Study Plan
                  </button>
                  {aiLoading && (
                    <button
                      onClick={handleStopAi}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 text-white rounded-md"
                    >
                      <Square className="w-3 h-3 fill-current" />
                      <span>Stop</span>
                    </button>
                  )}
                </div>
                {aiLoading && !aiOutput && (
                  <p className="text-xs text-slate-500">Generating with ManaLearn AI...</p>
                )}
                {aiError && <p className="text-xs text-red-600 dark:text-red-400">{aiError}</p>}
                {aiOutput && (
                  <div className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap max-h-56 overflow-y-auto border-t border-slate-100 dark:border-slate-800 pt-3 leading-relaxed">
                    {aiOutput}
                    {aiLoading && (
                      <span aria-hidden="true" className="inline-block ml-0.5 text-blue-600 dark:text-blue-400 font-bold">
                        ▎
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-sm">Personal Lesson Notes</h3>
                  {noteStatus && <span className="text-xs text-emerald-600 font-medium">{noteStatus}</span>}
                </div>
                <textarea
                  value={personalNote}
                  onChange={(e) => setPersonalNote(e.target.value)}
                  rows={5}
                  placeholder={
                    firebaseUser
                      ? 'Write your key takeaways or questions here...'
                      : 'Sign in to save personal notes across sessions...'
                  }
                  className="w-full p-3 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg resize-none"
                />
                <button
                  disabled={!firebaseUser}
                  onClick={handleSaveNote}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white rounded-lg"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Notes</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Inline PDF Study Note Preview Modal */}
      {previewPdf && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewPdf.title}
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-xl">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-blue-700 dark:text-blue-400 font-semibold">
                  ManaLearn · powered by MANATECH · PDF Study Note Preview
                </div>
                <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white mt-0.5">
                  {previewPdf.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {previewPdf.category} · {previewPdf.level} · {previewPdf.subtitle}
                </p>
              </div>
              <button
                onClick={() => setPreviewPdf(null)}
                aria-label="Close preview"
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
              {previewPdf.content}
              {previewPdf.codeExample?.code && (
                <div className="rounded-lg bg-slate-950 text-slate-100 p-4 font-mono text-xs overflow-x-auto">
                  <div className="text-slate-400 mb-2">Worked Example ({previewPdf.codeExample.language})</div>
                  <pre>{previewPdf.codeExample.code}</pre>
                </div>
              )}
              {previewPdf.practicePrompt && (
                <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                  <div className="font-bold text-slate-900 dark:text-white mb-1">Self-Check Practice</div>
                  <div>{previewPdf.practicePrompt}</div>
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5 bg-slate-50 dark:bg-slate-950/60">
              <button
                onClick={() => setPreviewPdf(null)}
                className="px-4 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Close
              </button>
              <button
                onClick={() => handleDownloadPdf(previewPdf)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-lg"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
