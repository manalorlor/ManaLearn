import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  ClipboardCheck,
  Code2,
  Compass,
  FileSpreadsheet,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  MailCheck,
  Menu,
  MessageSquare,
  Mic,
  Moon,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Trophy,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { NavView, UserRole } from '../types/lms';
import { BrandLogo } from './BrandLogo';
import { AiAssistantView } from './AiAssistantView';

interface NavItem {
  id: NavView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    firebaseUser,
    authReady,
    profile,
    activeRoleView,
    setActiveRoleView,
    activeView,
    setActiveView,
    openLegal,
    setCookiePrefsOpen,
    darkMode,
    toggleDarkMode,
    globalSearch,
    setGlobalSearch,
    notifications,
    openAuthModal,
    resendVerificationEmail,
    refreshVerificationStatus,
    signOutUser,
    courses,
    setSelectedCourseId,
    setSelectedLessonId,
  } = useLms();

  const displayName = profile?.displayName || firebaseUser?.displayName || 'ManaLearn Learner';
  const avatarUrl = profile?.photoURL || firebaseUser?.photoURL || undefined;
  const userInitial = displayName.charAt(0).toUpperCase();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const userRole = profile?.role || 'student';

  const studentNav: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'explore', label: 'Explore Courses', icon: Compass },
    { id: 'my-learning', label: 'My Learning', icon: BookOpen },
    { id: 'office-labs', label: 'Office Labs', icon: FileSpreadsheet },
    { id: 'codelab', label: 'CodeLab', icon: Code2 },
    { id: 'ai-assistant', label: 'AI Assistant', icon: Sparkles },
    { id: 'voice-learning', label: 'Voice Learning', icon: Mic },
    { id: 'assessments', label: 'Assessments', icon: ClipboardCheck },
    { id: 'assignments', label: 'Assignments', icon: GraduationCap },
    { id: 'achievements', label: 'Achievements', icon: Trophy },
    { id: 'certificates', label: 'Certificates', icon: Award },
    { id: 'community', label: 'Community', icon: MessageSquare },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { id: 'profile', label: 'Profile', icon: UserIcon },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const instructorNav: NavItem[] = [
    { id: 'instructor-dashboard', label: 'Instructor Dashboard', icon: BarChart3 },
    { id: 'instructor-builder', label: 'Course Builder', icon: BookOpen },
    { id: 'instructor-grading', label: 'Grading Queue', icon: ClipboardCheck },
    { id: 'explore', label: 'Course Catalog', icon: Compass },
    { id: 'community', label: 'Community', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const adminNav: NavItem[] = [
    { id: 'admin-dashboard', label: 'Admin Dashboard', icon: Shield },
    { id: 'admin-users', label: 'Users & Roles', icon: Users },
    { id: 'instructor-builder', label: 'Courses & Categories', icon: BookOpen },
    { id: 'certificates', label: 'Certificates', icon: Award },
    { id: 'community', label: 'Announcements & Forum', icon: MessageSquare },
    { id: 'settings', label: 'Platform Settings', icon: Settings },
  ];

  const currentNav =
    activeRoleView === 'admin'
      ? adminNav
      : activeRoleView === 'instructor'
      ? instructorNav
      : studentNav;

  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    const results: { label: string; sub: string; action: () => void }[] = [];
    for (const c of courses) {
      if (c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)) {
        results.push({
          label: c.title,
          sub: `${c.category} · ${c.level}`,
          action: () => {
            setSelectedCourseId(c.id);
            setSelectedLessonId(c.modules[0]?.lessons[0]?.id || '');
            setActiveView('course-player');
            setGlobalSearch('');
          },
        });
      }
      for (const m of c.modules) {
        for (const l of m.lessons) {
          if (l.title.toLowerCase().includes(q)) {
            results.push({
              label: l.title,
              sub: `Lesson in ${c.title}`,
              action: () => {
                setSelectedCourseId(c.id);
                setSelectedLessonId(l.id);
                setActiveView('course-player');
                setGlobalSearch('');
              },
            });
          }
        }
      }
    }
    return results.slice(0, 6);
  }, [globalSearch, courses]);

  const switchRole = (role: UserRole) => {
    setActiveRoleView(role);
    if (role === 'admin') setActiveView('admin-dashboard');
    else if (role === 'instructor') setActiveView('instructor-dashboard');
    else setActiveView('dashboard');
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <button onClick={() => setActiveView('home')} className="text-left">
          <BrandLogo />
        </button>
        <button
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1 text-slate-500"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Role Switcher for Admins/Instructors */}
      {(userRole === 'admin' || userRole === 'instructor') && (
        <div className="px-4 pt-4">
          <div className="text-[11px] font-semibold text-slate-500 mb-1.5 px-1">
            Workspace Role
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
            <button
              onClick={() => switchRole('student')}
              className={`py-1 rounded font-medium ${activeRoleView === 'student' ? 'bg-white dark:bg-slate-900 shadow-sm' : 'text-slate-600 dark:text-slate-400'}`}
            >
              Student
            </button>
            <button
              onClick={() => switchRole('instructor')}
              className={`py-1 rounded font-medium ${activeRoleView === 'instructor' ? 'bg-white dark:bg-slate-900 shadow-sm' : 'text-slate-600 dark:text-slate-400'}`}
            >
              Instructor
            </button>
            {userRole === 'admin' && (
              <button
                onClick={() => switchRole('admin')}
                className={`py-1 rounded font-medium ${activeRoleView === 'admin' ? 'bg-white dark:bg-slate-900 shadow-sm' : 'text-slate-600 dark:text-slate-400'}`}
              >
                Admin
              </button>
            )}
          </div>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5" aria-label="Main workspace navigation">
        <button
          onClick={() => {
            setActiveView('home');
            setMobileMenuOpen(false);
          }}
          className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Home className="w-4 h-4 shrink-0" />
          <span>Public Homepage</span>
        </button>

        {currentNav.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveView(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                isActive
                  ? 'bg-blue-700 text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span className="flex items-center gap-3 truncate">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="text-xs font-mono tabular-nums px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
        {!authReady ? (
          <div className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400 text-center">
            Loading profile...
          </div>
        ) : firebaseUser ? (
          <>
            <button
              type="button"
              onClick={() => {
                setActiveView('profile');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 p-2.5 rounded-xl border transition-colors text-left ${
                activeView === 'profile' || activeView === 'settings'
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70'
              }`}
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-blue-700 text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                  {userInitial}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {displayName}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 capitalize truncate tabular-nums">
                  {userRole} · Lv {profile?.level || 1} · {profile?.xp || 0} XP
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={signOutUser}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => openAuthModal('signup')}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-lg"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Get Started / Sign In</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full z-10 shadow-xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Workspace Bar */}
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-xl relative">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={globalSearch}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search courses, lessons, Excel, Python, or AI topics..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-600"
              />
              {searchFocused && globalSearch.trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg overflow-hidden z-50">
                  {searchResults.length > 0 ? (
                    searchResults.map((r, i) => (
                      <button
                        key={i}
                        onMouseDown={r.action}
                        className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 border-b last:border-b-0 border-slate-100 dark:border-slate-800"
                      >
                        <div className="text-sm font-medium">{r.label}</div>
                        <div className="text-xs text-slate-500">{r.sub}</div>
                      </button>
                    ))
                  ) : (
                    <button
                      onMouseDown={() => setActiveView('ai-assistant')}
                      className="w-full text-left px-4 py-3 text-sm text-blue-700 dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      Ask ManaLearn AI about “{globalSearch}”
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={toggleDarkMode}
              aria-label="Toggle light or dark mode"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setActiveView('notifications')}
              aria-label="Notifications"
              className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 px-1.5 text-[10px] font-bold bg-blue-700 text-white rounded-full tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>
            {firebaseUser ? (
              <button
                type="button"
                onClick={() => setActiveView('profile')}
                aria-label="Open your profile"
                className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-blue-700 text-white text-xs font-bold flex items-center justify-center">
                    {userInitial}
                  </div>
                )}
                <span className="hidden sm:inline text-xs font-semibold text-slate-900 dark:text-white max-w-[140px] truncate">
                  {displayName}
                </span>
              </button>
            ) : authReady ? (
              <button
                type="button"
                onClick={() => openAuthModal('signin')}
                className="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0"
              >
                Sign In
              </button>
            ) : null}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {firebaseUser && !firebaseUser.emailVerified && (
            <div className="mb-6 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                <MailCheck className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
                <div>
                  <span className="font-semibold">Verify your email ({firebaseUser.email})</span>{' '}
                  to sync course progress, earn XP, and claim verified certificates.
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void resendVerificationEmail()}
                  className="px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-900 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-100/60 dark:hover:bg-amber-900/30 transition-colors"
                >
                  Resend Email
                </button>
                <button
                  type="button"
                  onClick={() => void refreshVerificationStatus()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>I've Verified</span>
                </button>
              </div>
            </div>
          )}
          {children}
        </main>

        <footer className="border-t border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 py-4 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-3 max-w-7xl w-full mx-auto">
          <span>© {new Date().getFullYear()} ManaLearn · powered by MANATECH</span>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => openLegal('privacy')} className="hover:text-blue-700 dark:hover:text-blue-400">
              Privacy Policy
            </button>
            <button type="button" onClick={() => openLegal('cookies')} className="hover:text-blue-700 dark:hover:text-blue-400">
              Cookies
            </button>
            <button type="button" onClick={() => openLegal('terms')} className="hover:text-blue-700 dark:hover:text-blue-400">
              Terms
            </button>
            <button type="button" onClick={() => openLegal('ai-use')} className="hover:text-blue-700 dark:hover:text-blue-400">
              AI Policy
            </button>
            <button type="button" onClick={() => setCookiePrefsOpen(true)} className="hover:text-blue-700 dark:hover:text-blue-400">
              Cookie Settings
            </button>
          </div>
        </footer>
      </div>

      {/* Floating ManaLearn AI Button & Quick Drawer */}
      {activeView !== 'ai-assistant' && (
        <div className="fixed bottom-5 right-5 z-40">
          {aiDrawerOpen ? (
            <div className="w-[92vw] sm:w-[440px] shadow-2xl rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="px-4 py-2.5 bg-blue-700 text-white flex items-center justify-between text-xs font-semibold">
                <span>ManaLearn AI Quick Tutor</span>
                <button onClick={() => setAiDrawerOpen(false)} aria-label="Close AI drawer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <AiAssistantView compact />
            </div>
          ) : (
            <button
              onClick={() => setAiDrawerOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-full shadow-lg transition-transform hover:scale-[1.02]"
            >
              <Sparkles className="w-4 h-4" />
              <span>ManaLearn AI</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
