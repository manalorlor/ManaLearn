import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  deleteDoc,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  ALL_BADGES,
  ASSETS,
  BUILTIN_ASSIGNMENTS,
  BUILTIN_COURSES,
  BUILTIN_QUIZZES,
} from '../data/curriculum';
import {
  AnnouncementItem,
  Assignment,
  AssignmentSubmission,
  BadgeItem,
  CertificateRecord,
  CodeSnippet,
  CookieConsentPreferences,
  Course,
  CourseCategory,
  DifficultyLevel,
  DiscussionPost,
  DiscussionReply,
  Enrollment,
  LegalSection,
  NavView,
  NotificationItem,
  PublicProfile,
  QuizAttempt,
  ToastItem,
  ToastType,
  UserProfile,
  UserRole,
} from '../types/lms';
import { generateSafeId } from '../utils/download';
import { loadCookieConsent, loadUiPrefs, saveCookieConsent, saveUiPrefs } from '../utils/cookieConsent';

const BOOTSTRAP_ADMIN_EMAIL = (import.meta.env.VITE_BOOTSTRAP_ADMIN_EMAIL || '').trim().toLowerCase();

export type AuthModalTab = 'signup' | 'signin';

export interface SignUpWithEmailInput {
  displayName: string;
  email: string;
  password: string;
  preferredDifficulty?: DifficultyLevel;
}

export interface AuthActionResult {
  ok: boolean;
  needsVerification?: boolean;
  error?: string;
}

function mapFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string } | null)?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please check your details and try again.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 8 characters with letters and numbers.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Console. Use Google sign-in or enable Email/Password in Authentication settings.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign-in window was closed before finishing.';
    case 'auth/popup-blocked':
      return 'Pop-up was blocked by your browser. Please allow pop-ups or create an account with email.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to authentication. Check your connection and retry.';
    default:
      return 'Could not complete authentication right now. Please try again.';
  }
}

function getPendingPrefKey(uid: string): string {
  return `manalearn_pref_diff_${uid}`;
}

function readPendingDifficulty(uid: string): DifficultyLevel {
  try {
    const val = sessionStorage.getItem(getPendingPrefKey(uid));
    if (val === 'beginner' || val === 'intermediate' || val === 'advanced') return val;
  } catch {
    // ignore storage access issues
  }
  return 'beginner';
}

function savePendingDifficulty(uid: string, difficulty: DifficultyLevel): void {
  try {
    sessionStorage.setItem(getPendingPrefKey(uid), difficulty);
  } catch {
    // ignore storage access issues
  }
}

function clearPendingDifficulty(uid: string): void {
  try {
    sessionStorage.removeItem(getPendingPrefKey(uid));
  } catch {
    // ignore storage access issues
  }
}

interface LmsContextValue {
  firebaseUser: User | null;
  authReady: boolean;
  profile: UserProfile | null;
  activeRoleView: UserRole;
  setActiveRoleView: (role: UserRole) => void;
  activeView: NavView;
  setActiveView: (view: NavView) => void;
  legalSection: LegalSection;
  setLegalSection: (section: LegalSection) => void;
  openLegal: (section?: LegalSection) => void;
  cookieConsent: CookieConsentPreferences | null;
  cookiePrefsOpen: boolean;
  setCookiePrefsOpen: (open: boolean) => void;
  updateCookieConsent: (prefs: { functional: boolean; analytics: boolean }) => void;
  selectedCourseId: string;
  setSelectedCourseId: (courseId: string) => void;
  selectedLessonId: string;
  setSelectedLessonId: (lessonId: string) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  highContrast: boolean;
  toggleHighContrast: () => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  authModalOpen: boolean;
  authModalTab: AuthModalTab;
  openAuthModal: (tab?: AuthModalTab) => void;
  closeAuthModal: () => void;
  signInWithGoogle: () => Promise<AuthActionResult>;
  signUpWithEmail: (input: SignUpWithEmailInput) => Promise<AuthActionResult>;
  signInWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  sendPasswordReset: (email: string) => Promise<AuthActionResult>;
  resendVerificationEmail: () => Promise<boolean>;
  refreshVerificationStatus: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  authError: string;
  setAuthError: (msg: string) => void;
  courses: Course[];
  enrollments: Enrollment[];
  quizAttempts: QuizAttempt[];
  assignments: Assignment[];
  submissions: AssignmentSubmission[];
  certificates: CertificateRecord[];
  discussions: DiscussionPost[];
  notifications: NotificationItem[];
  codeSnippets: CodeSnippet[];
  announcements: AnnouncementItem[];
  leaderboard: PublicProfile[];
  allUsersAdmin: UserProfile[];
  badges: BadgeItem[];
  enrollInCourse: (courseId: string) => Promise<void>;
  toggleLessonComplete: (courseId: string, lessonId: string) => Promise<void>;
  toggleLessonBookmark: (courseId: string, lessonId: string) => Promise<void>;
  setLastVisitedLesson: (courseId: string, lessonId: string) => Promise<void>;
  saveLessonNote: (courseId: string, lessonId: string, content: string) => Promise<void>;
  loadLessonNote: (lessonId: string) => Promise<string>;
  recordQuizAttempt: (quizId: string, courseId: string, scorePercent: number, passed: boolean, answersCount: number) => Promise<void>;
  submitAssignment: (assignmentId: string, courseId: string, content: string, attachmentUrl: string) => Promise<void>;
  gradeSubmission: (submissionId: string, status: 'graded' | 'returned', grade: number, feedback: string) => Promise<void>;
  issueCertificate: (courseId: string, courseTitle: string, instructorName: string) => Promise<CertificateRecord | null>;
  verifyCertificateById: (certificateId: string) => Promise<CertificateRecord | null>;
  createDiscussionPost: (courseId: string, title: string, body: string, category: string) => Promise<void>;
  addDiscussionReply: (postId: string, body: string) => Promise<void>;
  loadDiscussionReplies: (postId: string) => Promise<DiscussionReply[]>;
  deleteDiscussionPost: (postId: string) => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  saveCodeSnippet: (title: string, language: CodeSnippet['language'], code: string) => Promise<void>;
  createCustomCourse: (input: {
    title: string;
    category: CourseCategory;
    level: DifficultyLevel;
    description: string;
    durationHours: number;
  }) => Promise<void>;
  createAssignment: (input: {
    courseId: string;
    title: string;
    type: string;
    instructions: string;
    dueDate: string;
  }) => Promise<void>;
  createAnnouncement: (title: string, body: string) => Promise<void>;
  updateUserProfileSettings: (updates: Partial<Pick<UserProfile, 'displayName' | 'preferredDifficulty' | 'accessibilityHighContrast'>>) => Promise<void>;
  assignUserRole: (targetUid: string, newRole: UserRole) => Promise<void>;
  markAiInteraction: () => void;
  markLabPractice: (labType: 'excel' | 'word' | 'powerpoint' | 'code') => void;
  toasts: ToastItem[];
  showToast: (type: ToastType, title: string, message?: string) => void;
  dismissToast: (id: string) => void;
}

const LmsContext = createContext<LmsContextValue | null>(null);

export const LmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeRoleView, setActiveRoleView] = useState<UserRole>('student');
  const initialUiPrefs = useMemo(() => loadUiPrefs(), []);
  const [activeView, setActiveView] = useState<NavView>('home');
  const [legalSection, setLegalSection] = useState<LegalSection>('privacy');
  const [cookieConsent, setCookieConsent] = useState<CookieConsentPreferences | null>(() => loadCookieConsent());
  const [cookiePrefsOpen, setCookiePrefsOpen] = useState<boolean>(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(BUILTIN_COURSES[0].id);
  const [selectedLessonId, setSelectedLessonId] = useState<string>(BUILTIN_COURSES[0].modules[0].lessons[0].id);
  const [darkMode, setDarkMode] = useState<boolean>(Boolean(initialUiPrefs.darkMode));
  const [highContrast, setHighContrast] = useState<boolean>(Boolean(initialUiPrefs.highContrast));
  const [globalSearch, setGlobalSearch] = useState<string>('');

  const [customCourses, setCustomCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [customAssignments, setCustomAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [discussions, setDiscussions] = useState<DiscussionPost[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [codeSnippets, setCodeSnippets] = useState<CodeSnippet[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [leaderboard, setLeaderboard] = useState<PublicProfile[]>([]);
  const [allUsersAdmin, setAllUsersAdmin] = useState<UserProfile[]>([]);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<AuthModalTab>('signup');
  const pendingCourseRef = useRef<string | null>(null);
  const activeViewRef = useRef<NavView>(activeView);
  useEffect(() => {
    activeViewRef.current = activeView;
  }, [activeView]);

  const openAuthModal = (tab: AuthModalTab = 'signup') => {
    setAuthError('');
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthError('');
    setAuthModalOpen(false);
  };

  // Local session activity flags for badge evaluation
  const [usedAi, setUsedAi] = useState(false);
  const [practicedLabs, setPracticedLabs] = useState<Record<string, boolean>>({});
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const showToast = (type: ToastType, title: string, message?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const reportFirestoreActionError = (
    err: unknown,
    operationType: OperationType,
    path: string,
    title: string,
    userMsg: string
  ): never => {
    showToast('error', title, userMsg);
    return handleFirestoreError(err, operationType, path);
  };

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    saveUiPrefs({ darkMode, highContrast });
  }, [darkMode, highContrast]);

  useEffect(() => {
    const root = document.documentElement;
    if (highContrast) root.classList.add('high-contrast');
    else root.classList.remove('high-contrast');
    saveUiPrefs({ darkMode, highContrast });
  }, [darkMode, highContrast]);

  const openLegal = (section: LegalSection = 'privacy') => {
    setLegalSection(section);
    setActiveView('legal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateCookieConsent = (prefs: { functional: boolean; analytics: boolean }) => {
    const saved = saveCookieConsent(prefs);
    setCookieConsent(saved);
    if (prefs.functional) {
      saveUiPrefs({ darkMode, highContrast });
    }
    setCookiePrefsOpen(false);
    showToast('success', 'Cookie Preferences Saved', 'Your browser storage choices have been updated.');
  };

  const ensureUserFirestoreProfile = useCallback(
    async (user: User, preferredDifficultyOverride?: DifficultyLevel) => {
      const displayName = (user.displayName || user.email?.split('@')[0] || 'ManaLearn Learner').slice(0, 100);
      const email = (user.email || 'learner@manatech.edu').slice(0, 200);
      const chosenDifficulty = preferredDifficultyOverride || readPendingDifficulty(user.uid);

      if (!user.emailVerified) {
        setProfile({
          uid: user.uid,
          displayName,
          email,
          role: 'student',
          xp: 120,
          level: 1,
          streakDays: 1,
          totalHours: 1.5,
          preferredDifficulty: chosenDifficulty,
          accessibilityHighContrast: false,
          photoURL: user.photoURL || undefined,
        });
        return;
      }

      try {
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);
        const isBootAdmin =
          Boolean(BOOTSTRAP_ADMIN_EMAIL) &&
          user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL &&
          user.emailVerified;

        if (!snap.exists()) {
          const initialRole: UserRole = isBootAdmin ? 'admin' : 'student';
          const batch = writeBatch(db);
          batch.set(userRef, {
            uid: user.uid,
            displayName,
            email,
            role: initialRole,
            xp: 120,
            level: 1,
            streakDays: 1,
            totalHours: 1.5,
            preferredDifficulty: chosenDifficulty,
            accessibilityHighContrast: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'publicProfiles', user.uid), {
            uid: user.uid,
            displayName,
            role: initialRole,
            xp: 120,
            level: 1,
            badgesCount: 0,
            updatedAt: serverTimestamp(),
          });
          const welcomeNotifId = generateSafeId('notif');
          batch.set(doc(db, 'notifications', welcomeNotifId), {
            id: welcomeNotifId,
            userId: user.uid,
            title: 'Welcome to ManaLearn',
            message: 'Powered by MANATECH. Explore Microsoft Excel, Python, CodeLab, or ask ManaLearn AI your first question.',
            type: 'welcome',
            read: false,
            createdAt: serverTimestamp(),
          });
          await batch.commit();
          clearPendingDifficulty(user.uid);
        } else {
          const data = snap.data() as UserProfile;
          setHighContrast(Boolean(data.accessibilityHighContrast));
          clearPendingDifficulty(user.uid);
        }

        if (activeViewRef.current === 'home') {
          setActiveView('dashboard');
        }
      } catch (err) {
        console.error('Error initializing user profile:', err);
      }
    },
    []
  );

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await ensureUserFirestoreProfile(user);
      } else {
        setProfile(null);
        setEnrollments([]);
        setQuizAttempts([]);
        setSubmissions([]);
        setCertificates([]);
        setNotifications([]);
        setCodeSnippets([]);
        setAllUsersAdmin([]);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [ensureUserFirestoreProfile]);

  // Public safe Firestore listeners
  useEffect(() => {
    const unsubCourses = onSnapshot(
      query(collection(db, 'courses'), where('published', '==', true)),
      (snap) => {
        const list: Course[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: data.id,
            title: data.title,
            category: data.category as CourseCategory,
            level: data.level as DifficultyLevel,
            description: data.description,
            durationHours: Number(data.durationHours) || 6,
            instructorId: data.instructorId,
            instructorName: data.instructorName,
            thumbnail: ASSETS.aiThumb,
            objectives: [
              'Master core practical concepts with guided exercises',
              'Complete interactive quizzes and real-world projects',
            ],
            topics: [data.category],
            published: Boolean(data.published),
            isCustom: true,
            modules: [
              {
                id: `${data.id}-m1`,
                title: 'Module 1: Core Foundations',
                lessons: [
                  {
                    id: `${data.id}-l1`,
                    title: `Getting Started with ${data.title}`,
                    durationMinutes: 20,
                    type: 'text',
                    content: data.description,
                  },
                ],
              },
            ],
          };
        });
        setCustomCourses(list);
      },
      (err) => {
        console.warn('Courses listener notice:', err.message);
      }
    );

    const unsubAssign = onSnapshot(
      query(collection(db, 'assignments'), where('courseId', '>', '')),
      (snap) => {
        const list: Assignment[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: data.id,
            courseId: data.courseId,
            title: data.title,
            type: data.type,
            instructions: data.instructions,
            dueDate: data.dueDate,
            instructorId: data.instructorId,
          };
        });
        setCustomAssignments(list);
      },
      (err) => {
        console.warn('Assignments listener notice:', err.message);
      }
    );

    const unsubDisc = onSnapshot(
      query(collection(db, 'discussions'), where('repliesCount', '>=', 0)),
      (snap) => {
        const list: DiscussionPost[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: data.id,
            courseId: data.courseId,
            authorId: data.authorId,
            authorName: data.authorName,
            authorRole: data.authorRole,
            title: data.title,
            body: data.body,
            category: data.category,
            repliesCount: Number(data.repliesCount) || 0,
            createdAtLabel: data.createdAt?.toDate ? data.createdAt.toDate().toLocaleDateString() : 'Just now',
          };
        });
        setDiscussions(list);
      },
      (err) => {
        console.warn('Discussions listener notice:', err.message);
      }
    );

    const unsubAnnounce = onSnapshot(
      query(collection(db, 'announcements'), where('title', '>', '')),
      (snap) => {
        const list: AnnouncementItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: data.id,
            title: data.title,
            body: data.body,
            authorId: data.authorId,
            authorName: data.authorName,
            createdAtLabel: data.createdAt?.toDate ? data.createdAt.toDate().toLocaleDateString() : 'Today',
          };
        });
        setAnnouncements(list);
      },
      (err) => {
        console.warn('Announcements listener notice:', err.message);
      }
    );

    const unsubBoard = onSnapshot(
      query(collection(db, 'publicProfiles'), where('xp', '>=', 0)),
      (snap) => {
        const list: PublicProfile[] = snap.docs
          .map((d) => d.data() as PublicProfile)
          .sort((a, b) => (b.xp || 0) - (a.xp || 0))
          .slice(0, 15);
        setLeaderboard(list);
      },
      (err) => {
        console.warn('Leaderboard listener notice:', err.message);
      }
    );

    return () => {
      unsubCourses();
      unsubAssign();
      unsubDisc();
      unsubAnnounce();
      unsubBoard();
    };
  }, []);

  // Authenticated user Firestore listeners
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    const uid = firebaseUser.uid;

    const unsubProfile = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          setProfile({ ...data, photoURL: firebaseUser.photoURL || undefined });
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    );

    const unsubEnroll = onSnapshot(
      query(collection(db, 'enrollments'), where('userId', '==', uid)),
      (snap) => {
        setEnrollments(snap.docs.map((d) => d.data() as Enrollment));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'enrollments')
    );

    const unsubQuizzes = onSnapshot(
      query(collection(db, 'quizAttempts'), where('userId', '==', uid)),
      (snap) => {
        setQuizAttempts(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: data.id,
              userId: data.userId,
              quizId: data.quizId,
              courseId: data.courseId,
              scorePercent: data.scorePercent,
              passed: data.passed,
              answersCount: data.answersCount,
              completedAtLabel: data.completedAt?.toDate ? data.completedAt.toDate().toLocaleDateString() : 'Today',
            };
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'quizAttempts')
    );

    const subQuery = query(collection(db, 'submissions'), where('userId', '==', uid));

    const unsubSub = onSnapshot(
      subQuery,
      (snap) => {
        setSubmissions(snap.docs.map((d) => d.data() as AssignmentSubmission));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'submissions')
    );

    const unsubCerts = onSnapshot(
      query(collection(db, 'certificates'), where('userId', '==', uid)),
      (snap) => {
        setCertificates(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              certificateId: data.certificateId,
              userId: data.userId,
              learnerName: data.learnerName,
              courseId: data.courseId,
              courseTitle: data.courseTitle,
              instructorName: data.instructorName,
              issuedAtLabel: data.issuedAt?.toDate ? data.issuedAt.toDate().toLocaleDateString() : 'Issued',
            };
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'certificates')
    );

    const unsubNotifs = onSnapshot(
      query(collection(db, 'notifications'), where('userId', '==', uid)),
      (snap) => {
        setNotifications(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: data.id,
              userId: data.userId,
              title: data.title,
              message: data.message,
              type: data.type,
              read: Boolean(data.read),
              createdAtLabel: data.createdAt?.toDate ? data.createdAt.toDate().toLocaleDateString() : 'New',
            };
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
    );

    const unsubSnippets = onSnapshot(
      query(collection(db, 'codeSnippets'), where('userId', '==', uid)),
      (snap) => {
        setCodeSnippets(snap.docs.map((d) => d.data() as CodeSnippet));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'codeSnippets')
    );

    const unsubAdminUsers = onSnapshot(
      query(collection(db, 'publicProfiles'), where('xp', '>=', 0)),
      (snap) => {
        setAllUsersAdmin(
          snap.docs.map((d) => {
            const p = d.data() as PublicProfile;
            return {
              uid: p.uid,
              displayName: p.displayName,
              email: '',
              role: p.role,
              xp: p.xp,
              level: p.level,
              streakDays: 1,
              totalHours: 0,
              preferredDifficulty: 'beginner',
              accessibilityHighContrast: false,
            };
          })
        );
      },
      (err) => console.warn('Directory listener notice:', err.message)
    );

    return () => {
      unsubProfile();
      unsubEnroll();
      unsubQuizzes();
      unsubSub();
      unsubCerts();
      unsubNotifs();
      unsubSnippets();
      unsubAdminUsers();
    };
  }, [authReady, firebaseUser]);

  const courses = useMemo(() => [...BUILTIN_COURSES, ...customCourses], [customCourses]);
  const assignments = useMemo(() => [...BUILTIN_ASSIGNMENTS, ...customAssignments], [customAssignments]);

  const badges: BadgeItem[] = useMemo(() => {
    const totalCompletedLessons = enrollments.reduce((acc, e) => acc + e.completedLessons.length, 0);
    const excelDone = enrollments.some((e) => e.courseId.startsWith('excel') && e.completedLessons.length >= 2);
    const pythonDone = enrollments.some((e) => e.courseId === 'python-fundamentals' && e.completedLessons.length >= 1);
    const passedQuiz = quizAttempts.some((q) => q.passed);
    const hasSubmission = submissions.length > 0;
    const streak7 = (profile?.streakDays || 0) >= 7;

    return ALL_BADGES.map((b) => {
      let earned = false;
      if (b.id === 'b-first-lesson') earned = totalCompletedLessons >= 1;
      else if (b.id === 'b-excel') earned = excelDone || Boolean(practicedLabs.excel);
      else if (b.id === 'b-word') earned = Boolean(practicedLabs.word);
      else if (b.id === 'b-ppt') earned = Boolean(practicedLabs.powerpoint);
      else if (b.id === 'b-coding') earned = Boolean(practicedLabs.code) || codeSnippets.length > 0;
      else if (b.id === 'b-python') earned = pythonDone;
      else if (b.id === 'b-streak') earned = streak7;
      else if (b.id === 'b-quiz') earned = passedQuiz;
      else if (b.id === 'b-project') earned = hasSubmission;
      else if (b.id === 'b-ai') earned = usedAi;
      return { ...b, earned };
    });
  }, [enrollments, quizAttempts, submissions, profile, practicedLabs, codeSnippets, usedAi]);

  const awardXp = async (deltaXp: number, deltaHours = 0) => {
    if (!firebaseUser || !firebaseUser.emailVerified || !profile) return;
    const newXp = Math.min((profile.xp || 0) + deltaXp, 10000000);
    const newLevel = Math.max(1, Math.floor(newXp / 250) + 1);
    const newHours = Number(((profile.totalHours || 0) + deltaHours).toFixed(1));
    const badgesCount = badges.filter((b) => b.earned).length;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        xp: newXp,
        level: newLevel,
        totalHours: newHours,
        updatedAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'publicProfiles', firebaseUser.uid), {
        xp: newXp,
        level: newLevel,
        badgesCount,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('XP sync skipped:', err);
    }
  };

  const requireVerifiedAccountForWrite = (): boolean => {
    if (!firebaseUser) {
      openAuthModal('signup');
      return false;
    }
    if (!firebaseUser.emailVerified) {
      showToast(
        'info',
        'Verify Your Email First',
        'Check your inbox for the verification link, then click Refresh Status to save progress to your profile.'
      );
      return false;
    }
    return true;
  };

  const signInWithGoogle = async (): Promise<AuthActionResult> => {
    setAuthError('');
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      setAuthModalOpen(false);
      await ensureUserFirestoreProfile(cred.user);
      if (pendingCourseRef.current) {
        const courseId = pendingCourseRef.current;
        pendingCourseRef.current = null;
        setSelectedCourseId(courseId);
        const firstLesson = courses.find((c) => c.id === courseId)?.modules[0]?.lessons[0]?.id || 'lesson-1';
        setSelectedLessonId(firstLesson);
        setActiveView('course-player');
      } else if (activeViewRef.current === 'home') {
        setActiveView('dashboard');
      }
      showToast('success', 'Signed In with Google', 'Welcome to ManaLearn.');
      return { ok: true };
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      setAuthError(msg);
      showToast('error', 'Google Sign-In Failed', msg);
      return { ok: false, error: msg };
    }
  };

  const signUpWithEmail = async (input: SignUpWithEmailInput): Promise<AuthActionResult> => {
    setAuthError('');
    const cleanName = input.displayName.trim();
    const cleanEmail = input.email.trim().toLowerCase();
    const password = input.password;
    const preferredDifficulty = input.preferredDifficulty || 'beginner';

    if (cleanName.length < 2 || cleanName.length > 100) {
      const msg = 'Please enter your full name (2 to 100 characters).';
      setAuthError(msg);
      return { ok: false, error: msg };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 200) {
      const msg = 'Please enter a valid email address.';
      setAuthError(msg);
      return { ok: false, error: msg };
    }
    if (password.length < 8 || password.length > 128 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      const msg = 'Password must be at least 8 characters and include at least one letter and one number.';
      setAuthError(msg);
      return { ok: false, error: msg };
    }

    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      savePendingDifficulty(cred.user.uid, preferredDifficulty);
      await updateProfile(cred.user, { displayName: cleanName });
      await cred.user.reload();
      let emailSent = true;
      try {
        await sendEmailVerification(cred.user);
      } catch {
        emailSent = false;
      }
      await ensureUserFirestoreProfile(cred.user, preferredDifficulty);

      if (cred.user.emailVerified) {
        setAuthModalOpen(false);
        if (activeViewRef.current === 'home') {
          setActiveView('dashboard');
        }
        showToast('success', 'Account Created', `Welcome to ManaLearn, ${cleanName}.`);
        return { ok: true, needsVerification: false };
      }

      showToast(
        'success',
        'Account Created',
        emailSent
          ? `Verification link sent to ${cleanEmail}. Check your inbox to unlock cloud sync.`
          : 'Account created. Click Resend Verification Email to verify your address.'
      );
      return { ok: true, needsVerification: true };
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      setAuthError(msg);
      showToast('error', 'Account Creation Failed', msg);
      return { ok: false, error: msg };
    }
  };

  const signInWithEmail = async (email: string, password: string): Promise<AuthActionResult> => {
    setAuthError('');
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      const msg = 'Please enter a valid email address.';
      setAuthError(msg);
      return { ok: false, error: msg };
    }
    if (!password) {
      const msg = 'Please enter your password.';
      setAuthError(msg);
      return { ok: false, error: msg };
    }

    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      await ensureUserFirestoreProfile(cred.user);
      if (cred.user.emailVerified) {
        setAuthModalOpen(false);
        if (pendingCourseRef.current) {
          const courseId = pendingCourseRef.current;
          pendingCourseRef.current = null;
          setSelectedCourseId(courseId);
          const firstLesson = courses.find((c) => c.id === courseId)?.modules[0]?.lessons[0]?.id || 'lesson-1';
          setSelectedLessonId(firstLesson);
          setActiveView('course-player');
        } else if (activeViewRef.current === 'home') {
          setActiveView('dashboard');
        }
        showToast('success', 'Signed In', 'Welcome back to ManaLearn.');
        return { ok: true, needsVerification: false };
      }
      showToast(
        'info',
        'Verify Your Email',
        'Your account is signed in, but please verify your email to sync progress and certificates.'
      );
      return { ok: true, needsVerification: true };
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      setAuthError(msg);
      showToast('error', 'Sign-In Failed', msg);
      return { ok: false, error: msg };
    }
  };

  const sendPasswordReset = async (email: string): Promise<AuthActionResult> => {
    setAuthError('');
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      const msg = 'Please enter a valid email address to reset your password.';
      setAuthError(msg);
      return { ok: false, error: msg };
    }
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      showToast('success', 'Reset Link Sent', `Check ${cleanEmail} for password reset instructions.`);
      return { ok: true };
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      setAuthError(msg);
      showToast('error', 'Reset Failed', msg);
      return { ok: false, error: msg };
    }
  };

  const resendVerificationEmail = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    try {
      await sendEmailVerification(auth.currentUser);
      showToast('success', 'Verification Email Sent', `Check ${auth.currentUser.email || 'your inbox'} (and spam folder).`);
      return true;
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      showToast('error', 'Could Not Resend', msg);
      return false;
    }
  };

  const refreshVerificationStatus = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    try {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      const updatedUser = auth.currentUser;
      setFirebaseUser(updatedUser);
      if (updatedUser.emailVerified) {
        await ensureUserFirestoreProfile(updatedUser);
        setAuthModalOpen(false);
        if (pendingCourseRef.current) {
          const courseId = pendingCourseRef.current;
          pendingCourseRef.current = null;
          setSelectedCourseId(courseId);
          const firstLesson = courses.find((c) => c.id === courseId)?.modules[0]?.lessons[0]?.id || 'lesson-1';
          setSelectedLessonId(firstLesson);
          setActiveView('course-player');
        } else if (activeViewRef.current === 'home') {
          setActiveView('dashboard');
        }
        showToast('success', 'Email Verified', 'Your ManaLearn account is now fully verified and synced.');
        return true;
      }
      showToast('info', 'Not Verified Yet', 'Open the verification link in your inbox, then click Refresh Status again.');
      return false;
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      showToast('error', 'Refresh Failed', msg);
      return false;
    }
  };

  const signOutUser = async () => {
    try {
      if (firebaseUser) clearPendingDifficulty(firebaseUser.uid);
      pendingCourseRef.current = null;
      await signOut(auth);
      setActiveRoleView('student');
      setActiveView('home');
      showToast('info', 'Signed Out', 'Your ManaLearn session has ended safely.');
    } catch {
      showToast('error', 'Sign-Out Error', 'Unable to sign out right now.');
    }
  };

  const enrollInCourse = async (courseId: string) => {
    if (!firebaseUser) {
      pendingCourseRef.current = courseId;
      openAuthModal('signup');
      showToast(
        'info',
        'Create Account or Sign In',
        'Create a ManaLearn account from scratch or sign in with Google to start this course.'
      );
      return;
    }
    const course = courses.find((c) => c.id === courseId);
    const firstLessonId = course?.modules[0]?.lessons[0]?.id || 'lesson-1';
    if (!firebaseUser.emailVerified) {
      setSelectedCourseId(courseId);
      setSelectedLessonId(firstLessonId);
      setActiveView('course-player');
      showToast(
        'info',
        'Previewing Course',
        'Verify your email to save cloud enrollment, earn XP, and claim certificates.'
      );
      return;
    }
    const existing = enrollments.find((e) => e.courseId === courseId);
    if (existing) {
      setSelectedCourseId(courseId);
      setSelectedLessonId(existing.lastLessonId || firstLessonId);
      setActiveView('course-player');
      return;
    }
    const enrollId = `${firebaseUser.uid}_${courseId}`.slice(0, 256);
    try {
      await setDoc(doc(db, 'enrollments', enrollId), {
        id: enrollId,
        userId: firebaseUser.uid,
        courseId,
        completedLessons: [],
        bookmarkedLessons: [],
        lastLessonId: firstLessonId,
        progressPercent: 0,
        status: 'active',
        enrolledAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSelectedCourseId(courseId);
      setSelectedLessonId(firstLessonId);
      setActiveView('course-player');
      await awardXp(30, 0);
      showToast('success', 'Course Enrolled', `Started ${course?.title || 'your new course'} (+30 XP).`);
    } catch (err) {
      reportFirestoreActionError(err, OperationType.CREATE, `enrollments/${enrollId}`, 'Enrollment Failed', 'Could not enroll in this course.');
    }
  };

  const toggleLessonComplete = async (courseId: string, lessonId: string) => {
    if (!requireVerifiedAccountForWrite() || !firebaseUser) return;
    const course = courses.find((c) => c.id === courseId);
    const totalLessons = course ? course.modules.reduce((acc, m) => acc + m.lessons.length, 0) : 1;
    let enrollment = enrollments.find((e) => e.courseId === courseId);
    const enrollId = `${firebaseUser.uid}_${courseId}`.slice(0, 256);

    if (!enrollment) {
      await enrollInCourse(courseId);
      enrollment = {
        id: enrollId,
        userId: firebaseUser.uid,
        courseId,
        completedLessons: [],
        bookmarkedLessons: [],
        lastLessonId: lessonId,
        progressPercent: 0,
        status: 'active',
      };
    }

    const exists = enrollment.completedLessons.includes(lessonId);
    const nextCompleted = exists
      ? enrollment.completedLessons.filter((id) => id !== lessonId)
      : [...enrollment.completedLessons, lessonId].slice(0, 200);
    const progressPercent = Math.min(100, Math.round((nextCompleted.length / Math.max(1, totalLessons)) * 100));
    const status = progressPercent === 100 ? 'completed' : 'active';

    try {
      await updateDoc(doc(db, 'enrollments', enrollId), {
        completedLessons: nextCompleted,
        lastLessonId: lessonId,
        progressPercent,
        status,
        updatedAt: serverTimestamp(),
      });
      if (!exists) {
        await awardXp(50, 0.4);
        showToast(
          'success',
          status === 'completed' ? 'Course Completed!' : 'Lesson Completed',
          status === 'completed' ? '100% finished (+50 XP). Claim your certificate!' : 'Progress saved (+50 XP).'
        );
      } else {
        showToast('info', 'Lesson Updated', 'Lesson marked as incomplete.');
      }
    } catch (err) {
      reportFirestoreActionError(err, OperationType.UPDATE, `enrollments/${enrollId}`, 'Progress Update Failed', 'Could not save lesson completion.');
    }
  };

  const toggleLessonBookmark = async (courseId: string, lessonId: string) => {
    if (!requireVerifiedAccountForWrite() || !firebaseUser) return;
    const enrollment = enrollments.find((e) => e.courseId === courseId);
    if (!enrollment) return;
    const wasBookmarked = enrollment.bookmarkedLessons.includes(lessonId);
    const next = wasBookmarked
      ? enrollment.bookmarkedLessons.filter((id) => id !== lessonId)
      : [...enrollment.bookmarkedLessons, lessonId].slice(0, 200);
    try {
      await updateDoc(doc(db, 'enrollments', enrollment.id), {
        bookmarkedLessons: next,
        updatedAt: serverTimestamp(),
      });
      showToast('success', wasBookmarked ? 'Bookmark Removed' : 'Lesson Bookmarked');
    } catch (err) {
      reportFirestoreActionError(err, OperationType.UPDATE, `enrollments/${enrollment.id}`, 'Bookmark Failed', 'Could not update lesson bookmark.');
    }
  };

  const setLastVisitedLesson = async (courseId: string, lessonId: string) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const enrollment = enrollments.find((e) => e.courseId === courseId);
    if (!enrollment || enrollment.lastLessonId === lessonId) return;
    try {
      await updateDoc(doc(db, 'enrollments', enrollment.id), {
        lastLessonId: lessonId,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Could not save last lesson pointer:', err);
    }
  };

  const saveLessonNote = async (courseId: string, lessonId: string, content: string) => {
    if (!requireVerifiedAccountForWrite() || !firebaseUser) return;
    const noteId = `${firebaseUser.uid}_${lessonId}`.slice(0, 256);
    try {
      await setDoc(doc(db, 'lessonNotes', noteId), {
        id: noteId,
        userId: firebaseUser.uid,
        courseId: courseId.slice(0, 128),
        lessonId: lessonId.slice(0, 128),
        content: content.slice(0, 5000),
        updatedAt: serverTimestamp(),
      });
      showToast('success', 'Study Note Saved', 'Your personal notes are synced.');
    } catch (err) {
      reportFirestoreActionError(err, OperationType.WRITE, `lessonNotes/${noteId}`, 'Save Failed', 'Could not save your study note.');
    }
  };

  const loadLessonNote = async (lessonId: string): Promise<string> => {
    if (!firebaseUser) return '';
    const noteId = `${firebaseUser.uid}_${lessonId}`.slice(0, 256);
    try {
      const snap = await getDoc(doc(db, 'lessonNotes', noteId));
      return snap.exists() ? String(snap.data().content || '') : '';
    } catch {
      return '';
    }
  };

  const recordQuizAttempt = async (
    quizId: string,
    courseId: string,
    scorePercent: number,
    passed: boolean,
    answersCount: number
  ) => {
    if (!requireVerifiedAccountForWrite() || !firebaseUser) return;
    const attemptId = generateSafeId('qa');
    try {
      await setDoc(doc(db, 'quizAttempts', attemptId), {
        id: attemptId,
        userId: firebaseUser.uid,
        quizId: quizId.slice(0, 128),
        courseId: courseId.slice(0, 128),
        scorePercent: Math.max(0, Math.min(100, Math.round(scorePercent))),
        passed,
        answersCount: Math.max(1, answersCount),
        completedAt: serverTimestamp(),
      });
      await awardXp(passed ? 100 : 35, 0.3);
      showToast(
        passed ? 'success' : 'info',
        passed ? 'Quiz Passed!' : 'Quiz Recorded',
        `Score: ${Math.round(scorePercent)}% (+${passed ? 100 : 35} XP).`
      );
    } catch (err) {
      reportFirestoreActionError(err, OperationType.CREATE, `quizAttempts/${attemptId}`, 'Quiz Save Failed', 'Could not record your quiz score.');
    }
  };

  const submitAssignment = async (
    assignmentId: string,
    courseId: string,
    content: string,
    attachmentUrl: string
  ) => {
    if (!requireVerifiedAccountForWrite() || !firebaseUser || !profile) return;
    const submissionId = generateSafeId('sub');
    try {
      await setDoc(doc(db, 'submissions', submissionId), {
        id: submissionId,
        assignmentId: assignmentId.slice(0, 128),
        courseId: courseId.slice(0, 128),
        userId: firebaseUser.uid,
        userName: profile.displayName.slice(0, 100),
        content: content.slice(0, 8000),
        attachmentUrl: attachmentUrl.slice(0, 500),
        status: 'submitted',
        grade: 0,
        feedback: '',
        submittedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await awardXp(120, 0.8);
      showToast('success', 'Assignment Submitted', 'Sent for instructor review (+120 XP).');
    } catch (err) {
      reportFirestoreActionError(err, OperationType.CREATE, `submissions/${submissionId}`, 'Submission Failed', 'Could not submit your assignment.');
    }
  };

  const gradeSubmission = async (
    submissionId: string,
    status: 'graded' | 'returned',
    grade: number,
    feedback: string
  ) => {
    if (!requireVerifiedAccountForWrite() || !firebaseUser) return;
    try {
      await updateDoc(doc(db, 'submissions', submissionId), {
        status,
        grade: Math.max(0, Math.min(100, Math.round(grade))),
        feedback: feedback.slice(0, 2000),
        updatedAt: serverTimestamp(),
      });
      showToast('success', 'Grading Saved', `Submission marked as ${status}.`);
    } catch (err) {
      reportFirestoreActionError(err, OperationType.UPDATE, `submissions/${submissionId}`, 'Grading Failed', 'Could not save grading feedback.');
    }
  };

  const issueCertificate = async (courseId: string, courseTitle: string, instructorName: string) => {
    if (!requireVerifiedAccountForWrite() || !firebaseUser || !profile) return null;
    const existing = certificates.find((c) => c.courseId === courseId);
    if (existing) return existing;

    const certId = `MANA-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    try {
      await setDoc(doc(db, 'certificates', certId), {
        certificateId: certId,
        userId: firebaseUser.uid,
        learnerName: profile.displayName.slice(0, 100),
        courseId: courseId.slice(0, 128),
        courseTitle: courseTitle.slice(0, 160),
        instructorName: instructorName.slice(0, 100),
        issuedAt: serverTimestamp(),
      });
      await awardXp(250, 0);
      const notifId = generateSafeId('notif');
      await setDoc(doc(db, 'notifications', notifId), {
        id: notifId,
        userId: firebaseUser.uid,
        title: 'Certificate Issued',
        message: `Your verified certificate (${certId}) for ${courseTitle} is ready to view and download.`,
        type: 'certificate',
        read: false,
        createdAt: serverTimestamp(),
      });
      showToast('success', 'Certificate Issued', `Your ${courseTitle} certificate is ready (+250 XP).`);
      return {
        certificateId: certId,
        userId: firebaseUser.uid,
        learnerName: profile.displayName,
        courseId,
        courseTitle,
        instructorName,
        issuedAtLabel: new Date().toLocaleDateString(),
      };
    } catch (err) {
      return reportFirestoreActionError(err, OperationType.CREATE, `certificates/${certId}`, 'Certificate Error', 'Could not issue certificate right now.');
    }
  };

  const verifyCertificateById = async (certificateId: string): Promise<CertificateRecord | null> => {
    const clean = certificateId.trim().replace(/[^a-zA-Z0-9_-]/g, '');
    if (!clean) {
      showToast('error', 'Invalid Certificate ID', 'Please enter a valid Certificate ID.');
      return null;
    }
    try {
      const snap = await getDoc(doc(db, 'certificates', clean));
      if (!snap.exists()) {
        showToast('error', 'Certificate Not Found', 'No verified record matches that Certificate ID.');
        return null;
      }
      const data = snap.data();
      showToast('success', 'Certificate Verified', `Authentic record for ${data.learnerName}.`);
      return {
        certificateId: data.certificateId,
        userId: data.userId,
        learnerName: data.learnerName,
        courseId: data.courseId,
        courseTitle: data.courseTitle,
        instructorName: data.instructorName,
        issuedAtLabel: data.issuedAt?.toDate ? data.issuedAt.toDate().toLocaleDateString() : 'Verified',
      };
    } catch (err) {
      return reportFirestoreActionError(err, OperationType.GET, `certificates/${clean}`, 'Verification Failed', 'Could not verify certificate.');
    }
  };

  const createDiscussionPost = async (courseId: string, title: string, body: string, category: string) => {
    if (!requireVerifiedAccountForWrite() || !firebaseUser || !profile) return;
    const postId = generateSafeId('post');
    try {
      await setDoc(doc(db, 'discussions', postId), {
        id: postId,
        courseId: courseId.slice(0, 128),
        authorId: firebaseUser.uid,
        authorName: profile.displayName.slice(0, 100),
        authorRole: profile.role,
        title: title.slice(0, 160),
        body: body.slice(0, 4000),
        category: category.slice(0, 60),
        repliesCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await awardXp(20, 0);
      showToast('success', 'Discussion Published', 'Your thread is now live (+20 XP).');
    } catch (err) {
      reportFirestoreActionError(err, OperationType.CREATE, `discussions/${postId}`, 'Post Failed', 'Could not publish your discussion thread.');
    }
  };

  const addDiscussionReply = async (postId: string, body: string) => {
    if (!requireVerifiedAccountForWrite() || !firebaseUser || !profile) return;
    const replyId = generateSafeId('rep');
    const post = discussions.find((d) => d.id === postId);
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'discussions', postId, 'replies', replyId), {
        id: replyId,
        postId,
        authorId: firebaseUser.uid,
        authorName: profile.displayName.slice(0, 100),
        authorRole: profile.role,
        body: body.slice(0, 2000),
        createdAt: serverTimestamp(),
      });
      batch.update(doc(db, 'discussions', postId), {
        repliesCount: (post?.repliesCount || 0) + 1,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      await awardXp(15, 0);
      showToast('success', 'Reply Posted', 'Your reply was added (+15 XP).');
    } catch (err) {
      reportFirestoreActionError(err, OperationType.CREATE, `discussions/${postId}/replies/${replyId}`, 'Reply Failed', 'Could not post your reply.');
    }
  };

  const loadDiscussionReplies = async (postId: string): Promise<DiscussionReply[]> => {
    try {
      const q = query(collection(db, 'discussions', postId, 'replies'), where('postId', '==', postId));
      const { getDocs } = await import('firebase/firestore');
      const snap = await getDocs(q);
      return snap.docs.map((d) => {
        const data = d.data();
        return {
          id: data.id,
          postId: data.postId,
          authorId: data.authorId,
          authorName: data.authorName,
          authorRole: data.authorRole,
          body: data.body,
          createdAtLabel: data.createdAt?.toDate ? data.createdAt.toDate().toLocaleDateString() : 'Today',
        };
      });
    } catch (err) {
      return reportFirestoreActionError(err, OperationType.LIST, `discussions/${postId}/replies`, 'Load Failed', 'Could not load discussion replies.');
    }
  };

  const deleteDiscussionPost = async (postId: string) => {
    if (!requireVerifiedAccountForWrite() || !firebaseUser) return;
    try {
      await deleteDoc(doc(db, 'discussions', postId));
      showToast('info', 'Thread Deleted', 'The discussion post was removed.');
    } catch (err) {
      reportFirestoreActionError(err, OperationType.DELETE, `discussions/${postId}`, 'Delete Failed', 'Could not delete this discussion post.');
    }
  };

  const markNotificationRead = async (notificationId: string) => {
    if (!requireVerifiedAccountForWrite() || !firebaseUser) return;
    try {
      await updateDoc(doc(db, 'notifications', notificationId), { read: true });
      showToast('success', 'Notification Marked Read');
    } catch (err) {
      reportFirestoreActionError(err, OperationType.UPDATE, `notifications/${notificationId}`, 'Update Failed', 'Could not mark notification as read.');
    }
  };

  const saveCodeSnippet = async (title: string, language: CodeSnippet['language'], code: string) => {
    if (!requireVerifiedAccountForWrite() || !firebaseUser) return;
    const snippetId = generateSafeId('snip');
    try {
      await setDoc(doc(db, 'codeSnippets', snippetId), {
        id: snippetId,
        userId: firebaseUser.uid,
        title: title.slice(0, 120),
        language: language.slice(0, 32),
        code: code.slice(0, 15000),
        updatedAt: serverTimestamp(),
      });
      setPracticedLabs((prev) => ({ ...prev, code: true }));
      await awardXp(25, 0.2);
      showToast('success', 'Code Snippet Saved', `"${title}" saved to your CodeLab library (+25 XP).`);
    } catch (err) {
      reportFirestoreActionError(err, OperationType.CREATE, `codeSnippets/${snippetId}`, 'Save Failed', 'Could not save code snippet.');
    }
  };

  const createCustomCourse = async (input: {
    title: string;
    category: CourseCategory;
    level: DifficultyLevel;
    description: string;
    durationHours: number;
  }) => {
    if (!requireVerifiedAccountForWrite() || !firebaseUser || !profile) return;
    const courseId = generateSafeId('course');
    try {
      await setDoc(doc(db, 'courses', courseId), {
        id: courseId,
        title: input.title.slice(0, 160),
        category: input.category.slice(0, 80),
        level: input.level,
        description: input.description.slice(0, 2000),
        durationHours: Math.max(1, Math.min(1000, Number(input.durationHours) || 6)),
        instructorId: firebaseUser.uid,
        instructorName: profile.displayName.slice(0, 100),
        published: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('success', 'Course Published', `"${input.title}" is now live in the course library.`);
    } catch (err) {
      reportFirestoreActionError(err, OperationType.CREATE, `courses/${courseId}`, 'Course Creation Failed', 'Only instructors or admins can publish courses.');
    }
  };

  const createAssignment = async (input: {
    courseId: string;
    title: string;
    type: string;
    instructions: string;
    dueDate: string;
  }) => {
    if (!requireVerifiedAccountForWrite() || !firebaseUser) return;
    const assignmentId = generateSafeId('assign');
    try {
      await setDoc(doc(db, 'assignments', assignmentId), {
        id: assignmentId,
        courseId: input.courseId.slice(0, 128),
        title: input.title.slice(0, 160),
        type: input.type.slice(0, 60),
        instructions: input.instructions.slice(0, 3000),
        dueDate: input.dueDate.slice(0, 40),
        instructorId: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });
      showToast('success', 'Assignment Created', `"${input.title}" added for learners.`);
    } catch (err) {
      reportFirestoreActionError(err, OperationType.CREATE, `assignments/${assignmentId}`, 'Assignment Failed', 'Could not create assignment.');
    }
  };

  const createAnnouncement = async (title: string, body: string) => {
    if (!requireVerifiedAccountForWrite() || !firebaseUser || !profile) return;
    const announcementId = generateSafeId('ann');
    try {
      await setDoc(doc(db, 'announcements', announcementId), {
        id: announcementId,
        title: title.slice(0, 160),
        body: body.slice(0, 2000),
        authorId: firebaseUser.uid,
        authorName: profile.displayName.slice(0, 100),
        createdAt: serverTimestamp(),
      });
      showToast('success', 'Announcement Published', 'Your announcement is visible in Community.');
    } catch (err) {
      reportFirestoreActionError(err, OperationType.CREATE, `announcements/${announcementId}`, 'Announcement Failed', 'Could not publish announcement.');
    }
  };

  const updateUserProfileSettings = async (
    updates: Partial<Pick<UserProfile, 'displayName' | 'preferredDifficulty' | 'accessibilityHighContrast'>>
  ) => {
    if (!requireVerifiedAccountForWrite() || !firebaseUser || !profile) return;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        ...updates,
        updatedAt: serverTimestamp(),
      });
      if (updates.displayName) {
        await updateDoc(doc(db, 'publicProfiles', firebaseUser.uid), {
          displayName: updates.displayName.slice(0, 100),
          updatedAt: serverTimestamp(),
        });
      }
      if (typeof updates.accessibilityHighContrast === 'boolean') {
        setHighContrast(updates.accessibilityHighContrast);
      }
      showToast('success', 'Profile Saved', 'Your profile and learning preferences have been updated.');
    } catch (err) {
      reportFirestoreActionError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`, 'Save Failed', 'Could not save profile settings.');
    }
  };

  const assignUserRole = async (targetUid: string, newRole: UserRole) => {
    if (!requireVerifiedAccountForWrite() || !firebaseUser) return;
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'users', targetUid), {
        role: newRole,
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'publicProfiles', targetUid), {
        role: newRole,
        updatedAt: serverTimestamp(),
      });
      if (newRole === 'admin') {
        batch.set(doc(db, 'admins', targetUid), {
          uid: targetUid,
          label: 'Platform Administrator',
          createdAt: serverTimestamp(),
        });
      } else if (newRole === 'instructor') {
        batch.set(doc(db, 'instructors', targetUid), {
          uid: targetUid,
          label: 'Course Instructor',
          createdAt: serverTimestamp(),
        });
      }
      await batch.commit();
      showToast('success', 'Role Updated', `Account role updated to ${newRole}.`);
    } catch (err) {
      reportFirestoreActionError(err, OperationType.UPDATE, `users/${targetUid}`, 'Role Update Failed', 'Administrator permissions are required to change roles.');
    }
  };

  const value: LmsContextValue = {
    firebaseUser,
    authReady,
    profile,
    activeRoleView,
    setActiveRoleView,
    activeView,
    setActiveView,
    legalSection,
    setLegalSection,
    openLegal,
    cookieConsent,
    cookiePrefsOpen,
    setCookiePrefsOpen,
    updateCookieConsent,
    selectedCourseId,
    setSelectedCourseId,
    selectedLessonId,
    setSelectedLessonId,
    darkMode,
    toggleDarkMode: () => {
      setDarkMode((d) => {
        const next = !d;
        showToast('info', next ? 'Dark Mode Enabled' : 'Light Mode Enabled');
        return next;
      });
    },
    highContrast,
    toggleHighContrast: () => {
      setHighContrast((c) => {
        const next = !c;
        showToast('info', next ? 'High-Contrast Mode Enabled' : 'High-Contrast Mode Disabled');
        return next;
      });
    },
    globalSearch,
    setGlobalSearch,
    authModalOpen,
    authModalTab,
    openAuthModal,
    closeAuthModal,
    signInWithGoogle,
    signUpWithEmail,
    signInWithEmail,
    sendPasswordReset,
    resendVerificationEmail,
    refreshVerificationStatus,
    signOutUser,
    authError,
    setAuthError,
    courses,
    enrollments,
    quizAttempts,
    assignments,
    submissions,
    certificates,
    discussions,
    notifications,
    codeSnippets,
    announcements,
    leaderboard,
    allUsersAdmin,
    badges,
    enrollInCourse,
    toggleLessonComplete,
    toggleLessonBookmark,
    setLastVisitedLesson,
    saveLessonNote,
    loadLessonNote,
    recordQuizAttempt,
    submitAssignment,
    gradeSubmission,
    issueCertificate,
    verifyCertificateById,
    createDiscussionPost,
    addDiscussionReply,
    loadDiscussionReplies,
    deleteDiscussionPost,
    markNotificationRead,
    saveCodeSnippet,
    createCustomCourse,
    createAssignment,
    createAnnouncement,
    updateUserProfileSettings,
    assignUserRole,
    markAiInteraction: () => setUsedAi(true),
    markLabPractice: (labType) => setPracticedLabs((prev) => ({ ...prev, [labType]: true })),
    toasts,
    showToast,
    dismissToast,
  };

  return <LmsContext.Provider value={value}>{children}</LmsContext.Provider>;
};

export function useLms() {
  const ctx = useContext(LmsContext);
  if (!ctx) throw new Error('useLms must be used inside LmsProvider');
  return ctx;
}

export { BUILTIN_QUIZZES };
