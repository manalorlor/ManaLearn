import React, { useEffect, useState } from 'react';
import { Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { useLms } from '../context/LmsContext';

export const CookieConsentBanner: React.FC = () => {
  const {
    cookieConsent,
    cookiePrefsOpen,
    setCookiePrefsOpen,
    updateCookieConsent,
    openLegal,
  } = useLms();

  const [functional, setFunctional] = useState<boolean>(cookieConsent?.functional ?? true);
  const [analytics, setAnalytics] = useState<boolean>(cookieConsent?.analytics ?? true);

  useEffect(() => {
    if (cookiePrefsOpen) {
      setFunctional(cookieConsent?.functional ?? true);
      setAnalytics(cookieConsent?.analytics ?? true);
    }
  }, [cookiePrefsOpen, cookieConsent]);

  return (
    <>
      {cookieConsent === null && !cookiePrefsOpen && (
        <aside
          aria-label="Cookie and Privacy Notice"
          className="fixed bottom-4 left-4 right-4 z-50 max-w-4xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl p-5 sm:p-6"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-display font-bold text-base">
                <Cookie className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                <span>Cookies, Local Storage & Privacy Choices</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                ManaLearn (powered by MANATECH) uses strictly necessary storage for Google Sign-In sessions and security, plus optional
                storage for accessibility theme preferences and learning progress analytics. We do not sell personal
                data or use third-party advertising trackers.{' '}
                <button
                  type="button"
                  onClick={() => openLegal('privacy')}
                  className="font-semibold text-blue-700 dark:text-blue-400 underline underline-offset-2"
                >
                  Privacy Policy
                </button>{' '}
                ·{' '}
                <button
                  type="button"
                  onClick={() => openLegal('cookies')}
                  className="font-semibold text-blue-700 dark:text-blue-400 underline underline-offset-2"
                >
                  Cookie Policy
                </button>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setCookiePrefsOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Manage Preferences</span>
              </button>
              <button
                type="button"
                onClick={() => updateCookieConsent({ functional: false, analytics: false })}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={() => updateCookieConsent({ functional: true, analytics: true })}
                className="px-4 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-lg"
              >
                Accept All
              </button>
            </div>
          </div>
        </aside>
      )}

      {cookiePrefsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-prefs-title"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                <h2 id="cookie-prefs-title" className="font-display font-bold text-base text-slate-900 dark:text-white">
                  Manage Cookie & Storage Preferences
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCookiePrefsOpen(false)}
                aria-label="Close cookie preferences"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Choose how ManaLearn (powered by MANATECH) stores preferences in your browser. Strictly necessary authentication and
                consent storage cannot be turned off because sign-in and security depend on them.
              </p>

              {/* Strictly Necessary */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-1.5 bg-slate-50 dark:bg-slate-950/60">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Strictly Necessary Storage
                  </span>
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Always Active
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Maintains your Firebase Authentication session, prevents cross-site tampering, and remembers your
                  privacy consent decision (<code className="font-mono">manatech_cookie_consent</code>).
                </p>
              </div>

              {/* Functional */}
              <label className="block border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-1.5 cursor-pointer hover:border-blue-600/50">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Functional & Accessibility Preferences
                  </span>
                  <input
                    type="checkbox"
                    checked={functional}
                    onChange={(e) => setFunctional(e.target.checked)}
                    className="w-4 h-4 accent-blue-700"
                  />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Remembers your Dark/Light workspace theme and High-Contrast accessibility mode across visits (
                  <code className="font-mono">manatech_ui_prefs</code>).
                </p>
              </label>

              {/* Analytics */}
              <label className="block border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-1.5 cursor-pointer hover:border-blue-600/50">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Learning Analytics & AI Personalization
                  </span>
                  <input
                    type="checkbox"
                    checked={analytics}
                    onChange={(e) => setAnalytics(e.target.checked)}
                    className="w-4 h-4 accent-blue-700"
                  />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Helps adapt recommended courses, study streak summaries, and AI tutor explanations to your chosen
                  skill level. Never shared with third-party advertisers.
                </p>
              </label>

              <div className="pt-1 text-xs text-slate-500 dark:text-slate-400">
                Read full details in our{' '}
                <button
                  type="button"
                  onClick={() => {
                    setCookiePrefsOpen(false);
                    openLegal('cookies');
                  }}
                  className="text-blue-700 dark:text-blue-400 font-semibold underline"
                >
                  Cookie & Local Storage Policy
                </button>{' '}
                and{' '}
                <button
                  type="button"
                  onClick={() => {
                    setCookiePrefsOpen(false);
                    openLegal('privacy');
                  }}
                  className="text-blue-700 dark:text-blue-400 font-semibold underline"
                >
                  Data Privacy Policy
                </button>
                .
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => updateCookieConsent({ functional: false, analytics: false })}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={() => updateCookieConsent({ functional: true, analytics: true })}
                className="px-3.5 py-2 text-xs font-semibold text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/40"
              >
                Accept All
              </button>
              <button
                type="button"
                onClick={() => updateCookieConsent({ functional, analytics })}
                className="px-4 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-lg"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
