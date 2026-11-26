import { CookieConsentPreferences } from '../types/lms';

export const COOKIE_CONSENT_STORAGE_KEY = 'manatech_cookie_consent';
export const UI_PREFS_STORAGE_KEY = 'manatech_ui_prefs';
export const COOKIE_POLICY_VERSION = '2026-11';

let memoryConsentFallback: CookieConsentPreferences | null = null;

export function loadCookieConsent(): CookieConsentPreferences | null {
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return memoryConsentFallback;
    const parsed = JSON.parse(raw) as Partial<CookieConsentPreferences>;
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      typeof parsed.functional === 'boolean' &&
      typeof parsed.analytics === 'boolean'
    ) {
      return {
        necessary: true,
        functional: parsed.functional,
        analytics: parsed.analytics,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
        version: typeof parsed.version === 'string' ? parsed.version : COOKIE_POLICY_VERSION,
      };
    }
    return memoryConsentFallback;
  } catch {
    return memoryConsentFallback;
  }
}

export function saveCookieConsent(
  prefs: Pick<CookieConsentPreferences, 'functional' | 'analytics'>
): CookieConsentPreferences {
  const record: CookieConsentPreferences = {
    necessary: true,
    functional: prefs.functional,
    analytics: prefs.analytics,
    updatedAt: new Date().toISOString(),
    version: COOKIE_POLICY_VERSION,
  };
  memoryConsentFallback = record;
  try {
    window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(record));
    if (!prefs.functional) {
      window.localStorage.removeItem(UI_PREFS_STORAGE_KEY);
    }
  } catch {
    // Fallback remains in memory if storage is blocked
  }
  return record;
}

export function loadUiPrefs(): { darkMode?: boolean; highContrast?: boolean } {
  try {
    const consent = loadCookieConsent();
    if (consent && !consent.functional) return {};
    const raw = window.localStorage.getItem(UI_PREFS_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as { darkMode?: boolean; highContrast?: boolean };
  } catch {
    return {};
  }
}

export function saveUiPrefs(prefs: { darkMode: boolean; highContrast: boolean }): void {
  try {
    const consent = loadCookieConsent();
    if (consent && !consent.functional) return;
    window.localStorage.setItem(UI_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
