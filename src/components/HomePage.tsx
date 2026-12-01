import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Code2,
  Cpu,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  HelpCircle,
  Layers,
  Mic,
  Monitor,
  Moon,
  Presentation,
  Sparkles,
  Sun,
  Terminal,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import {
  ASSETS,
  CATEGORY_SUMMARIES,
  SAMPLE_FAQS,
  SAMPLE_TESTIMONIALS,
} from '../data/curriculum';
import { useLms } from '../context/LmsContext';

export const HomePage: React.FC = () => {
  const {
    firebaseUser,
    authReady,
    profile,
    openAuthModal,
    authModalOpen,
    authError,
    setActiveView,
    openLegal,
    setCookiePrefsOpen,
    courses,
    enrollInCourse,
    darkMode,
    toggleDarkMode,
  } = useLms();

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [imgError, setImgError] = useState(false);

  const featuredCourses = courses.slice(0, 4);
  const displayName = profile?.displayName || firebaseUser?.displayName || 'Learner Profile';
  const avatarUrl = profile?.photoURL || firebaseUser?.photoURL || undefined;
  const userInitial = displayName.charAt(0).toUpperCase();

  const handleGetStarted = () => {
    if (firebaseUser) {
      setActiveView('dashboard');
    } else if (authReady) {
      openAuthModal('signup');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="whitespace-nowrap shrink-0"
          >
            <BrandLogo />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#categories" className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0">
              Categories
            </a>
            <a href="#featured" className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0">
              Courses
            </a>
            <a href="#labs" className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0">
              AI & Labs
            </a>
            <a href="#faq" className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {firebaseUser ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView('profile')}
                  className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-full object-cover"
                    />
                  ) : (
                    <span className="w-6 h-6 rounded-full bg-blue-700 text-white text-xs font-bold flex items-center justify-center">
                      {userInitial}
                    </span>
                  )}
                  <span className="max-w-[140px] truncate">{displayName}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('dashboard')}
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Dashboard
                </button>
              </>
            ) : authReady ? (
              <button
                type="button"
                onClick={handleGetStarted}
                className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Get Started
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveView('explore')}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Explore Courses
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 pt-12 pb-16 lg:pt-20 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-semibold text-blue-700 dark:text-blue-400 mb-3">
                Learn. Practice. Create. Innovate.
              </p>
              <h1 className="font-display font-extrabold tracking-tight text-slate-900 dark:text-white text-balance leading-[1.1] text-4xl sm:text-5xl lg:text-[3.5rem] mb-5">
                Learn Digital Skills. Build Your Future.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mb-8">
                ManaLearn, powered by MANATECH, combines structured courses in Microsoft Excel, Word, PowerPoint, programming, and emerging technology with an interactive AI tutor, live CodeLab, Office practice labs, and natural voice guidance.
              </p>

              {authError && !authModalOpen && (
                <div className="mb-5 p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
                  {authError}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 mb-6">
                {firebaseUser ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setActiveView('dashboard')}
                      className="inline-flex items-center gap-2 px-5 py-3 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Go to Dashboard</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveView('profile')}
                      className="inline-flex items-center gap-2 px-5 py-3 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>My Profile</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={authReady ? handleGetStarted : () => setActiveView('explore')}
                    className="inline-flex items-center gap-2 px-5 py-3 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{authReady ? 'Get Started Free' : 'Explore Learning Hub'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setActiveView('explore')}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Explore Courses</span>
                </button>
                <button
                  onClick={toggleDarkMode}
                  aria-label="Toggle color theme"
                  className="inline-flex items-center gap-2 px-3.5 py-3 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  <span>{darkMode ? 'Light' : 'Dark'}</span>
                </button>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Includes Student, Instructor, and Admin workspaces · Instant Certificate Verification · Browser & Voice Accessible
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900">
                {!imgError ? (
                  <img
                    src={ASSETS.heroImage}
                    alt="Learners collaborating at modern workstations in the ManaLearn studio powered by MANATECH"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-900 to-blue-950 text-white">
                    <Cpu className="w-12 h-12 text-blue-400 mb-3" />
                    <p className="font-display font-semibold text-lg">ManaLearn Digital Studio · powered by MANATECH</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-column sample statistics strip below hero split */}
          <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Platform Snapshot (Sample Demo Metrics)
              </span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
                <div className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">6</div>
                <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">Core Skill Tracks</div>
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
                <div className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">85+</div>
                <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">Practical Topics & Labs</div>
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
                <div className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">12,400+</div>
                <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">Sample Exercises Completed</div>
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
                <div className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">94%</div>
                <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">Sample Completion Satisfaction</div>
              </div>
            </div>
          </div>
        </section>

        {/* Course Categories */}
        <section id="categories" className="bg-white dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800 py-16">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mb-10">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5" />
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  Structured Digital Skill Categories
                </h2>
              </div>
              <p className="text-slate-600 dark:text-slate-300">
                Organized cleanly from beginner foundations to intermediate workflows and advanced projects.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {CATEGORY_SUMMARIES.map((cat) => {
                const CategoryIcon =
                  cat.category === 'Microsoft Excel'
                    ? FileSpreadsheet
                    : cat.category === 'Microsoft Word'
                    ? FileText
                    : cat.category === 'Microsoft PowerPoint'
                    ? Presentation
                    : cat.category === 'Programming and Coding'
                    ? Code2
                    : cat.category === 'Computer and Digital Skills'
                    ? Monitor
                    : Cpu;
                return (
                  <div
                    key={cat.category}
                    className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="w-9 h-9 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
                          <CategoryIcon className="w-4 h-4" />
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {cat.levelRange}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-2">
                        {cat.category}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                        {cat.shortDesc}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        {cat.topics.join(' · ')}
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveView('explore')}
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline self-start"
                    >
                      <span>Browse {cat.category}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Featured Courses */}
        <section id="featured" className="max-w-7xl mx-auto px-6 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  Featured Courses
                </h2>
              </div>
              <p className="text-slate-600 dark:text-slate-300">
                Start immediately with modules, downloadable study sheets, quizzes, and capstone projects.
              </p>
            </div>
            <button
              onClick={() => setActiveView('explore')}
              className="text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              View Full Library
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredCourses.map((course) => (
              <article
                key={course.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                      <span>{course.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="capitalize">{course.level}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">{course.durationHours}h</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-2">
                      {course.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                      {course.description}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    By {course.instructorName}
                  </span>
                  <button
                    onClick={() => enrollInCourse(course.id)}
                    className="text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
                  >
                    Start Course
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Interactive AI, CodeLab, Office & Voice Showcases */}
        <section id="labs" className="bg-white dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800 py-16">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mb-10">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Terminal className="w-5 h-5" />
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  Built-In Practice & AI Learning Environments
                </h2>
              </div>
              <p className="text-slate-600 dark:text-slate-300">
                Every learner gets direct access to hands-on workspaces designed to reinforce real skill mastery.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
                <Sparkles className="w-5 h-5 text-blue-700 dark:text-blue-400 mb-3" />
                <h3 className="font-display text-lg font-bold mb-2">ManaLearn AI Patient Tutor</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
                  Powered by MANATECH. Switch between Explain Simply, Step-by-Step, Give Me a Hint, Show an Example, Test Me, Summarise, and Help Me Debug. Attach spreadsheets, screenshots, or code files for contextual coaching.
                </p>
                <button
                  onClick={() => setActiveView('ai-assistant')}
                  className="text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                >
                  Open ManaLearn AI
                </button>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
                <Code2 className="w-5 h-5 text-blue-700 dark:text-blue-400 mb-3" />
                <h3 className="font-display text-lg font-bold mb-2">ManaLearn CodeLab</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
                  Write and test JavaScript, HTML/CSS, SQL, Python, and Scratch-style logic blocks alongside a 6-mode AI Coding Agent (Tutor, Debug, Hint, Code Review, Challenge, and Project).
                </p>
                <button
                  onClick={() => setActiveView('codelab')}
                  className="text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                >
                  Launch CodeLab
                </button>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
                <FileSpreadsheet className="w-5 h-5 text-blue-700 dark:text-blue-400 mb-3" />
                <h3 className="font-display text-lg font-bold mb-2">Interactive Microsoft Office Labs</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
                  Evaluate live Excel formulas (=SUM, =AVERAGE, =IF) inside an interactive spreadsheet grid, check Word formatting structure, and practice PowerPoint slide hierarchy with instant feedback.
                </p>
                <button
                  onClick={() => setActiveView('office-labs')}
                  className="text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                >
                  Try Office Practice Labs
                </button>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
                <Mic className="w-5 h-5 text-blue-700 dark:text-blue-400 mb-3" />
                <h3 className="font-display text-lg font-bold mb-2">ManaLearn Voice Learning</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
                  Use natural voice commands like “Hey ManaLearn, explain this lesson” or “Give me a quiz” with speech-to-text, spoken responses, and full keyboard/text fallback.
                </p>
                <button
                  onClick={() => setActiveView('voice-learning')}
                  className="text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                >
                  Open Voice Learning
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials (Sample Placeholder Data) */}
        <section className="max-w-7xl mx-auto px-6 py-16">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <span className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Learner Outcomes (Sample Stories)
              </h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Representative learner stories illustrating practical skill progression.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SAMPLE_TESTIMONIALS.map((t) => (
              <blockquote
                key={t.name}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
              >
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-5">
                  “{t.quote}”
                </p>
                <footer>
                  <div className="font-semibold text-sm text-slate-900 dark:text-white">{t.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{t.role}</div>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="bg-white dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800 py-16">
          <div className="max-w-4xl mx-auto px-6">
            <div className="flex items-center gap-3 mb-8">
              <span className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
                <HelpCircle className="w-5 h-5" />
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Frequently Asked Questions
              </h2>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
              {SAMPLE_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="py-4">
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 text-left font-semibold text-slate-900 dark:text-white"
                    >
                      <span>{item.q}</span>
                      {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex flex-col gap-1">
            <BrandLogo />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Learn. Practice. Create. Innovate. · © {new Date().getFullYear()} ManaLearn · powered by MANATECH
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-slate-600 dark:text-slate-400">
            <button onClick={() => setActiveView('explore')} className="hover:text-blue-700 dark:hover:text-blue-400">
              Course Library
            </button>
            <button onClick={() => setActiveView('certificates')} className="hover:text-blue-700 dark:hover:text-blue-400">
              Verify Certificate
            </button>
            <button onClick={() => setActiveView('codelab')} className="hover:text-blue-700 dark:hover:text-blue-400">
              CodeLab
            </button>
            <button onClick={() => openLegal('privacy')} className="hover:text-blue-700 dark:hover:text-blue-400">
              Privacy Policy
            </button>
            <button onClick={() => openLegal('cookies')} className="hover:text-blue-700 dark:hover:text-blue-400">
              Cookie Policy
            </button>
            <button onClick={() => openLegal('terms')} className="hover:text-blue-700 dark:hover:text-blue-400">
              Terms of Service
            </button>
            <button onClick={() => openLegal('ai-use')} className="hover:text-blue-700 dark:hover:text-blue-400">
              AI &amp; Acceptable Use
            </button>
            <button onClick={() => openLegal('accessibility')} className="hover:text-blue-700 dark:hover:text-blue-400">
              Accessibility
            </button>
            <button onClick={() => setCookiePrefsOpen(true)} className="hover:text-blue-700 dark:hover:text-blue-400 font-medium">
              Cookie Preferences
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
