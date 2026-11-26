import { Assignment, BadgeItem, Course, CourseCategory, Quiz } from '../types/lms';
import { OFFICE_COURSES } from './coursesOffice';
import { TECH_COURSES } from './coursesTech';

export const ASSETS = {
  heroImage: '/src/assets/images/hero_manatech_learning_1795695080980.jpg',
  excelThumb: '/src/assets/images/course_excel_analytics_1795695081835.jpg',
  codingThumb: '/src/assets/images/course_python_coding_1795695084756.jpg',
  aiThumb: '/src/assets/images/course_ai_emerging_1795695086714.jpg',
  instructorAvatar: '/src/assets/images/avatar_instructor_lead_1795695086646.jpg',
};

export const CATEGORY_SUMMARIES: {
  category: CourseCategory;
  shortDesc: string;
  topics: string[];
  levelRange: string;
}[] = [
  {
    category: 'Microsoft Excel',
    shortDesc: 'Master spreadsheets from cell basics and SUM formulas to XLOOKUP, PivotTables, Dashboards, and VBA Macros.',
    topics: ['Excel Fundamentals', 'IF / SUMIF / COUNTIF', 'XLOOKUP & VLOOKUP', 'Conditional Formatting', 'PivotTables', 'Dashboards & VBA'],
    levelRange: 'Beginner to Advanced',
  },
  {
    category: 'Microsoft Word',
    shortDesc: 'Create polished reports, CVs, letters, and automated mail merges with structured styles and tables.',
    topics: ['Document Formatting', 'Styles & Table of Contents', 'Headers & Page Numbers', 'Tables & Smart Graphics', 'Mail Merge', 'CVs & Reports'],
    levelRange: 'Beginner to Advanced',
  },
  {
    category: 'Microsoft PowerPoint',
    shortDesc: 'Design clear, persuasive decks using Slide Masters, SmartArt, spotlight charts, Morph transitions, and Presenter View.',
    topics: ['Slide Creation', 'Slide Masters & Layouts', 'SmartArt & Charts', 'Morph & Animations', 'Presenter View', 'Executive Pitch Decks'],
    levelRange: 'Beginner to Advanced',
  },
  {
    category: 'Programming and Coding',
    shortDesc: 'Build real software with Python, HTML, CSS, JavaScript, SQL, Scratch logic, Git, React, and Django.',
    topics: ['Python', 'HTML / CSS / JavaScript', 'Scratch Logic', 'Algorithms & Problem Solving', 'SQL Databases', 'Git, React & Django'],
    levelRange: 'Beginner to Advanced',
  },
  {
    category: 'Computer and Digital Skills',
    shortDesc: 'Develop essential fluency across Windows, file systems, keyboard efficiency, networking, and cybersecurity.',
    topics: ['Computer Fundamentals', 'Windows & File Management', 'Internet & Email', 'Cybersecurity Fundamentals', 'Troubleshooting', 'Hardware & Networking'],
    levelRange: 'Beginner to Advanced',
  },
  {
    category: 'AI and Emerging Technology',
    shortDesc: 'Understand Generative AI, Prompt Engineering, AI-assisted coding, Data Science, Machine Learning, Robotics, and IoT.',
    topics: ['AI Literacy', 'Generative AI', 'Prompt Engineering', 'AI-Assisted Programming', 'Data Science & ML', 'Robotics & IoT'],
    levelRange: 'Beginner to Advanced',
  },
];

export const BUILTIN_COURSES: Course[] = [...OFFICE_COURSES, ...TECH_COURSES];

export const BUILTIN_QUIZZES: Quiz[] = [
  {
    id: 'quiz-excel-basics',
    courseId: 'excel-beginners',
    courseTitle: 'Microsoft Excel for Beginners',
    title: 'Excel Foundations & Formulas Assessment',
    level: 'beginner',
    durationMinutes: 10,
    passMarkPercent: 70,
    questions: [
      {
        id: 'q1',
        type: 'multiple-choice',
        prompt: 'Every formula in Microsoft Excel must begin with which character?',
        options: ['$', '=', '#', '@'],
        correctAnswer: '=',
        explanation: 'Excel formulas always start with an equals sign (=) so Excel evaluates the expression instead of treating it as plain text.',
      },
      {
        id: 'q2',
        type: 'true-false',
        prompt: 'True or False: The formula =AVERAGE(B2:B6) ignores empty cells within the range B2 to B6.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'AVERAGE divides the sum of numeric values by the count of cells containing numbers, ignoring blank cells.',
      },
      {
        id: 'q3',
        type: 'fill-blank',
        prompt: 'Fill in the function name to find the highest score in range C2:C20: =___(C2:C20)',
        correctAnswer: 'MAX',
        explanation: 'MAX returns the largest numeric value in a given cell range.',
      },
      {
        id: 'q4',
        type: 'matching',
        prompt: 'Match each Excel function to its primary purpose (Select the correct pairing summary):',
        options: [
          'SUM adds values · MIN finds lowest · COUNTIF counts by rule',
          'SUM finds lowest · MIN adds values · COUNTIF deletes rows',
          'SUM formats fonts · MIN creates charts · COUNTIF sorts A-Z',
        ],
        correctAnswer: 'SUM adds values · MIN finds lowest · COUNTIF counts by rule',
        explanation: 'SUM totals numbers, MIN finds the smallest number, and COUNTIF counts cells matching a criterion.',
      },
      {
        id: 'q5',
        type: 'short-answer',
        prompt: 'What keyboard shortcut converts a normal cell range into a structured Excel Table on Windows?',
        correctAnswer: 'Ctrl + T',
        explanation: 'Pressing Ctrl + T (or Insert > Table) converts a data range into a structured Excel Table with automatic filtering.',
      },
    ],
  },
  {
    id: 'quiz-python-basics',
    courseId: 'python-fundamentals',
    courseTitle: 'Python Programming Fundamentals',
    title: 'Python Logic & Functions Check',
    level: 'beginner',
    durationMinutes: 12,
    passMarkPercent: 70,
    questions: [
      {
        id: 'pq1',
        type: 'multiple-choice',
        prompt: 'Which keyword is used to define a reusable function in Python?',
        options: ['function', 'def', 'func', 'define'],
        correctAnswer: 'def',
        explanation: 'Python uses the def keyword followed by the function name and parentheses.',
      },
      {
        id: 'pq2',
        type: 'true-false',
        prompt: 'True or False: Python uses indentation (whitespace) rather than curly braces {} to define code blocks.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'Consistent indentation (typically 4 spaces) defines blocks inside functions, loops, and conditionals in Python.',
      },
      {
        id: 'pq3',
        type: 'fill-blank',
        prompt: 'What Python built-in function returns the number of items in a list named scores? ___(scores)',
        correctAnswer: 'len',
        explanation: 'len(scores) returns the integer count of elements in a list, string, or dictionary.',
      },
    ],
  },
  {
    id: 'quiz-ai-literacy',
    courseId: 'ai-prompt-engineering',
    courseTitle: 'Generative AI, Prompt Engineering & Productivity',
    title: 'AI Literacy & Prompt Design Quiz',
    level: 'intermediate',
    durationMinutes: 10,
    passMarkPercent: 70,
    questions: [
      {
        id: 'aq1',
        type: 'multiple-choice',
        prompt: 'Which element of a strong prompt specifies whether you want a table, bullet list, or JSON output?',
        options: ['Role', 'Output Format', 'Hardware Spec', 'File Extension'],
        correctAnswer: 'Output Format',
        explanation: 'Specifying the Output Format tells the AI model exactly how to structure its answer.',
      },
      {
        id: 'aq2',
        type: 'true-false',
        prompt: 'True or False: You should verify code or factual claims generated by AI before deploying them to production.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'Human review and testing remain essential because generative models can occasionally produce plausible-sounding inaccuracies.',
      },
    ],
  },
];

export const BUILTIN_ASSIGNMENTS: Assignment[] = [
  {
    id: 'assign-excel-sheet',
    courseId: 'excel-beginners',
    courseTitle: 'Microsoft Excel for Beginners',
    title: 'Student Performance Sheet & Chart Project',
    type: 'Spreadsheet Submission',
    instructions:
      'Create a 6-student performance table with Math, Science, and Digital Skills scores. Include SUM totals, AVERAGE scores, an IF grade rule, and describe the chart insight you built.',
    dueDate: '2026-12-10',
    instructorId: 'inst-amara',
  },
  {
    id: 'assign-word-report',
    courseId: 'word-mastery',
    courseTitle: 'Microsoft Word: Formatting, Mail Merge & Professional Reports',
    title: 'Formatted Executive Report with Table of Contents',
    type: 'Document Submission',
    instructions:
      'Draft a structured 2-page technology training proposal using Heading 1 & Heading 2 styles, a formatted budget table, header/footer page numbers, and submit your summary or link.',
    dueDate: '2026-12-14',
    instructorId: 'inst-amara',
  },
  {
    id: 'assign-python-gradebook',
    courseId: 'python-fundamentals',
    courseTitle: 'Python Programming Fundamentals',
    title: 'Python Grade Calculator Script',
    type: 'Coding Submission',
    instructions:
      'Write a Python function calculate_grade(scores) that computes the average of a list of exam scores and returns "Distinction" (>=80), "Pass" (>=60), or "Needs Review" (<60).',
    dueDate: '2026-12-18',
    instructorId: 'inst-kwame',
  },
];

export interface CodingChallenge {
  id: string;
  title: string;
  language: 'python' | 'javascript' | 'html' | 'sql' | 'scratch';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  instructions: string;
  starterCode: string;
  expectedTestDescription: string;
  validatorKeyword: string;
}

export const CODELAB_CHALLENGES: CodingChallenge[] = [
  {
    id: 'ch-js-sum',
    title: '1. Calculate Total & Average Scores (JavaScript)',
    language: 'javascript',
    difficulty: 'beginner',
    instructions:
      'Given an array of student scores [78, 85, 92, 68, 88], calculate the total sum and average, and print both cleanly using console.log().',
    starterCode: `const scores = [78, 85, 92, 68, 88];\n\nlet total = 0;\nfor (const s of scores) {\n  total += s;\n}\nconst average = total / scores.length;\n\nconsole.log("Total:", total);\nconsole.log("Average:", average.toFixed(1));`,
    expectedTestDescription: 'Logs Total: 411 and Average: 82.2',
    validatorKeyword: '411',
  },
  {
    id: 'ch-py-grades',
    title: '2. Python Grade Classifier Function',
    language: 'python',
    difficulty: 'beginner',
    instructions:
      'Complete classify_score(score) so scores >= 80 return "Distinction", >= 60 return "Pass", and otherwise return "Keep Practicing".',
    starterCode: `def classify_score(score):\n    if score >= 80:\n        return "Distinction"\n    elif score >= 60:\n        return "Pass"\n    else:\n        return "Keep Practicing"\n\nfor val in [91, 72, 48]:\n    print(val, "->", classify_score(val))`,
    expectedTestDescription: 'Defines classify_score with if/elif/else thresholds 80 and 60',
    validatorKeyword: 'def classify_score',
  },
  {
    id: 'ch-html-card',
    title: '3. Responsive Course Card (HTML + CSS)',
    language: 'html',
    difficulty: 'beginner',
    instructions:
      'Build a clean ManaLearn course announcement card with a crisp blue button, legible typography, and subtle border.',
    starterCode: `<style>\n  body { font-family: system-ui, sans-serif; background: #f8fafc; padding: 24px; color: #0f172a; }\n  .card { max-width: 420px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; }\n  .kicker { font-size: 12px; color: #2563eb; font-weight: 600; margin-bottom: 6px; }\n  h2 { margin: 0 0 8px; font-size: 20px; }\n  p { margin: 0 0 16px; color: #475569; line-height: 1.5; font-size: 14px; }\n  button { background: #1d4ed8; color: white; border: none; padding: 10px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; }\n</style>\n<div class="card">\n  <div class="kicker">Microsoft Excel · Beginner</div>\n  <h2>Spreadsheet Formulas Bootcamp</h2>\n  <p>Master SUM, AVERAGE, IF, and clean chart storytelling with hands-on exercises.</p>\n  <button onclick="this.textContent='Enrolled!'">Enroll Now</button>\n</div>`,
    expectedTestDescription: 'Renders interactive HTML/CSS card inside sandboxed preview',
    validatorKeyword: '<button',
  },
  {
    id: 'ch-sql-query',
    title: '4. Query Top Learners with SQL',
    language: 'sql',
    difficulty: 'intermediate',
    instructions:
      'Query the sample `learners` table to list learners who scored 80 or above, ordered from highest score to lowest.',
    starterCode: `SELECT name, track, score\nFROM learners\nWHERE score >= 80\nORDER BY score DESC;`,
    expectedTestDescription: 'Returns filtered learner rows sorted descending by score',
    validatorKeyword: 'SELECT',
  },
  {
    id: 'ch-scratch-blocks',
    title: '5. Visual Logic Blocks (Scratch Style)',
    language: 'scratch',
    difficulty: 'beginner',
    instructions:
      'Arrange visual logic blocks to repeat a step 3 times, check if score > 70, and award XP.',
    starterCode: `WHEN_START\nSET score = 85\nREPEAT 3 TIMES: ADD 10 TO xp\nIF score > 70 THEN SAY "Great progress!"`,
    expectedTestDescription: 'Simulates visual Scratch-style control blocks step-by-step',
    validatorKeyword: 'IF',
  },
];

export const ALL_BADGES: Omit<BadgeItem, 'earned'>[] = [
  { id: 'b-first-lesson', title: 'First Lesson Completed', description: 'Completed your very first structured lesson.', requirement: 'Complete 1 lesson', xpReward: 50 },
  { id: 'b-excel', title: 'Excel Explorer', description: 'Practiced spreadsheet formulas and charts.', requirement: 'Complete 2 Excel lessons or lab task', xpReward: 100 },
  { id: 'b-word', title: 'Word Wizard', description: 'Mastered document formatting and styles.', requirement: 'Complete Word lab or lesson', xpReward: 100 },
  { id: 'b-ppt', title: 'PowerPoint Creator', description: 'Built structured visual presentation slides.', requirement: 'Complete PowerPoint lab or lesson', xpReward: 100 },
  { id: 'b-coding', title: 'Coding Beginner', description: 'Ran your first interactive exercise in CodeLab.', requirement: 'Run code in CodeLab', xpReward: 75 },
  { id: 'b-python', title: 'Python Problem Solver', description: 'Completed Python logic and functions.', requirement: 'Complete Python module', xpReward: 150 },
  { id: 'b-streak', title: '7-Day Learning Streak', description: 'Maintained consistent weekly learning momentum.', requirement: '7-day active streak', xpReward: 200 },
  { id: 'b-quiz', title: 'Quiz Master', description: 'Passed an assessment with 70% or higher.', requirement: 'Pass 1 quiz assessment', xpReward: 120 },
  { id: 'b-project', title: 'Project Creator', description: 'Submitted a practical course project.', requirement: 'Submit 1 assignment', xpReward: 150 },
  { id: 'b-ai', title: 'AI Explorer', description: 'Consulted ManaLearn AI or Voice Learning.', requirement: 'Complete 1 AI learning session', xpReward: 80 },
];

export const SAMPLE_WEEKLY_ACTIVITY = [
  { day: 'Mon', hours: 1.2, xp: 140 },
  { day: 'Tue', hours: 1.8, xp: 210 },
  { day: 'Wed', hours: 0.9, xp: 110 },
  { day: 'Thu', hours: 2.1, xp: 260 },
  { day: 'Fri', hours: 1.5, xp: 185 },
  { day: 'Sat', hours: 2.4, xp: 290 },
  { day: 'Sun', hours: 1.1, xp: 130 },
];

export const SAMPLE_TESTIMONIALS = [
  {
    name: 'Nadia Osei-Bonsu',
    role: 'Operations Analyst, Volta Logistics',
    quote:
      'Before ManaLearn (powered by MANATECH), I avoided Excel formulas beyond basic addition. After practicing in the interactive Spreadsheet Lab and asking ManaLearn AI for step-by-step hints, I automated our weekly dispatch report in two weeks.',
  },
  {
    name: 'Tariq Al-Mansoor',
    role: 'Junior Backend Trainee, FinBridge',
    quote:
      'CodeLab Hint Mode never spoiled the solution for me—it pointed out where my Python loop condition drifted and helped me fix it myself. That built real debugging confidence.',
  },
  {
    name: 'Clara Nwankwo',
    role: 'Academic Coordinator, Horizon College',
    quote:
      'Having Microsoft Word formatting, PowerPoint storytelling, and AI prompt engineering inside one accessible workspace saved our staff dozens of hours of training prep.',
  },
];

export const SAMPLE_FAQS = [
  {
    q: 'How does ManaLearn AI help without just giving away quiz answers?',
    a: 'ManaLearn AI (powered by MANATECH) acts like a patient mentor. Using modes like Give Me a Hint, Step-by-Step, and Practice With Me, it guides your reasoning with questions and worked examples rather than spoiling exercises.',
  },
  {
    q: 'Are Microsoft Office practice labs interactive?',
    a: 'Yes. The Excel Practice Lab runs a live formula grid supporting SUM, AVERAGE, MIN, MAX, COUNT, and IF with instant validation, while Word and PowerPoint labs evaluate real document structure and slide hierarchy.',
  },
  {
    q: 'How do certificates and verification work?',
    a: 'When you complete a course, ManaLearn (powered by MANATECH) issues a Certificate ID saved to your learner profile. Anyone—including employers—can verify its authenticity on the Certificate Verification panel.',
  },
  {
    q: 'Can I use ManaLearn Voice without a microphone?',
    a: 'Yes. While ManaLearn Voice supports live browser speech recognition and text-to-speech playback when microphone access is granted, it also includes a command input bar and quick-command chips as a full fallback.',
  },
];
