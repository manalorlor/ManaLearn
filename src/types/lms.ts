export type UserRole = 'student' | 'instructor' | 'admin';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export type CourseCategory =
  | 'Microsoft Excel'
  | 'Microsoft Word'
  | 'Microsoft PowerPoint'
  | 'Programming and Coding'
  | 'Computer and Digital Skills'
  | 'AI and Emerging Technology';

export type NavView =
  | 'home'
  | 'dashboard'
  | 'explore'
  | 'my-learning'
  | 'course-player'
  | 'office-labs'
  | 'codelab'
  | 'ai-assistant'
  | 'voice-learning'
  | 'assessments'
  | 'assignments'
  | 'achievements'
  | 'certificates'
  | 'community'
  | 'notifications'
  | 'profile'
  | 'settings'
  | 'instructor-dashboard'
  | 'instructor-builder'
  | 'instructor-grading'
  | 'admin-dashboard'
  | 'admin-users'
  | 'legal';

export type LegalSection = 'privacy' | 'cookies' | 'terms' | 'ai-use' | 'accessibility';

export interface CookieConsentPreferences {
  necessary: true;
  functional: boolean;
  analytics: boolean;
  updatedAt: string;
  version: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  xp: number;
  level: number;
  streakDays: number;
  totalHours: number;
  preferredDifficulty: DifficultyLevel;
  accessibilityHighContrast: boolean;
  photoURL?: string;
}

export interface PublicProfile {
  uid: string;
  displayName: string;
  role: UserRole;
  xp: number;
  level: number;
  badgesCount: number;
}

export interface DownloadableResource {
  id: string;
  title: string;
  fileType: 'PDF' | 'DOCX' | 'XLSX' | 'PPTX' | 'CSV' | 'PY' | 'HTML';
  fileName: string;
  content: string;
}

export interface LessonPractice {
  prompt: string;
  expectedHint: string;
  checkType: 'formula' | 'code' | 'text';
  expectedSubstring?: string;
}

export interface Lesson {
  id: string;
  title: string;
  durationMinutes: number;
  type: 'text' | 'video' | 'interactive' | 'project';
  videoUrl?: string;
  videoTitle?: string;
  videoDescription?: string;
  videoDurationMinutes?: number;
  videoStatus?: 'coming-soon' | 'available';
  content: string;
  codeExample?: {
    language: string;
    code: string;
  };
  resources?: DownloadableResource[];
  practice?: LessonPractice;
}

export interface CourseModule {
  id: string;
  title: string;
  levelStage?: 'Beginner' | 'Intermediate' | 'Advanced';
  moduleSummary?: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  title: string;
  category: CourseCategory;
  level: DifficultyLevel;
  description: string;
  durationHours: number;
  instructorId: string;
  instructorName: string;
  thumbnail: string;
  objectives: string[];
  topics: string[];
  modules: CourseModule[];
  published: boolean;
  isCustom?: boolean;
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  completedLessons: string[];
  bookmarkedLessons: string[];
  lastLessonId: string;
  progressPercent: number;
  status: 'active' | 'completed';
}

export interface QuizQuestion {
  id: string;
  type: 'multiple-choice' | 'true-false' | 'fill-blank' | 'short-answer' | 'matching';
  prompt: string;
  options?: string[];
  matchingPairs?: { left: string; right: string }[];
  correctAnswer: string;
  explanation: string;
}

export interface Quiz {
  id: string;
  courseId: string;
  courseTitle: string;
  title: string;
  level: DifficultyLevel;
  durationMinutes: number;
  passMarkPercent: number;
  questions: QuizQuestion[];
}

export interface QuizAttempt {
  id: string;
  userId: string;
  quizId: string;
  courseId: string;
  scorePercent: number;
  passed: boolean;
  answersCount: number;
  completedAtLabel?: string;
}

export interface Assignment {
  id: string;
  courseId: string;
  courseTitle?: string;
  title: string;
  type: string;
  instructions: string;
  dueDate: string;
  instructorId: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  courseId: string;
  userId: string;
  userName: string;
  content: string;
  attachmentUrl: string;
  status: 'submitted' | 'graded' | 'returned';
  grade: number;
  feedback: string;
}

export interface CertificateRecord {
  certificateId: string;
  userId: string;
  learnerName: string;
  courseId: string;
  courseTitle: string;
  instructorName: string;
  issuedAtLabel?: string;
}

export interface DiscussionPost {
  id: string;
  courseId: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  title: string;
  body: string;
  category: string;
  repliesCount: number;
  createdAtLabel?: string;
}

export interface DiscussionReply {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  body: string;
  createdAtLabel?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAtLabel?: string;
}

export interface CodeSnippet {
  id: string;
  userId: string;
  title: string;
  language: 'python' | 'html' | 'css' | 'javascript' | 'sql' | 'scratch';
  code: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  body: string;
  authorId: string;
  authorName: string;
  createdAtLabel?: string;
}

export interface BadgeItem {
  id: string;
  title: string;
  description: string;
  requirement: string;
  xpReward: number;
  earned: boolean;
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

