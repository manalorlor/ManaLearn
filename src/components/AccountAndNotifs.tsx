import React, { useEffect, useState } from 'react';
import { Bell, Check, Cookie, Download, FileText, LogIn, LogOut, MailCheck, Moon, RefreshCw, Shield, Sun, UserPlus } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { DifficultyLevel } from '../types/lms';
import { downloadTextFile } from '../utils/download';

export const NotificationsView: React.FC = () => {
  const { notifications, markNotificationRead } = useLms();
  const [prefs, setPrefs] = useState({
    deadlines: true,
    quizResults: true,
    announcements: true,
    streakReminders: true,
  });

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Notifications & Preferences
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Stay updated on course milestones, grading feedback, and learning streak reminders.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
        {notifications.length === 0 ? (
          <div className="p-8 text-center">
            <Bell className="w-7 h-7 text-slate-400 mx-auto mb-2" />
            <p className="text-sm text-slate-500">You are all caught up. No unread notifications.</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div key={n.id} className="p-5 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className={`text-sm font-semibold ${n.read ? 'text-slate-600 dark:text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                    {n.title}
                  </h3>
                  <span className="text-xs text-slate-400">{n.createdAtLabel}</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{n.message}</p>
              </div>
              {!n.read && (
                <button
                  onClick={() => markNotificationRead(n.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 border border-slate-200 dark:border-slate-700 rounded-lg shrink-0"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Mark Read</span>
                </button>
              )}
            </div>
          ))
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
        <h2 className="font-display font-bold text-base">Notification Channels</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={prefs.deadlines} onChange={(e) => setPrefs((p) => ({ ...p, deadlines: e.target.checked }))} />
            <span>Assignment Deadlines</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={prefs.quizResults} onChange={(e) => setPrefs((p) => ({ ...p, quizResults: e.target.checked }))} />
            <span>Quiz & Grading Results</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={prefs.announcements} onChange={(e) => setPrefs((p) => ({ ...p, announcements: e.target.checked }))} />
            <span>Instructor Announcements</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={prefs.streakReminders} onChange={(e) => setPrefs((p) => ({ ...p, streakReminders: e.target.checked }))} />
            <span>Learning Streak Reminders</span>
          </label>
        </div>
      </div>
    </div>
  );
};

export const ProfileSettingsView: React.FC = () => {
  const {
    profile,
    firebaseUser,
    authReady,
    openAuthModal,
    resendVerificationEmail,
    refreshVerificationStatus,
    signOutUser,
    darkMode,
    toggleDarkMode,
    highContrast,
    toggleHighContrast,
    updateUserProfileSettings,
    openLegal,
    cookieConsent,
    setCookiePrefsOpen,
    enrollments,
    quizAttempts,
    certificates,
    codeSnippets,
    submissions,
    showToast,
  } = useLms();

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(profile?.preferredDifficulty || 'beginner');
  const [savedMsg, setSavedMsg] = useState('');
  const [exportMsg, setExportMsg] = useState('');

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setDifficulty(profile.preferredDifficulty);
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    try {
      await updateUserProfileSettings({
        displayName: displayName.trim() || profile?.displayName,
        preferredDifficulty: difficulty,
        accessibilityHighContrast: highContrast,
      });
      setSavedMsg('Profile preferences saved.');
      setTimeout(() => setSavedMsg(''), 2500);
    } catch {
      // error toast handled in LmsContext
    }
  };

  const handleExportMyData = () => {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        platform: 'ManaLearn (powered by MANATECH)',
        account: profile
          ? {
              uid: profile.uid,
              displayName: profile.displayName,
              email: profile.email,
              role: profile.role,
              xp: profile.xp,
              level: profile.level,
              streakDays: profile.streakDays,
              totalHours: profile.totalHours,
              preferredDifficulty: profile.preferredDifficulty,
              accessibilityHighContrast: profile.accessibilityHighContrast,
            }
          : null,
        cookieConsent,
        enrollments,
        quizAttempts,
        certificates,
        submissions,
        codeSnippets,
      };
      downloadTextFile(
        `manalearn-data-${new Date().toISOString().slice(0, 10)}.json`,
        JSON.stringify(payload, null, 2),
        'application/json;charset=utf-8'
      );
      setExportMsg('Your learning archive has been downloaded as JSON.');
      setTimeout(() => setExportMsg(''), 3500);
      showToast('success', 'Learning Archive Downloaded', 'Exported as JSON.');
    } catch (err) {
      showToast('error', 'Export Failed', err instanceof Error ? err.message : 'Unable to export data.');
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Profile & Accessibility Settings
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Personalize your learning pace, display theme, and accessibility options.
        </p>
      </div>

      {!authReady ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <p className="text-sm text-slate-500 dark:text-slate-400">Loading your learner profile...</p>
        </div>
      ) : !firebaseUser ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Create an account from scratch or sign in with Google to save your learner profile, progress, certificates, and personalized preferences.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => openAuthModal('signup')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg"
            >
              <UserPlus className="w-4 h-4" />
              <span>Create Account</span>
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('signin')}
              className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold rounded-lg"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In / Google</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Profile Summary Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              {(profile?.photoURL || firebaseUser.photoURL) ? (
                <img
                  src={profile?.photoURL || firebaseUser.photoURL || ''}
                  alt={profile?.displayName || firebaseUser.displayName || 'Learner'}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-blue-700 text-white font-display font-bold text-xl flex items-center justify-center shrink-0">
                  {(profile?.displayName || firebaseUser.displayName || 'M').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white truncate">
                    {profile?.displayName || firebaseUser.displayName || 'ManaLearn Learner'}
                  </h2>
                  <span className="px-2 py-0.5 text-[11px] font-semibold capitalize rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900">
                    {profile?.role || 'student'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {profile?.email || firebaseUser.email}
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300 mt-2 tabular-nums">
                  <span><strong>Level {profile?.level || 1}</strong></span>
                  <span>·</span>
                  <span>{profile?.xp || 0} XP</span>
                  <span>·</span>
                  <span>{profile?.streakDays || 1} day streak</span>
                  <span>·</span>
                  <span>{profile?.totalHours || 0} hrs learned</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={signOutUser}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

          {!firebaseUser.emailVerified && (
            <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <MailCheck className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display font-bold text-sm text-amber-950 dark:text-amber-100">
                    Email Verification Pending
                  </h3>
                  <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                    Verify the link sent to {firebaseUser.email} to enable cloud progress saving, XP updates, and certificates.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void resendVerificationEmail()}
                  className="px-3.5 py-2 rounded-lg border border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-900 text-xs font-semibold text-amber-900 dark:text-amber-200"
                >
                  Resend Link
                </button>
                <button
                  type="button"
                  onClick={() => void refreshVerificationStatus()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh Status</span>
                </button>
              </div>
            </div>
          )}

          <form
            onSubmit={handleSave}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5"
          >
            {savedMsg && (
              <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-xs text-emerald-700 dark:text-emerald-300">
                {savedMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1.5">Full Name (Used on Certificates)</label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Email Address</label>
              <input
                type="email"
                disabled
                value={profile?.email || firebaseUser.email || ''}
                className="w-full px-3.5 py-2 text-sm bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Preferred AI & Course Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg capitalize"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg"
            >
              Save Profile Settings
            </button>
          </form>
        </div>
      )}

      {/* Theme & Accessibility */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="font-display font-bold text-base">Display & Accessibility</h2>

        <div className="flex items-center justify-between py-2">
          <div>
            <div className="text-sm font-medium">Color Theme</div>
            <div className="text-xs text-slate-500">Switch between light and dark navy workspaces</div>
          </div>
          <button
            onClick={toggleDarkMode}
            className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </div>

        <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-sm font-medium">High-Contrast Accessibility Mode</div>
            <div className="text-xs text-slate-500">Increases contrast across text, borders, and controls</div>
          </div>
          <button
            onClick={toggleHighContrast}
            className={`px-4 py-2 rounded-lg text-sm font-semibold ${
              highContrast ? 'bg-blue-700 text-white' : 'border border-slate-200 dark:border-slate-700'
            }`}
          >
            {highContrast ? 'Enabled' : 'Enable'}
          </button>
        </div>
      </div>

      {/* Privacy, Legal & Your Data */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          <h2 className="font-display font-bold text-base">Privacy, Legal &amp; Your Data</h2>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Review how ManaLearn (powered by MANATECH) handles personal information, adjust browser storage preferences, or download a
          portable JSON copy of your learning records. For data deletion requests, email{' '}
          <a href="mailto:privacy@manalearn.edu" className="text-blue-700 dark:text-blue-400 font-semibold underline">
            privacy@manalearn.edu
          </a>
          .
        </p>

        {exportMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-xs text-emerald-700 dark:text-emerald-300">
            {exportMsg}
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => openLegal('privacy')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <FileText className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
            <span>Data Privacy Policy</span>
          </button>
          <button
            type="button"
            onClick={() => openLegal('cookies')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Cookie className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
            <span>Cookie Policy</span>
          </button>
          <button
            type="button"
            onClick={() => openLegal('terms')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <FileText className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
            <span>Terms &amp; AI Policy</span>
          </button>
          <button
            type="button"
            onClick={() => setCookiePrefsOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <span>Manage Cookie Preferences</span>
          </button>
          {firebaseUser && (
            <button
              type="button"
              onClick={handleExportMyData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-lg"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download My Learning Data (JSON)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
