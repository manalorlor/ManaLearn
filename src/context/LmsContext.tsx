import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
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
  UserProfile,
  UserRole,
} from '../types/lms';
import { generateSafeId } from '../utils/download';
import { loadCookieConsent, loadUiPrefs, saveCookieConsent, saveUiPrefs } from '../utils/cookieConsent';

const BOOTSTRAP_ADMIN_EMAIL = 'manassehlorlor@gmail.com';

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
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  authError: string;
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

  // Local session activity flags for badge evaluation
  const [usedAi, setUsedAi] = useState(false);
  const [practicedLabs, setPracticedLabs] = useState<Record<string, boolean>>({});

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
  };

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const userRef = doc(db, 'users', user.uid);
          const snap = await getDoc(userRef);
          const isBootAdmin = user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL && user.emailVerified;

          if (!snap.exists()) {
            const initialRole: UserRole = isBootAdmin ? 'admin' : 'student';
            const displayName = (user.displayName || user.email?.split('@')[0] || 'ManaLearn Learner').slice(0, 100);
            const email = (user.email || 'learner@manatech.edu').slice(0, 200);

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
              preferredDifficulty: 'beginner',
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
          } else {
            const data = snap.data() as UserProfile;
            setHighContrast(Boolean(data.accessibilityHighContrast));
          }
          if (activeView === 'home') {
            setActiveView('dashboard');
          }
        } catch (err) {
          console.error('Error initializing user profile:', err);
        }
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
  }, []);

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
    const isAdminEmail = firebaseUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL && firebaseUser.emailVerified;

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

    const subQuery = isAdminEmail
      ? query(collection(db, 'submissions'))
      : query(collection(db, 'submissions'), where('userId', '==', uid));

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

    let unsubAdminUsers = () => {};
    if (isAdminEmail) {
      unsubAdminUsers = onSnapshot(
        query(collection(db, 'users')),
        (snap) => {
          setAllUsersAdmin(snap.docs.map((d) => d.data() as UserProfile));
        },
        (err) => console.warn('Admin users listener notice:', err.message)
      );
    }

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
    if (!firebaseUser || !profile) return;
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

  const signInWithGoogle = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete sign-in.';
      setAuthError(msg);
    }
  };

  const signOutUser = async () => {
    await signOut(auth);
    setActiveRoleView('student');
    setActiveView('home');
  };

  const enrollInCourse = async (courseId: string) => {
    if (!firebaseUser) {
      await signInWithGoogle();
      return;
    }
    const existing = enrollments.find((e) => e.courseId === courseId);
    if (existing) {
      setSelectedCourseId(courseId);
      setSelectedLessonId(existing.lastLessonId || courses.find((c) => c.id === courseId)?.modules[0]?.lessons[0]?.id || '');
      setActiveView('course-player');
      return;
    }
    const course = courses.find((c) => c.id === courseId);
    const firstLessonId = course?.modules[0]?.lessons[0]?.id || 'lesson-1';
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
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `enrollments/${enrollId}`);
    }
  };

  const toggleLessonComplete = async (courseId: string, lessonId: string) => {
    if (!firebaseUser) return;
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
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enrollments/${enrollId}`);
    }
  };

  const toggleLessonBookmark = async (courseId: string, lessonId: string) => {
    if (!firebaseUser) return;
    const enrollment = enrollments.find((e) => e.courseId === courseId);
    if (!enrollment) return;
    const next = enrollment.bookmarkedLessons.includes(lessonId)
      ? enrollment.bookmarkedLessons.filter((id) => id !== lessonId)
      : [...enrollment.bookmarkedLessons, lessonId].slice(0, 200);
    try {
      await updateDoc(doc(db, 'enrollments', enrollment.id), {
        bookmarkedLessons: next,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enrollments/${enrollment.id}`);
    }
  };

  const setLastVisitedLesson = async (courseId: string, lessonId: string) => {
    if (!firebaseUser) return;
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
    if (!firebaseUser) return;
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
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `lessonNotes/${noteId}`);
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
    if (!firebaseUser) return;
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
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `quizAttempts/${attemptId}`);
    }
  };

  const submitAssignment = async (
    assignmentId: string,
    courseId: string,
    content: string,
    attachmentUrl: string
  ) => {
    if (!firebaseUser || !profile) return;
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
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `submissions/${submissionId}`);
    }
  };

  const gradeSubmission = async (
    submissionId: string,
    status: 'graded' | 'returned',
    grade: number,
    feedback: string
  ) => {
    if (!firebaseUser) return;
    try {
      await updateDoc(doc(db, 'submissions', submissionId), {
        status,
        grade: Math.max(0, Math.min(100, Math.round(grade))),
        feedback: feedback.slice(0, 2000),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `submissions/${submissionId}`);
    }
  };

  const issueCertificate = async (courseId: string, courseTitle: string, instructorName: string) => {
    if (!firebaseUser || !profile) return null;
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
      handleFirestoreError(err, OperationType.CREATE, `certificates/${certId}`);
    }
  };

  const verifyCertificateById = async (certificateId: string): Promise<CertificateRecord | null> => {
    const clean = certificateId.trim().replace(/[^a-zA-Z0-9_-]/g, '');
    if (!clean) return null;
    try {
      const snap = await getDoc(doc(db, 'certificates', clean));
      if (!snap.exists()) return null;
      const data = snap.data();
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
      handleFirestoreError(err, OperationType.GET, `certificates/${clean}`);
    }
  };

  const createDiscussionPost = async (courseId: string, title: string, body: string, category: string) => {
    if (!firebaseUser || !profile) return;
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
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `discussions/${postId}`);
    }
  };

  const addDiscussionReply = async (postId: string, body: string) => {
    if (!firebaseUser || !profile) return;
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
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `discussions/${postId}/replies/${replyId}`);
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
      handleFirestoreError(err, OperationType.LIST, `discussions/${postId}/replies`);
    }
  };

  const deleteDiscussionPost = async (postId: string) => {
    try {
      await deleteDoc(doc(db, 'discussions', postId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `discussions/${postId}`);
    }
  };

  const markNotificationRead = async (notificationId: string) => {
    try {
      await updateDoc(doc(db, 'notifications', notificationId), { read: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `notifications/${notificationId}`);
    }
  };

  const saveCodeSnippet = async (title: string, language: CodeSnippet['language'], code: string) => {
    if (!firebaseUser) return;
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
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `codeSnippets/${snippetId}`);
    }
  };

  const createCustomCourse = async (input: {
    title: string;
    category: CourseCategory;
    level: DifficultyLevel;
    description: string;
    durationHours: number;
  }) => {
    if (!firebaseUser || !profile) return;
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
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `courses/${courseId}`);
    }
  };

  const createAssignment = async (input: {
    courseId: string;
    title: string;
    type: string;
    instructions: string;
    dueDate: string;
  }) => {
    if (!firebaseUser) return;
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
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `assignments/${assignmentId}`);
    }
  };

  const createAnnouncement = async (title: string, body: string) => {
    if (!firebaseUser || !profile) return;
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
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `announcements/${announcementId}`);
    }
  };

  const updateUserProfileSettings = async (
    updates: Partial<Pick<UserProfile, 'displayName' | 'preferredDifficulty' | 'accessibilityHighContrast'>>
  ) => {
    if (!firebaseUser || !profile) return;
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
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
    }
  };

  const assignUserRole = async (targetUid: string, newRole: UserRole) => {
    if (!firebaseUser) return;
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
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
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
    toggleDarkMode: () => setDarkMode((d) => !d),
    highContrast,
    toggleHighContrast: () => setHighContrast((c) => !c),
    globalSearch,
    setGlobalSearch,
    signInWithGoogle,
    signOutUser,
    authError,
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
  };

  return <LmsContext.Provider value={value}>{children}</LmsContext.Provider>;
};

export function useLms() {
  const ctx = useContext(LmsContext);
  if (!ctx) throw new Error('useLms must be used inside LmsProvider');
  return ctx;
}

export { BUILTIN_QUIZZES };
