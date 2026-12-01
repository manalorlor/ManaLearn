import React from 'react';
import {
  Accessibility,
  ArrowLeft,
  Bot,
  Cookie,
  FileText,
  Moon,
  Printer,
  Scale,
  Shield,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { LegalSection } from '../types/lms';
import { BrandLogo } from './BrandLogo';

const LEGAL_TABS: { id: LegalSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'privacy', label: 'Data Privacy Policy', icon: Shield },
  { id: 'cookies', label: 'Cookies & Storage', icon: Cookie },
  { id: 'terms', label: 'Terms of Service', icon: Scale },
  { id: 'ai-use', label: 'AI & Acceptable Use', icon: Bot },
  { id: 'accessibility', label: 'Accessibility & Safety', icon: Accessibility },
];

export const LegalCenterView: React.FC<{ standalone?: boolean }> = ({ standalone = false }) => {
  const {
    legalSection,
    setLegalSection,
    setActiveView,
    setCookiePrefsOpen,
    cookieConsent,
    darkMode,
    toggleDarkMode,
    firebaseUser,
    authReady,
    profile,
    openAuthModal,
  } = useLms();

  const effectiveDate = 'November 26, 2026';
  const contactEmail = 'privacy@manalearn.edu';
  const displayName = profile?.displayName || firebaseUser?.displayName || 'My Profile';
  const avatarUrl = profile?.photoURL || firebaseUser?.photoURL || undefined;
  const userInitial = displayName.charAt(0).toUpperCase();

  const content = (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          {standalone && (
            <button
              type="button"
              onClick={() => setActiveView('home')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to ManaLearn Home</span>
            </button>
          )}
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            ManaLearn Legal, Privacy &amp; Compliance Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Powered by MANATECH · Effective Date: {effectiveDate} · Policy Version 2026-11 · Contact: {contactEmail}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">
          <button
            type="button"
            onClick={() => setCookiePrefsOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
            <span>Cookie Preferences</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav
        aria-label="Legal sections"
        className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-4 print:hidden"
      >
        {LEGAL_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = legalSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setLegalSection(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                active
                  ? 'bg-blue-700 text-white'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Policy Document Surface */}
      <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        {legalSection === 'privacy' && (
          <>
            <header className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Data Privacy Policy
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                How ManaLearn (powered by MANATECH) collects, uses, stores, and protects learner, instructor, and administrator data.
              </p>
            </header>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                01. Data Controller & Contact
              </h3>
              <p>
                ManaLearn (powered by MANATECH) is an educational technology platform providing structured digital skills, Microsoft
                Office, programming, and artificial intelligence courses. For privacy questions, data access,
                rectification, or deletion requests, contact our Data Protection & Platform Administration team at{' '}
                <a href={`mailto:${contactEmail}`} className="text-blue-700 dark:text-blue-400 font-semibold underline">
                  {contactEmail}
                </a>
                .
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                02. Categories of Personal Data We Process
              </h3>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong className="text-slate-900 dark:text-white">Account & Identity Information:</strong> When you
                  sign in via Google Authentication (Firebase Auth), we receive your display name, verified email
                  address, unique user ID, and optional profile photo URL.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Learning Progress & Academic Records:</strong>{' '}
                  Course enrollments, completed lessons, bookmarks, personal lesson notes, quiz scores, assignment
                  submissions, instructor grading feedback, saved CodeLab snippets, XP/streaks, and issued certificate
                  IDs.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Community & Forum Posts:</strong> Discussions and
                  replies you publish inside course forums are visible to signed-in learners and instructors on the
                  platform.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">AI Tutoring & Voice Inputs:</strong> Prompts,
                  lesson context, and code snippets submitted to ManaLearn AI Chat, CodeLab Agent, Lesson Coach, or
                  Voice Learning are transmitted securely to our server-side AI endpoint (<code className="font-mono">/api/ai/*</code>)
                  to generate streaming educational responses.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Preference & Consent Records:</strong> Theme
                  (dark/light), high-contrast accessibility settings, preferred difficulty level, and your cookie
                  consent record.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                03. Purpose & Legal Basis for Processing
              </h3>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong className="text-slate-900 dark:text-white">Delivering Educational Services (Contractual Necessity):</strong>{' '}
                  Authenticating your account, tracking module completion, grading assignments, and generating verifiable
                  course certificates.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Platform Security & Integrity (Legitimate Interest):</strong>{' '}
                  Enforcing role-based access rules (Student, Instructor, Administrator), preventing abuse, and
                  validating issued certificates.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Accessibility, Analytics & Voice Features (Consent):</strong>{' '}
                  Storing optional display preferences, personalizing recommendations, and enabling browser microphone
                  speech recognition only when explicitly activated by you.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                04. Infrastructure & Third-Party Service Providers
              </h3>
              <p>
                ManaLearn (powered by MANATECH) does not sell your personal information or share data with third-party advertising
                networks. We rely strictly on core infrastructure providers to operate the LMS:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong className="text-slate-900 dark:text-white">Google Firebase (Authentication & Cloud Firestore):</strong>{' '}
                  Secures sign-in sessions and stores learner profiles, progress, quizzes, assignments, and certificates
                  under role-based security rules.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Google Gemini API (Server-Side AI Processing):</strong>{' '}
                  Processes tutoring prompts on the server without exposing API credentials to the browser.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                05. Retention, Security & Your Rights
              </h3>
              <p>
                Traffic between your browser and ManaLearn (powered by MANATECH) is encrypted via HTTPS/TLS. Learner data is retained
                while your account remains active; public certificate verification records contain only the learner name,
                course title, issuer, date, and certificate ID.
              </p>
              <p>
                Subject to applicable privacy laws (including GDPR, UK GDPR, NDPR, CCPA/CPRA, and comparable regional
                frameworks), you have the right to:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Access and export a portable JSON copy of your learning records from Settings.</li>
                <li>Update or correct your certificate display name and learning preferences in Profile Settings.</li>
                <li>Withdraw optional cookie/analytics consent at any time via Cookie Preferences.</li>
                <li>Request account and personal data erasure by emailing {contactEmail}.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                06. Younger Learners & Parental Supervision
              </h3>
              <p>
                Introductory courses (including Scratch Programming and Computer Fundamentals) are designed for
                learners of varying ages. Learners under the applicable digital consent age in their jurisdiction
                should use the platform with parent, guardian, or school supervision.
              </p>
            </section>
          </>
        )}

        {legalSection === 'cookies' && (
          <>
            <header className="border-b border-slate-200 dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Cookie & Local Storage Policy
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Transparent inventory of cookies, localStorage, and IndexedDB mechanisms used by ManaLearn (powered by MANATECH).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCookiePrefsOpen(true)}
                className="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg shrink-0"
              >
                Update Cookie Settings
              </button>
            </header>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                01. Current Consent Status
              </h3>
              <p className="text-xs sm:text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5">
                {cookieConsent
                  ? `Saved on ${new Date(cookieConsent.updatedAt).toLocaleString()} (Version ${cookieConsent.version}): Necessary = Enabled, Functional Preferences = ${
                      cookieConsent.functional ? 'Enabled' : 'Disabled'
                    }, Learning Analytics = ${cookieConsent.analytics ? 'Enabled' : 'Disabled'}.`
                  : 'You have not yet saved custom cookie preferences. Strictly necessary session storage remains active only for core security and authentication.'}
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                02. Storage Inventory Table
              </h3>
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3 font-semibold">Storage Key / Mechanism</th>
                      <th className="py-2.5 px-3 font-semibold">Category</th>
                      <th className="py-2.5 px-3 font-semibold">Type</th>
                      <th className="py-2.5 px-3 font-semibold">Purpose & Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    <tr>
                      <td className="py-2.5 px-3 font-mono text-slate-900 dark:text-white">firebaseLocalStorageDb</td>
                      <td className="py-2.5 px-3">Strictly Necessary</td>
                      <td className="py-2.5 px-3">IndexedDB / Auth Token</td>
                      <td className="py-2.5 px-3">Maintains signed-in Firebase session securely until sign-out or expiry.</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono text-slate-900 dark:text-white">manatech_cookie_consent</td>
                      <td className="py-2.5 px-3">Strictly Necessary</td>
                      <td className="py-2.5 px-3">localStorage</td>
                      <td className="py-2.5 px-3">Stores your consent choices and timestamp so you are not prompted every page load.</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono text-slate-900 dark:text-white">manatech_ui_prefs</td>
                      <td className="py-2.5 px-3">Functional (Optional)</td>
                      <td className="py-2.5 px-3">localStorage</td>
                      <td className="py-2.5 px-3">Saves Dark Mode and High-Contrast accessibility preferences across visits.</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono text-slate-900 dark:text-white">Learning Personalization</td>
                      <td className="py-2.5 px-3">Analytics (Optional)</td>
                      <td className="py-2.5 px-3">Consent Flag</td>
                      <td className="py-2.5 px-3">Controls difficulty-matched recommendations and study insights.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                03. Zero Third-Party Advertising Cookies
              </h3>
              <p>
                ManaLearn (powered by MANATECH) does not embed third-party ad networks, social media tracking pixels, or cross-site
                advertising beacons. You can also clear browser storage or block cookies in your browser settings at any
                time, though disabling strictly necessary authentication storage prevents Google Sign-In persistence.
              </p>
            </section>
          </>
        )}

        {legalSection === 'terms' && (
          <>
            <header className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Terms of Service & Academic Integrity
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Rules governing your use of ManaLearn (powered by MANATECH) courses, labs, assessments, and certificates.
              </p>
            </header>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                01. Acceptance & Account Responsibilities
              </h3>
              <p>
                By accessing or signing in to ManaLearn (powered by MANATECH), you agree to these Terms of Service. You are responsible
                for maintaining the security of your Google account and providing an accurate display name if you choose
                to generate course completion certificates.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                02. Roles & Role-Based Permissions
              </h3>
              <p>
                Platform accounts operate under three designated roles: <strong>Student/Learner</strong>,{' '}
                <strong>Instructor</strong>, and <strong>Administrator</strong>. Users must not attempt to bypass
                role-based permissions, access another learner&apos;s private submissions, or tamper with grading or
                certificate records.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                03. Intellectual Property & Educational License
              </h3>
              <p>
                ManaLearn (powered by MANATECH) course syllabi, interactive lab exercises, downloadable <code className="font-mono">.PDF</code>{' '}
                study notes, and platform branding are licensed to you strictly for personal, non-commercial educational
                study. Republishing, reselling, or mass-scraping platform curriculum without written permission is
                prohibited. Code snippets, assignment answers, and forum posts you author remain yours, while you grant
                ManaLearn (powered by MANATECH) permission to store and display them as required to deliver grading and community
                features.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                04. Certificates & Verification
              </h3>
              <p>
                Completion certificates are issued based on recorded module progress and quiz thresholds. ManaLearn
                (powered by MANATECH) certificates recognize self-paced digital skills completion and do not constitute accredited
                university degrees unless explicitly partnered in writing. Altering, forging, or misrepresenting a
                Certificate ID invalidates the credential.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                05. Disclaimer & Limitation of Liability
              </h3>
              <p>
                Courses, interactive sandboxes, and AI features are provided &ldquo;as is&rdquo; for educational
                training. To the maximum extent permitted by law, ManaLearn (powered by MANATECH) is not liable for indirect,
                incidental, or consequential damages arising from reliance on educational exercises, sample code, or
                service interruptions.
              </p>
            </section>
          </>
        )}

        {legalSection === 'ai-use' && (
          <>
            <header className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                AI Transparency & Acceptable Use Policy
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Responsible use guidelines for ManaLearn AI Chat, CodeLab Agent, Course Coach, and Voice Learning.
              </p>
            </header>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                01. Automated Educational Assistance Disclosure
              </h3>
              <p>
                Responses inside ManaLearn AI Chat, the CodeLab Agent, Course Lesson Coach, and Voice Learning are
                generated by large language models (Google Gemini API) through our server proxy. AI outputs are meant to
                accelerate learning through explanations, step-by-step hints, debugging help, and practice quizzes.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                02. Accuracy & Verification Responsibility
              </h3>
              <p>
                Generative AI models can occasionally make mistakes in spreadsheet formulas, SQL queries, code syntax, or
                factual summaries. Always test formulas in the Office Practice Labs, execute code inside CodeLab, and
                cross-check critical workplace or production decisions against official documentation.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                03. Prohibited Prompts & Sensitive Data Safeguard
              </h3>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  Do not submit passwords, private API keys, national ID numbers, financial/card numbers, medical
                  records, or confidential employer spreadsheets into AI prompts.
                </li>
                <li>
                  Do not use ManaLearn AI tools to generate malware, phishing content, harassment, or deceptive material.
                </li>
                <li>
                  In graded assessments and assignments, use AI for conceptual guidance rather than submitting raw
                  unverified outputs as original mastery without understanding.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                04. Voice Learning & Microphone Permissions
              </h3>
              <p>
                Voice Learning uses your browser&apos;s speech recognition and speech synthesis capabilities only when you
                actively press the microphone or audio controls. You can revoke microphone access at any time in your
                browser site permissions and continue using full keyboard/text input.
              </p>
            </section>
          </>
        )}

        {legalSection === 'accessibility' && (
          <>
            <header className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Accessibility & Learner Safety Statement
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Our commitment to inclusive digital education across devices and learning abilities.
              </p>
            </header>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                01. Inclusive Design Standards
              </h3>
              <p>
                ManaLearn (powered by MANATECH) is built with semantic HTML landmarks, keyboard-focusable navigation, responsive mobile
                layouts, light/dark navy themes, and a dedicated High-Contrast Accessibility Mode inside Profile &amp;
                Display Settings.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                02. Multi-Modal Study Support
              </h3>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Every structured course lesson includes readable study notes and downloadable <code className="font-mono">.PDF</code> handouts.</li>
                <li>Interactive lessons provide browser text-to-speech audio summaries alongside visual text.</li>
                <li>Voice Learning always includes a complete text command input fallback for quiet environments or non-speech users.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                03. Feedback & Support Contact
              </h3>
              <p>
                If you encounter an accessibility barrier, broken screen-reader label, or safety concern in community
                discussions, please write to{' '}
                <a href={`mailto:${contactEmail}`} className="text-blue-700 dark:text-blue-400 font-semibold underline">
                  {contactEmail}
                </a>{' '}
                with the page name and issue description so we can address it promptly.
              </p>
            </section>
          </>
        )}
      </article>
    </div>
  );

  if (!standalone) {
    return content;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button type="button" onClick={() => setActiveView('home')} className="text-left">
            <BrandLogo />
          </button>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle color theme"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setActiveView('explore')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Course Library</span>
            </button>
            {firebaseUser ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView('profile')}
                  className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-full object-cover"
                    />
                  ) : (
                    <span className="w-6 h-6 rounded-full bg-blue-700 text-white text-[11px] font-bold flex items-center justify-center">
                      {userInitial}
                    </span>
                  )}
                  <span className="max-w-[120px] truncate">{displayName}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('dashboard')}
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold rounded-lg"
                >
                  Open Dashboard
                </button>
              </>
            ) : authReady ? (
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold rounded-lg"
              >
                Get Started
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 sm:px-6 py-8 sm:py-10">{content}</main>
    </div>
  );
};
