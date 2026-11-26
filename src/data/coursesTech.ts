import { Course } from '../types/lms';

const ASSETS = {
  heroImage: '/src/assets/images/hero_manatech_learning_1795695080980.jpg',
  codingThumb: '/src/assets/images/course_python_coding_1795695084756.jpg',
  aiThumb: '/src/assets/images/course_ai_emerging_1795695086714.jpg',
};

function makePdf(id: string, title: string, fileName: string, content: string) {
  return {
    id,
    title,
    fileType: 'PDF' as const,
    fileName: fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`,
    content,
  };
}

export const TECH_COURSES: Course[] = [
  // =========================================================================
  // PROGRAMMING AND CODING — BEGINNER: PYTHON (6 MODULES)
  // =========================================================================
  {
    id: 'python-fundamentals',
    title: 'Python Programming: Beginner to Problem-Solving Mastery',
    category: 'Programming and Coding',
    level: 'beginner',
    description:
      'Learn Python from your very first print statement to conditionals, loops, reusable functions, lists, dictionaries, error handling, and a practical Gradebook CLI project.',
    durationHours: 20,
    instructorId: 'inst-kwame',
    instructorName: 'Kwame Osei',
    thumbnail: ASSETS.codingThumb,
    objectives: [
      'Understand programming logic, variables, data types, and control flow',
      'Write modular reusable Python functions with clear parameters and return values',
      'Work confidently with Lists, Dictionaries, Sets, and File I/O',
      'Solve algorithmic problems and debug tracebacks systematically in CodeLab',
    ],
    topics: ['Python', 'Introduction to Programming', 'Programming Logic', 'Algorithms', 'Problem Solving'],
    published: true,
    modules: [
      {
        id: 'py-m1',
        title: 'Module 1: Python Syntax, Variables & Data Types',
        levelStage: 'Beginner',
        moduleSummary: 'Store text, numbers, and booleans cleanly and format readable output.',
        lessons: [
          {
            id: 'py-m1-l1',
            title: 'Variables, Data Types & f-String Formatting',
            durationMinutes: 22,
            type: 'interactive',
            videoTitle: 'Your First Python Script: Variables & Types',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Python reads almost like plain English, making it ideal for automation, web backends, and AI.\n\nVariables store data without explicit type declarations:\n• str (text): "ManaLearn"\n• int (whole numbers): 42\n• float (decimals): 98.5\n• bool (logic): True / False\n\nUse f-strings (f"Hello {name}") to embed variables cleanly inside text.',
            codeExample: {
              language: 'python',
              code: 'learner_name = "Amina"\nscore = 92\npassed = score >= 70\nprint(f"{learner_name} scored {score}% -- Passed: {passed}")',
            },
            resources: [
              makePdf(
                'res-py-1-pdf',
                'Python Syntax & Data Types Study Notes (PDF)',
                'ManaLearn_Python_M1_Variables_Notes.pdf',
                'Module 1 Study Notes: Python Basics\n\nCore Data Types:\n- str: Text enclosed in single or double quotes\n- int: Whole integers (e.g., 10, -4)\n- float: Decimal numbers (e.g., 3.14)\n- bool: True or False (case-sensitive!)\n\nNaming Conventions:\nUse snake_case for variable names (student_score) and descriptive nouns.'
              ),
              {
                id: 'res-py-1',
                title: 'Python Basics Starter Script (.py)',
                fileType: 'PY',
                fileName: 'manalearn_python_basics.py',
                content: 'def greet_learner(name: str, course: str) -> str:\n    return f"Welcome {name} to {course}!"\n\nprint(greet_learner("Learner", "Python Fundamentals"))\n',
              },
            ],
            practice: {
              prompt: 'Write a Python print statement that outputs "Hello ManaLearn".',
              expectedHint: 'Use print("Hello ManaLearn").',
              checkType: 'code',
              expectedSubstring: 'print(',
            },
          },
        ],
      },
      {
        id: 'py-m2',
        title: 'Module 2: Control Flow — Conditionals & Loops',
        levelStage: 'Beginner',
        moduleSummary: 'Make decisions with if/elif/else and automate repetition using for and while loops.',
        lessons: [
          {
            id: 'py-m2-l1',
            title: 'Indentation, if/elif/else & for/while Loops',
            durationMinutes: 26,
            type: 'video',
            videoTitle: 'Mastering Python Branching & Loops',
            videoDurationMinutes: 16,
            videoStatus: 'coming-soon',
            content:
              'Indentation (4 spaces) defines code blocks in Python—no curly braces needed.\n\n• Use if / elif / else to branch decisions.\n• Use for item in collection: to loop over lists or range(1, 6).\n• Use while condition: when looping until an event changes.',
            codeExample: {
              language: 'python',
              code: 'scores = [91, 74, 58]\nfor s in scores:\n    grade = "Distinction" if s >= 80 else "Pass" if s >= 60 else "Review"\n    print(s, "->", grade)',
            },
            resources: [
              makePdf(
                'res-py-2-pdf',
                'Conditionals & Loops Study Guide (PDF)',
                'ManaLearn_Python_M2_ControlFlow_Notes.pdf',
                'Module 2 Study Notes: Control Flow\n\nCommon Loop Pitfalls:\n1. Always end if, elif, else, for, and while lines with a colon (:).\n2. Keep consistent 4-space indentation to avoid IndentationError.\n3. In while loops, ensure the loop variable changes so the loop terminates.'
              ),
            ],
          },
        ],
      },
      {
        id: 'py-m3',
        title: 'Module 3: Reusable Functions & Scope',
        levelStage: 'Intermediate',
        moduleSummary: 'Break programs into clean, testable functions with parameters and return values.',
        lessons: [
          {
            id: 'py-m3-l1',
            title: 'Defining Functions (def), Parameters & Return Values',
            durationMinutes: 24,
            type: 'interactive',
            videoTitle: 'Writing Clean Modular Python Functions',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Wrap repeatable logic inside def function_name(params): so your code stays readable and testable.\n\nPrefer return over print inside calculation functions so callers can reuse the returned number in further expressions.',
            codeExample: {
              language: 'python',
              code: 'def calculate_average(scores):\n    if not scores:\n        return 0\n    return sum(scores) / len(scores)\n\nprint(calculate_average([85, 90, 78]))',
            },
            resources: [
              makePdf(
                'res-py-3-pdf',
                'Python Functions & Scope Notes (PDF)',
                'ManaLearn_Python_M3_Functions_Notes.pdf',
                'Module 3 Study Notes: Functions\n\nprint() vs return:\n- print() only displays text in the terminal.\n- return hands the computed value back to your program for storage or reuse.\n\nDefault Arguments:\ndef greet(name="Learner"): lets callers omit optional parameters cleanly.'
              ),
            ],
          },
        ],
      },
      {
        id: 'py-m4',
        title: 'Module 4: Data Structures — Lists, Tuples & Dictionaries',
        levelStage: 'Intermediate',
        moduleSummary: 'Organise structured collections and key-value records efficiently.',
        lessons: [
          {
            id: 'py-m4-l1',
            title: 'Lists, Comprehensions & Key-Value Dictionaries',
            durationMinutes: 28,
            type: 'interactive',
            videoTitle: 'Working with Lists & Dictionaries in Real Programs',
            videoDurationMinutes: 16,
            videoStatus: 'coming-soon',
            content:
              '• Lists [85, 90, 78] preserve ordered items and support .append(), slicing, and len().\n• Dictionaries {"name": "Kofi", "score": 91} map unique keys to values with O(1) lookup speed.',
            codeExample: {
              language: 'python',
              code: 'learner = {"name": "Kofi", "track": "Python", "scores": [88, 92, 95]}\navg = sum(learner["scores"]) / len(learner["scores"])\nprint(f"{learner[\'name\']} avg: {avg:.1f}")',
            },
            resources: [
              makePdf(
                'res-py-4-pdf',
                'Lists & Dictionaries Reference Guide (PDF)',
                'ManaLearn_Python_M4_DataStructures.pdf',
                'Module 4 Study Notes: Data Structures\n\nChoosing the Right Structure:\n- List: Ordered, changeable sequence [a, b, c]\n- Tuple: Ordered, unchangeable sequence (lat, lng)\n- Set: Unique unordered elements {1, 2, 3}\n- Dict: Fast key->value lookup {"id": 101}'
              ),
            ],
          },
        ],
      },
      {
        id: 'py-m5',
        title: 'Module 5: Error Handling, Algorithms & Problem Solving',
        levelStage: 'Advanced',
        moduleSummary: 'Handle exceptions gracefully and trace algorithmic logic step by step.',
        lessons: [
          {
            id: 'py-m5-l1',
            title: 'try/except Safety, Searching & Sorting Algorithms',
            durationMinutes: 28,
            type: 'text',
            videoTitle: 'Debugging Tracebacks & Writing Resilient Python',
            videoDurationMinutes: 15,
            videoStatus: 'coming-soon',
            content:
              'Wrap risky operations (like parsing user input or dividing numbers) inside try / except blocks so your program fails gracefully with helpful guidance instead of crashing.\n\nUnderstand linear search, binary search, and custom sorting with sorted(items, key=...).',
            resources: [
              makePdf(
                'res-py-5-pdf',
                'Exceptions, Debugging & Algorithms Notes (PDF)',
                'ManaLearn_Python_M5_Algorithms.pdf',
                'Module 5 Study Notes: Error Handling & Algorithms\n\nCommon Exceptions:\n- ValueError: Invalid conversion like int("abc")\n- KeyError: Missing dictionary key (use .get() to stay safe)\n- ZeroDivisionError: Always check denominator != 0'
              ),
            ],
          },
        ],
      },
      {
        id: 'py-m6',
        title: 'Module 6: Capstone Project — Student Gradebook Analyzer',
        levelStage: 'Advanced',
        moduleSummary: 'Combine dictionaries, functions, validation, and reporting in one Python project.',
        lessons: [
          {
            id: 'py-m6-l1',
            title: 'Capstone: Build a Multi-Student Gradebook Script',
            durationMinutes: 35,
            type: 'project',
            videoTitle: 'Python Gradebook Capstone Walkthrough',
            videoDurationMinutes: 18,
            videoStatus: 'coming-soon',
            content:
              'Build a complete Python gradebook analyzer that stores student records in dictionaries, computes averages and class top performers, assigns letter grades cleanly, and prints a formatted summary report. Test it in ManaLearn CodeLab!',
            resources: [
              makePdf(
                'res-py-6-pdf',
                'Python Gradebook Capstone Specification (PDF)',
                'ManaLearn_Python_M6_Capstone.pdf',
                'Module 6 Study Notes: Gradebook Capstone\n\nRequired Functions:\n1. calculate_average(scores) -> float\n2. classify_grade(avg) -> str\n3. summarize_cohort(students) -> prints highest, lowest, and pass rate'
              ),
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // PROGRAMMING AND CODING — INTERMEDIATE: WEB DEVELOPMENT (7 MODULES)
  // =========================================================================
  {
    id: 'web-dev-html-css-js',
    title: 'Web Development: HTML5, CSS3, JavaScript & React',
    category: 'Programming and Coding',
    level: 'intermediate',
    description:
      'Progress from semantic HTML5 and responsive Flexbox/Grid CSS to interactive JavaScript DOM apps, Fetch APIs, Git version control, and component-driven React interfaces.',
    durationHours: 24,
    instructorId: 'inst-kwame',
    instructorName: 'Kwame Osei',
    thumbnail: ASSETS.codingThumb,
    objectives: [
      'Author accessible semantic HTML5 structures and forms',
      'Style responsive layouts with CSS Flexbox, Grid, and custom properties',
      'Manipulate the DOM, handle events, and fetch APIs in modern JavaScript',
      'Build reusable UI components in React and track code with Git/GitHub',
    ],
    topics: ['HTML', 'CSS', 'JavaScript', 'Web Development', 'Git and GitHub', 'React'],
    published: true,
    modules: [
      {
        id: 'web-m1',
        title: 'Module 1: Semantic HTML5 & Accessible Document Structure',
        levelStage: 'Beginner',
        moduleSummary: 'Author clean semantic landmarks, forms, tables, and screen-reader friendly markup.',
        lessons: [
          {
            id: 'web-m1-l1',
            title: 'HTML5 Landmarks, Headings, Links & Accessible Forms',
            durationMinutes: 24,
            type: 'interactive',
            videoTitle: 'Semantic HTML5 Architecture Explained',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'HTML defines structure and meaning on the web. Prefer semantic tags (<header>, <nav>, <main>, <article>, <section>, <footer>) over generic <div> soup so search engines and assistive screen readers understand every landmark.',
            resources: [
              makePdf(
                'res-web-1-pdf',
                'Semantic HTML5 & Accessibility Reference (PDF)',
                'ManaLearn_Web_M1_HTML5_Notes.pdf',
                'Module 1 Study Notes: Semantic HTML5\n\nKey Rules:\n1. One <h1> per page for the main title; never skip heading levels.\n2. Always pair <label for="id"> with <input id="id">.\n3. Use <button> for actions and <a href> for page navigation.'
              ),
            ],
          },
        ],
      },
      {
        id: 'web-m2',
        title: 'Module 2: Modern CSS3, Box Model & Responsive Design',
        levelStage: 'Beginner',
        moduleSummary: 'Master box-sizing, typography scale, CSS variables, and mobile-first breakpoints.',
        lessons: [
          {
            id: 'web-m2-l1',
            title: 'Box Model, Custom Properties & Responsive Media Queries',
            durationMinutes: 26,
            type: 'text',
            videoTitle: 'CSS Box Model & Fluid Responsive Units',
            videoDurationMinutes: 15,
            videoStatus: 'coming-soon',
            content:
              'Every element is a rectangular box (Content + Padding + Border + Margin). Always set box-sizing: border-box; so padding never unexpectedly widens cards past 100%.',
            resources: [
              makePdf(
                'res-web-2-pdf',
                'CSS3 Box Model & Responsive Units Guide (PDF)',
                'ManaLearn_Web_M2_CSS_Notes.pdf',
                'Module 2 Study Notes: CSS Foundations\n\nModern Units:\n- rem: Scales relative to root font size (ideal for spacing & type)\n- % / vw: Fluid container widths\n- clamp(min, preferred, max): Fluid responsive headline sizing'
              ),
            ],
          },
        ],
      },
      {
        id: 'web-m3',
        title: 'Module 3: CSS Flexbox & CSS Grid Layout Systems',
        levelStage: 'Intermediate',
        moduleSummary: 'Build complex multi-column dashboards and card grids cleanly without float hacks.',
        lessons: [
          {
            id: 'web-m3-l1',
            title: '1D Alignment with Flexbox & 2D Tracks with CSS Grid',
            durationMinutes: 28,
            type: 'interactive',
            videoTitle: 'Flexbox vs CSS Grid: When to Use Each',
            videoDurationMinutes: 16,
            videoStatus: 'coming-soon',
            content:
              '• Use Flexbox (display: flex) for one-dimensional rows or toolbars (navbars, button groups).\n• Use CSS Grid (grid-template-columns: repeat(auto-fit, minmax(260px, 1fr))) for two-dimensional card galleries and page shells.',
            resources: [
              makePdf(
                'res-web-3-pdf',
                'Flexbox & CSS Grid Visual Cheat Sheet (PDF)',
                'ManaLearn_Web_M3_Layout_Notes.pdf',
                'Module 3 Study Notes: Flexbox & Grid\n\nFlexbox Essentials:\n- justify-content: main-axis alignment\n- align-items: cross-axis alignment\n- gap: consistent spacing without messy margins\n\nCSS Grid One-Liner:\ngrid-template-columns: repeat(auto-fit, minmax(280px, 1fr));'
              ),
            ],
          },
        ],
      },
      {
        id: 'web-m4',
        title: 'Module 4: JavaScript Fundamentals & Array Methods',
        levelStage: 'Intermediate',
        moduleSummary: 'Write clean ES6+ JavaScript with const/let, arrow functions, map, filter, and reduce.',
        lessons: [
          {
            id: 'web-m4-l1',
            title: 'Variables, Functions & Modern Array Pipelines',
            durationMinutes: 28,
            type: 'interactive',
            videoTitle: 'Modern JavaScript Data Transformations',
            videoDurationMinutes: 16,
            videoStatus: 'coming-soon',
            content:
              'JavaScript powers interactive behaviour in every browser.\n\nPrefer const by default, use let only when reassigning, and transform arrays cleanly with .map(), .filter(), and .reduce().',
            codeExample: {
              language: 'javascript',
              code: 'const scores = [78, 88, 94];\nconst avg = scores.reduce((a, b) => a + b, 0) / scores.length;\nconsole.log(`Class Average: ${avg.toFixed(1)}%`);',
            },
            resources: [
              makePdf(
                'res-web-4-pdf',
                'Modern JavaScript ES6+ Study Notes (PDF)',
                'ManaLearn_Web_M4_JS_Notes.pdf',
                'Module 4 Study Notes: JavaScript ES6+\n\nArray Methods:\n- .filter(fn): Keeps items passing true\n- .map(fn): Transforms each element into a new array\n- .reduce(fn, init): Aggregates array into a single number or object'
              ),
            ],
          },
        ],
      },
      {
        id: 'web-m5',
        title: 'Module 5: DOM Manipulation, Events & Async Fetch APIs',
        levelStage: 'Intermediate',
        moduleSummary: 'Update the page dynamically, handle user events, and load JSON data asynchronously.',
        lessons: [
          {
            id: 'web-m5-l1',
            title: 'Querying the DOM, Event Listeners & async/await Fetch',
            durationMinutes: 30,
            type: 'video',
            videoTitle: 'Interactive DOM & Async API Fetching',
            videoDurationMinutes: 17,
            videoStatus: 'coming-soon',
            content:
              'Connect user clicks and form submissions using addEventListener(), update text safely via textContent (never raw innerHTML for untrusted user data), and load backend JSON using async / await fetch().',
            resources: [
              makePdf(
                'res-web-5-pdf',
                'DOM Events & Fetch API Safety Notes (PDF)',
                'ManaLearn_Web_M5_DOM_Fetch_Notes.pdf',
                'Module 5 Study Notes: DOM & Fetch\n\nSecurity Rule:\nUse element.textContent instead of element.innerHTML when rendering user input to prevent XSS injection.'
              ),
            ],
          },
        ],
      },
      {
        id: 'web-m6',
        title: 'Module 6: React Components, Props & State + Git Workflow',
        levelStage: 'Advanced',
        moduleSummary: 'Build declarative React interfaces and collaborate safely using Git branches.',
        lessons: [
          {
            id: 'web-m6-l1',
            title: 'React JSX, useState, useEffect & Git Commit/Branch Basics',
            durationMinutes: 30,
            type: 'text',
            videoTitle: 'Thinking in React Components & Clean Git Commits',
            videoDurationMinutes: 18,
            videoStatus: 'coming-soon',
            content:
              'React breaks complex interfaces into reusable components driven by props and state (useState, useEffect).\n\nPair every project with Git: git status, git checkout -b feature/..., git add ., git commit -m "..." so history stays reversible.',
            resources: [
              makePdf(
                'res-web-6-pdf',
                'React Components & Git Workflow Guide (PDF)',
                'ManaLearn_Web_M6_React_Git.pdf',
                'Module 6 Study Notes: React & Git\n\nEssential Git Commands:\n- git status: Inspect modified files\n- git checkout -b feat/course-card: Isolate new work\n- git commit -m "Add course card filter": Record atomic snapshot'
              ),
            ],
          },
        ],
      },
      {
        id: 'web-m7',
        title: 'Module 7: Capstone — Interactive Course Filter Web App',
        levelStage: 'Advanced',
        moduleSummary: 'Combine semantic HTML, responsive Grid, and interactive JS/React filtering.',
        lessons: [
          {
            id: 'web-m7-l1',
            title: 'Capstone: Build a Responsive Course Explorer UI',
            durationMinutes: 35,
            type: 'project',
            videoTitle: 'Web Development Capstone Architecture Walkthrough',
            videoDurationMinutes: 19,
            videoStatus: 'coming-soon',
            content:
              'Build a responsive course directory card layout featuring live search filtering, accessible contrast in light/dark themes, and interactive bookmark toggles. Prototype it inside CodeLab!',
            resources: [
              makePdf(
                'res-web-7-pdf',
                'Web Dev Capstone Rubric & Checklist (PDF)',
                'ManaLearn_Web_M7_Capstone.pdf',
                'Module 7 Capstone Requirements:\n1. Semantic HTML5 landmarks\n2. Responsive CSS Grid (1 col mobile, 2 tablet, 3 desktop)\n3. Live JS/React category + search filtering'
              ),
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // PROGRAMMING AND CODING — INTERMEDIATE: SQL & DATABASES (6 MODULES)
  // =========================================================================
  {
    id: 'sql-databases',
    title: 'Databases & SQL: Relational Modeling to Analytical Queries',
    category: 'Programming and Coding',
    level: 'intermediate',
    description:
      'Design normalized relational schemas with primary/foreign keys and master SELECT filtering, JOINs, GROUP BY aggregations, subqueries, and reporting analytics.',
    durationHours: 14,
    instructorId: 'inst-kwame',
    instructorName: 'Kwame Osei',
    thumbnail: ASSETS.codingThumb,
    objectives: [
      'Model normalized relational tables with primary and foreign keys',
      'Filter, sort, and paginate records cleanly using SQL',
      'Aggregate metrics with GROUP BY, HAVING, and aggregate functions',
      'Combine multi-table datasets accurately using INNER and LEFT JOINs',
    ],
    topics: ['Databases', 'SQL', 'Algorithms', 'Scratch Programming'],
    published: true,
    modules: [
      {
        id: 'sql-m1',
        title: 'Module 1: Relational Database Concepts & Schema Design',
        levelStage: 'Beginner',
        moduleSummary: 'Understand tables, rows, columns, Primary Keys, and Foreign Keys.',
        lessons: [
          {
            id: 'sql-m1-l1',
            title: 'Tables, Primary Keys, Foreign Keys & Normalization',
            durationMinutes: 22,
            type: 'video',
            videoTitle: 'Designing Clean Relational Tables Without Duplication',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Relational databases organize information into linked tables so facts are stored once.\n\n• Primary Key (PK): Uniquely identifies every row (e.g., learner_id).\n• Foreign Key (FK): References a Primary Key in another table to link Enrollments to Learners and Courses cleanly.',
            resources: [
              makePdf(
                'res-sql-1-pdf',
                'Relational Modeling & Keys Study Notes (PDF)',
                'ManaLearn_SQL_M1_Modeling_Notes.pdf',
                'Module 1 Study Notes: Relational Design\n\nNormalization Principles (1NF-3NF):\n1. Atomic values per cell (no comma-separated lists in one column).\n2. Every non-key column depends on the full Primary Key.\n3. Split repeating group data (e.g., Courses vs Enrollments) into separate linked tables.'
              ),
            ],
          },
        ],
      },
      {
        id: 'sql-m2',
        title: 'Module 2: Querying Data with SELECT, WHERE & ORDER BY',
        levelStage: 'Beginner',
        moduleSummary: 'Retrieve specific columns, filter rows safely, and sort query results.',
        lessons: [
          {
            id: 'sql-m2-l1',
            title: 'SELECT, Filtering Operators & Sorting Results',
            durationMinutes: 24,
            type: 'interactive',
            videoTitle: 'Writing Crisp SELECT & WHERE Clauses',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Structured Query Language (SQL) lets you ask precise questions of relational tables.\n\nTry running SELECT name, score FROM learners WHERE score >= 80 ORDER BY score DESC; right inside the ManaLearn CodeLab SQL sandbox.',
            codeExample: {
              language: 'sql',
              code: 'SELECT name, track, score\nFROM learners\nWHERE score >= 80\nORDER BY score DESC;',
            },
            resources: [
              makePdf(
                'res-sql-2-pdf',
                'SELECT, WHERE & ORDER BY Cheat Sheet (PDF)',
                'ManaLearn_SQL_M2_SelectWhere_Notes.pdf',
                'Module 2 Study Notes: Filtering & Sorting\n\nLogical Evaluation Order:\nFROM -> WHERE -> SELECT -> ORDER BY -> LIMIT\n\nUseful Operators:\n- BETWEEN 70 AND 90\n- IN (\'Python\', \'SQL\')\n- LIKE \'A%\' (starts with A)'
              ),
            ],
          },
        ],
      },
      {
        id: 'sql-m3',
        title: 'Module 3: Aggregations with COUNT, SUM, AVG & GROUP BY',
        levelStage: 'Intermediate',
        moduleSummary: 'Summarise cohort metrics by category using GROUP BY and HAVING.',
        lessons: [
          {
            id: 'sql-m3-l1',
            title: 'Aggregate Functions & Filtering Groups with HAVING',
            durationMinutes: 26,
            type: 'interactive',
            videoTitle: 'WHERE vs HAVING in Grouped SQL Queries',
            videoDurationMinutes: 15,
            videoStatus: 'coming-soon',
            content:
              'Combine COUNT(*), SUM(), AVG(), MIN(), and MAX() with GROUP BY to collapse thousands of rows into category summaries.\n\nRemember: WHERE filters individual rows BEFORE grouping; HAVING filters summary groups AFTER grouping.',
            codeExample: {
              language: 'sql',
              code: 'SELECT category, COUNT(*) AS course_count, AVG(score) AS avg_score\nFROM enrollments\nGROUP BY category\nHAVING AVG(score) >= 75\nORDER BY avg_score DESC;',
            },
            resources: [
              makePdf(
                'res-sql-3-pdf',
                'SQL Aggregations & GROUP BY Notes (PDF)',
                'ManaLearn_SQL_M3_GroupBy_Notes.pdf',
                'Module 3 Study Notes: Aggregations\n\nGolden Rule of GROUP BY:\nEvery column in your SELECT list must either appear inside GROUP BY or be wrapped in an aggregate function (COUNT, SUM, AVG, MIN, MAX).'
              ),
            ],
          },
        ],
      },
      {
        id: 'sql-m4',
        title: 'Module 4: Multi-Table INNER JOIN, LEFT JOIN & Aliases',
        levelStage: 'Intermediate',
        moduleSummary: 'Recombine normalized tables accurately without losing unmatched records.',
        lessons: [
          {
            id: 'sql-m4-l1',
            title: 'Mastering INNER JOIN vs LEFT JOIN',
            durationMinutes: 28,
            type: 'text',
            videoTitle: 'Visualising SQL Joins Across Real LMS Tables',
            videoDurationMinutes: 16,
            videoStatus: 'coming-soon',
            content:
              '• INNER JOIN returns only rows that have matching keys in both tables.\n• LEFT JOIN keeps EVERY row from the left table (for example, all learners—even those with 0 enrollments yet), filling missing right-side fields with NULL.',
            resources: [
              makePdf(
                'res-sql-4-pdf',
                'SQL Joins Visual Reference Guide (PDF)',
                'ManaLearn_SQL_M4_Joins_Notes.pdf',
                'Module 4 Study Notes: SQL Joins\n\nExample:\nSELECT l.name, c.title\nFROM learners l\nLEFT JOIN enrollments e ON e.learner_id = l.id\nLEFT JOIN courses c ON c.id = e.course_id;'
              ),
            ],
          },
        ],
      },
      {
        id: 'sql-m5',
        title: 'Module 5: Subqueries, CTEs & Window Functions',
        levelStage: 'Advanced',
        moduleSummary: 'Write readable multi-step analytical queries with Common Table Expressions (WITH).',
        lessons: [
          {
            id: 'sql-m5-l1',
            title: 'Readable Analytics Using CTEs (WITH) & RANK()',
            durationMinutes: 28,
            type: 'text',
            videoTitle: 'Clean Analytical Queries with CTEs & Window Rankings',
            videoDurationMinutes: 16,
            videoStatus: 'coming-soon',
            content:
              'Common Table Expressions (WITH cte_name AS (...)) break complex nested subqueries into clean, readable top-to-bottom steps.\n\nWindow functions like RANK() OVER (PARTITION BY track ORDER BY score DESC) rank learners within each track without collapsing rows.',
            resources: [
              makePdf(
                'res-sql-5-pdf',
                'CTEs & Window Functions Study Notes (PDF)',
                'ManaLearn_SQL_M5_Analytics_Notes.pdf',
                'Module 5 Study Notes: Advanced SQL Analytics\n\nWhy CTEs Matter:\n- Dramatically easier to debug and review than 4-deep nested subqueries.\n- Pairs cleanly with ROW_NUMBER() and RANK() for top-N-per-category leaderboards.'
              ),
            ],
          },
        ],
      },
      {
        id: 'sql-m6',
        title: 'Module 6: Capstone — LMS Cohort Analytics Query Pack',
        levelStage: 'Advanced',
        moduleSummary: 'Author a complete analytical SQL reporting suite for student completion and scores.',
        lessons: [
          {
            id: 'sql-m6-l1',
            title: 'Capstone: Multi-Table Analytics & Completion Report',
            durationMinutes: 32,
            type: 'project',
            videoTitle: 'SQL Capstone Solution Walkthrough',
            videoDurationMinutes: 17,
            videoStatus: 'coming-soon',
            content:
              'Write 4 reporting queries covering: (1) Top 5 learners per track, (2) Courses with zero completions via LEFT JOIN, (3) Average quiz scores by category via GROUP BY + HAVING, and (4) Monthly enrollment growth using a CTE.',
            resources: [
              makePdf(
                'res-sql-6-pdf',
                'SQL Analytics Capstone Brief (PDF)',
                'ManaLearn_SQL_M6_Capstone.pdf',
                'Module 6 Study Notes: SQL Capstone\n\nDeliverable:\nDocumented .sql file containing schema DDL plus 4 analytical queries tested cleanly against sample data.'
              ),
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // PROGRAMMING AND CODING — ADVANCED: FULL-STACK ENGINEERING (6 MODULES)
  // =========================================================================
  {
    id: 'software-engineering-pro',
    title: 'Software Engineering Advanced: Git, React, Django & APIs',
    category: 'Programming and Coding',
    level: 'advanced',
    description:
      'Bridge frontend and backend engineering. Design RESTful APIs, build Django models and views, architect modular React state, enforce security, and deploy production software.',
    durationHours: 24,
    instructorId: 'inst-kwame',
    instructorName: 'Kwame Osei',
    thumbnail: ASSETS.codingThumb,
    objectives: [
      'Design clean RESTful APIs and data validation boundaries',
      'Structure backend MVC/MTV applications using Django and Python',
      'Architect scalable React UIs with TypeScript and clean separation of concerns',
      'Apply automated testing, Git pull-request workflows, and security hygiene',
    ],
    topics: ['Introduction to Software Development', 'Django', 'React', 'Git and GitHub', 'Databases', 'Algorithms'],
    published: true,
    modules: [
      {
        id: 'se-m1',
        title: 'Module 1: Software Architecture & Clean API Design',
        levelStage: 'Beginner',
        moduleSummary: 'Understand client-server boundaries, HTTP status codes, and contract-first APIs.',
        lessons: [
          {
            id: 'se-m1-l1',
            title: 'REST Principles, HTTP Methods & Error Contracts',
            durationMinutes: 26,
            type: 'video',
            videoTitle: 'Designing Predictable RESTful APIs',
            videoDurationMinutes: 15,
            videoStatus: 'coming-soon',
            content:
              'Great backend APIs behave predictably: GET reads, POST creates, PUT/PATCH updates, DELETE removes, and proper HTTP status codes (200, 201, 400, 401, 403, 404, 500) tell clients exactly how to respond.',
            resources: [
              makePdf(
                'res-se-1-pdf',
                'REST API Design & Status Code Guide (PDF)',
                'ManaLearn_SE_M1_API_Design.pdf',
                'Module 1 Study Notes: API Architecture\n\nStatus Code Contract:\n- 200/201: Success / Resource Created\n- 400: Validation error (tell the client which field failed)\n- 401/403: Unauthenticated / Forbidden\n- 500/503: Server or upstream temporary fault'
              ),
            ],
          },
        ],
      },
      {
        id: 'se-m2',
        title: 'Module 2: Backend Engineering with Python & Django',
        levelStage: 'Intermediate',
        moduleSummary: 'Model data with Django ORM, build serializers/views, and secure endpoints.',
        lessons: [
          {
            id: 'se-m2-l1',
            title: 'Django Models, Migrations, Views & ORM Queries',
            durationMinutes: 30,
            type: 'text',
            videoTitle: 'Inside Django MTV Architecture & ORM',
            videoDurationMinutes: 17,
            videoStatus: 'coming-soon',
            content:
              'Django accelerates backend engineering with batteries included: declarative Python models generate SQL migrations cleanly, ORM querysets prevent SQL injection automatically, and middleware enforces CSRF and auth checks.',
            codeExample: {
              language: 'python',
              code: 'from django.db import models\n\nclass Course(models.Model):\n    title = models.CharField(max_length=160)\n    level = models.CharField(max_length=20, default="beginner")\n    published = models.BooleanField(default=True)',
            },
            resources: [
              makePdf(
                'res-se-2-pdf',
                'Django Models & ORM Study Notes (PDF)',
                'ManaLearn_SE_M2_Django_Notes.pdf',
                'Module 2 Study Notes: Django Backend\n\nKey Commands:\n- python manage.py makemigrations\n- python manage.py migrate\n- python manage.py test\n\nOptimization Tip: Use select_related() and prefetch_related() to eliminate N+1 query bottlenecks.'
              ),
            ],
          },
        ],
      },
      {
        id: 'se-m3',
        title: 'Module 3: TypeScript & Scalable React Component Architecture',
        levelStage: 'Intermediate',
        moduleSummary: 'Eliminate runtime bugs with strict interfaces, custom hooks, and streaming UIs.',
        lessons: [
          {
            id: 'se-m3-l1',
            title: 'Strict TypeScript Contracts, Custom Hooks & Context Patterns',
            durationMinutes: 28,
            type: 'interactive',
            videoTitle: 'Structuring Large React + TypeScript Apps',
            videoDurationMinutes: 16,
            videoStatus: 'coming-soon',
            content:
              'Keep API fetch logic inside dedicated service modules, share cross-cutting session state via Context + custom hooks, and enforce strict TypeScript interfaces so prop mismatches are caught at compile time rather than in production.',
            resources: [
              makePdf(
                'res-se-3-pdf',
                'React + TypeScript Architecture Notes (PDF)',
                'ManaLearn_SE_M3_React_TS.pdf',
                'Module 3 Study Notes: Scalable React\n\nLayering Pattern:\n1. types/: Shared domain interfaces\n2. services/: Typed fetch & SSE streaming clients\n3. context/: Global auth & store\n4. components/: Focused presentational and workflow views'
              ),
            ],
          },
        ],
      },
      {
        id: 'se-m4',
        title: 'Module 4: Git Workflows, Code Review & Automated Testing',
        levelStage: 'Advanced',
        moduleSummary: 'Run feature-branch PR reviews and protect critical logic with unit/integration tests.',
        lessons: [
          {
            id: 'se-m4-l1',
            title: 'Feature Branches, Rebase/Merge & Testing Pyramid',
            durationMinutes: 24,
            type: 'text',
            videoTitle: 'Team Git Workflows & Practical Test Coverage',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Never commit untested breaking code directly to main. Use focused feature branches, clear pull request descriptions, fast unit tests for pure business logic, and API integration checks.',
            resources: [
              makePdf(
                'res-se-4-pdf',
                'Git Collaboration & Testing Pyramid Guide (PDF)',
                'ManaLearn_SE_M4_Git_Testing.pdf',
                'Module 4 Study Notes: Git & Testing\n\nPR Checklist:\n- Does tsc --noEmit / lint pass cleanly?\n- Are secrets kept strictly out of version control (.env ignored)?\n- Are edge cases (empty inputs, network failures) tested?'
              ),
            ],
          },
        ],
      },
      {
        id: 'se-m5',
        title: 'Module 5: Application Security, Auth & Server-Side Validation',
        levelStage: 'Advanced',
        moduleSummary: 'Enforce role-based access control, parameterized queries, and server-side secrets.',
        lessons: [
          {
            id: 'se-m5-l1',
            title: 'OWASP Essentials: RBAC, Input Validation & Secret Isolation',
            durationMinutes: 26,
            type: 'text',
            videoTitle: 'Securing Full-Stack Web Applications',
            videoDurationMinutes: 15,
            videoStatus: 'coming-soon',
            content:
              'Client checks improve UX, never security. Every protected endpoint must verify authentication and role permissions server-side, sanitize/validate payloads, and keep API keys strictly inside server environment variables.',
            resources: [
              makePdf(
                'res-se-5-pdf',
                'Full-Stack Security Hardening Checklist (PDF)',
                'ManaLearn_SE_M5_Security.pdf',
                'Module 5 Study Notes: Security Essentials\n\n4 Baseline Rules:\n1. Never hardcode API keys or secrets in client bundles.\n2. Parameterize every SQL query.\n3. Avoid raw innerHTML injection.\n4. Enforce authorization on the server/database rules.'
              ),
            ],
          },
        ],
      },
      {
        id: 'se-m6',
        title: 'Module 6: Capstone — Full-Stack Task & Learning API',
        levelStage: 'Advanced',
        moduleSummary: 'Design and document a production-ready React + Backend service end-to-end.',
        lessons: [
          {
            id: 'se-m6-l1',
            title: 'Capstone: End-to-End Full-Stack Architecture Blueprint',
            durationMinutes: 38,
            type: 'project',
            videoTitle: 'Full-Stack Capstone Deployment & Monitoring',
            videoDurationMinutes: 20,
            videoStatus: 'coming-soon',
            content:
              'Design and implement a full-stack module combining typed React UI components, a REST/SSE backend endpoint, role-guarded persistence rules, and clean build/lint verification.',
            resources: [
              makePdf(
                'res-se-6-pdf',
                'Full-Stack Capstone Architecture Brief (PDF)',
                'ManaLearn_SE_M6_Capstone.pdf',
                'Module 6 Study Notes: Full-Stack Capstone\n\nDeliverables:\n1. Typed REST endpoint specification\n2. Database schema with ownership/RBAC rules\n3. Responsive React frontend with error & loading states'
              ),
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // COMPUTER & DIGITAL SKILLS — BEGINNER (6 MODULES)
  // =========================================================================
  {
    id: 'computer-cybersecurity',
    title: 'Computer Fundamentals, Windows & Digital Citizenship',
    category: 'Computer and Digital Skills',
    level: 'beginner',
    description:
      'Build rock-solid everyday computing fluency: hardware components, Microsoft Windows navigation, keyboard shortcuts, tidy file organisation, safe browsing, email etiquette, and online safety.',
    durationHours: 12,
    instructorId: 'inst-amara',
    instructorName: 'Amara Mensah',
    thumbnail: ASSETS.heroImage,
    objectives: [
      'Identify core computer hardware parts and how Operating Systems manage them',
      'Organise files, folders, and cloud backups systematically on Windows',
      'Communicate professionally over email and browse the web efficiently',
      'Spot phishing attempts and practice strong password & 2FA hygiene',
    ],
    topics: ['Computer Fundamentals', 'Operating Systems', 'Microsoft Windows', 'Keyboard Skills', 'File Management', 'Internet and Browsing', 'Email', 'Online Safety', 'Digital Citizenship'],
    published: true,
    modules: [
      {
        id: 'comp-m1',
        title: 'Module 1: Computer Fundamentals & Hardware Essentials',
        levelStage: 'Beginner',
        moduleSummary: 'Understand how CPU, RAM, SSD/HDD storage, and peripherals work together.',
        lessons: [
          {
            id: 'comp-m1-l1',
            title: 'CPU, RAM, Storage & Input/Output Devices Explained',
            durationMinutes: 20,
            type: 'video',
            videoTitle: 'Inside a Modern Computer: CPU vs RAM vs SSD',
            videoDurationMinutes: 12,
            videoStatus: 'coming-soon',
            content:
              'Every computer pairs physical Hardware with Software:\n• CPU (Processor): The brain executing instructions.\n• RAM (Memory): Fast short-term workspace for currently open apps.\n• SSD/HDD (Storage): Long-term cabinet keeping files saved when power is off.\n• Peripherals: Keyboard, mouse, webcam, monitor, printer.',
            resources: [
              makePdf(
                'res-comp-1-pdf',
                'Computer Hardware & Specs Study Guide (PDF)',
                'ManaLearn_Digital_M1_Hardware_Notes.pdf',
                'Module 1 Study Notes: Computer Hardware\n\nQuick Analogy:\n- CPU = Chef cooking\n- RAM = Kitchen counter space (more RAM lets you run more apps smoothly)\n- SSD = Pantry storage (keeps files permanently even after shutdown)'
              ),
            ],
          },
        ],
      },
      {
        id: 'comp-m2',
        title: 'Module 2: Operating Systems & Microsoft Windows Mastery',
        levelStage: 'Beginner',
        moduleSummary: 'Navigate Start Menu, Taskbar, Settings, Task Manager, and Window Snapping.',
        lessons: [
          {
            id: 'comp-m2-l1',
            title: 'Windows Desktop, Keyboard Shortcuts & Multitasking',
            durationMinutes: 22,
            type: 'text',
            videoTitle: 'Working Twice as Fast with Windows Shortcuts',
            videoDurationMinutes: 13,
            videoStatus: 'coming-soon',
            content:
              'An Operating System (like Microsoft Windows or macOS) coordinates hardware, apps, and security.\n\nEssential Windows Shortcuts:\n• Win + Arrow Left/Right: Snap two windows side-by-side\n• Alt + Tab: Switch open apps instantly\n• Win + Shift + S: Capture clean region screenshots\n• Ctrl + Shift + Esc: Open Task Manager directly',
            resources: [
              makePdf(
                'res-comp-2-pdf',
                'Microsoft Windows & Keyboard Shortcuts (PDF)',
                'ManaLearn_Digital_M2_Windows_Notes.pdf',
                'Module 2 Study Notes: Windows Productivity\n\nTop 10 Shortcuts:\n1. Ctrl+C / Ctrl+V / Ctrl+X: Copy / Paste / Cut\n2. Ctrl+Z: Undo mistake\n3. Alt+Tab: Switch window\n4. Win+D: Peek at Desktop\n5. Win+L: Lock computer immediately when stepping away'
              ),
            ],
          },
        ],
      },
      {
        id: 'comp-m3',
        title: 'Module 3: Smart File Management & Cloud Backups',
        levelStage: 'Beginner',
        moduleSummary: 'Structure folders cleanly, recognise file extensions, and follow the 3-2-1 backup rule.',
        lessons: [
          {
            id: 'comp-m3-l1',
            title: 'Folder Hierarchies, File Extensions & Cloud Sync',
            durationMinutes: 20,
            type: 'interactive',
            videoTitle: 'Never Lose a Document Again: File Organization System',
            videoDurationMinutes: 12,
            videoStatus: 'coming-soon',
            content:
              'Never store important assignments inside your Downloads folder!\n\nOrganise folders by Year > Subject/Client > Project, name files cleanly (2026-11_Excel_Report_v1.xlsx), and enable Cloud Sync (OneDrive / Google Drive) so laptop loss never erases your work.',
            resources: [
              makePdf(
                'res-comp-3-pdf',
                'File Organization & Backup Guide (PDF)',
                'ManaLearn_Digital_M3_Files_Notes.pdf',
                'Module 3 Study Notes: File Management\n\nCommon File Extensions:\n- .pdf: Portable read-only document\n- .docx / .xlsx / .pptx: Microsoft Office files\n- .csv: Plain comma-separated spreadsheet data\n- .zip: Compressed archive folder'
              ),
            ],
          },
        ],
      },
      {
        id: 'comp-m4',
        title: 'Module 4: Internet Research & Professional Email',
        levelStage: 'Intermediate',
        moduleSummary: 'Search smarter, evaluate credible sources, and write clear workplace emails.',
        lessons: [
          {
            id: 'comp-m4-l1',
            title: 'Effective Browsing, Search Operators & Email Etiquette',
            durationMinutes: 22,
            type: 'text',
            videoTitle: 'Smart Web Search & Clear Professional Emails',
            videoDurationMinutes: 13,
            videoStatus: 'coming-soon',
            content:
              'Use quotes ("exact phrase") and site:edu filters to find authoritative results fast.\n\nIn professional emails: write a specific Subject line, state your purpose in the opening two lines, verify recipients (To vs CC vs BCC), and double-check attachments before hitting Send.',
            resources: [
              makePdf(
                'res-comp-4-pdf',
                'Web Literacy & Email Etiquette Study Notes (PDF)',
                'ManaLearn_Digital_M4_Email_Notes.pdf',
                'Module 4 Study Notes: Internet & Email\n\nTo vs CC vs BCC:\n- To: Primary person expected to act\n- CC: Stakeholders kept informed\n- BCC: Protects privacy on group announcements (recipients cannot see each other\'s addresses)'
              ),
            ],
          },
        ],
      },
      {
        id: 'comp-m5',
        title: 'Module 5: Online Safety, Passwords & Phishing Defense',
        levelStage: 'Intermediate',
        moduleSummary: 'Recognize scam links, enable Two-Factor Authentication (2FA), and protect privacy.',
        lessons: [
          {
            id: 'comp-m5-l1',
            title: 'Spotting Phishing, Strong Passphrases & 2FA Protection',
            durationMinutes: 24,
            type: 'interactive',
            videoTitle: 'How to Spot Phishing Emails in 10 Seconds',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Strong Digital Citizenship protects your identity and workplace:\n1. Use unique long passphrases stored in a password manager.\n2. Enable Two-Factor Authentication (2FA) via an authenticator app.\n3. Inspect sender domains carefully—scammers swap letters like paypa1.com and create false urgency.',
            resources: [
              makePdf(
                'res-comp-5-pdf',
                'Online Safety & Anti-Phishing Playbook (PDF)',
                'ManaLearn_Digital_M5_Safety_Notes.pdf',
                'Module 5 Study Notes: Online Safety\n\n4 Red Flags of Phishing:\n1. Urgent threats ("Account suspended in 2 hours!")\n2. Mismatched sender domain or hover link URL\n3. Unexpected .zip or .exe attachments\n4. Requests for your password or OTP verification code'
              ),
            ],
          },
        ],
      },
      {
        id: 'comp-m6',
        title: 'Module 6: Practical Project — Digital Workspace Audit',
        levelStage: 'Advanced',
        moduleSummary: 'Reorganize a clean folder structure, secure accounts with 2FA, and document safety rules.',
        lessons: [
          {
            id: 'comp-m6-l1',
            title: 'Capstone: Personal Digital Productivity & Safety Audit',
            durationMinutes: 28,
            type: 'project',
            videoTitle: 'Digital Workspace Audit Walkthrough',
            videoDurationMinutes: 15,
            videoStatus: 'coming-soon',
            content:
              'Audit your own digital setup: organize your Documents directory into clean hierarchical folders, verify cloud backup sync, enable 2FA on primary email, and write a 1-page digital hygiene checklist.',
            resources: [
              makePdf(
                'res-comp-6-pdf',
                'Digital Workspace Audit Checklist (PDF)',
                'ManaLearn_Digital_M6_Audit.pdf',
                'Module 6 Study Notes: Workspace Audit\n\nAudit Steps:\n[ ] Structured root folders (Work, Study, Personal, Archive)\n[ ] Cloud backup active\n[ ] 2FA enabled on primary email\n[ ] OS updates current'
              ),
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // COMPUTER & DIGITAL SKILLS — ADVANCED: NETWORKING & CYBERSECURITY (6 MODULES)
  // =========================================================================
  {
    id: 'networking-cyber-pro',
    title: 'Networking, Troubleshooting & Cybersecurity Defense',
    category: 'Computer and Digital Skills',
    level: 'advanced',
    description:
      'Go deeper under the hood: troubleshoot OS, storage, and Wi-Fi faults systematically, understand IP/DNS/TCP-IP networking, configure Wi-Fi encryption, and defend endpoints against threats.',
    durationHours: 14,
    instructorId: 'inst-amara',
    instructorName: 'Amara Mensah',
    thumbnail: ASSETS.heroImage,
    objectives: [
      'Diagnose and resolve common hardware, software, and network issues',
      'Explain IP addresses, subnets, DNS, DHCP, HTTP/HTTPS, and routers',
      'Harden Wi-Fi networks, firewalls, and endpoint operating systems',
      'Respond systematically to malware alerts and security incidents',
    ],
    topics: ['Basic Troubleshooting', 'Computer Hardware', 'Networking Fundamentals', 'Cybersecurity Fundamentals'],
    published: true,
    modules: [
      {
        id: 'net-m1',
        title: 'Module 1: Hardware Diagnostics & Preventive Maintenance',
        levelStage: 'Beginner',
        moduleSummary: 'Check CPU/RAM/disk bottlenecks, thermal throttling, and driver health.',
        lessons: [
          {
            id: 'net-m1-l1',
            title: 'Using Task Manager, Disk Health & Driver Diagnostics',
            durationMinutes: 24,
            type: 'video',
            videoTitle: 'Diagnosing Slow PCs Like an IT Technician',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'When a computer slows down, check Resource Monitor / Task Manager first: is CPU at 100%, RAM full, or Disk pinned at 100%? Knowing which bottleneck is saturated prevents guesswork.',
            resources: [
              makePdf(
                'res-net-1-pdf',
                'Hardware Troubleshooting Playbook (PDF)',
                'ManaLearn_Net_M1_Hardware_Diag.pdf',
                'Module 1 Study Notes: Diagnostics\n\nSystematic Triage Order:\n1. Reproduce the symptom\n2. Check physical cables & power\n3. Inspect Task Manager (CPU/RAM/Disk)\n4. Test in Safe Mode or check recent updates'
              ),
            ],
          },
        ],
      },
      {
        id: 'net-m2',
        title: 'Module 2: Networking Fundamentals — IP, DNS & Routers',
        levelStage: 'Intermediate',
        moduleSummary: 'Understand how packets travel from your laptop across DNS, routers, and the internet.',
        lessons: [
          {
            id: 'net-m2-l1',
            title: 'IPv4/IPv6, DHCP, DNS Resolution & Default Gateways',
            durationMinutes: 28,
            type: 'interactive',
            videoTitle: 'How a Web Request Finds Any Server Worldwide',
            videoDurationMinutes: 16,
            videoStatus: 'coming-soon',
            content:
              '• IP Address: Numeric street address (e.g., 192.168.1.24 local private IP).\n• DHCP: Automatically assigns IP settings when you join Wi-Fi.\n• DNS: Internet phonebook translating human domain names into IP addresses.\n• Default Gateway: Your router linking local LAN traffic out to the WAN.',
            resources: [
              makePdf(
                'res-net-2-pdf',
                'TCP/IP, DNS & Routing Study Guide (PDF)',
                'ManaLearn_Net_M2_Networking.pdf',
                'Module 2 Study Notes: Networking\n\nCLI Diagnostic Commands:\n- ipconfig / ifconfig: View local IP and gateway\n- ping 8.8.8.8: Test raw IP connectivity\n- nslookup domain.com: Verify DNS translation'
              ),
            ],
          },
        ],
      },
      {
        id: 'net-m3',
        title: 'Module 3: Wireless Security, Firewalls & HTTPS Encryption',
        levelStage: 'Intermediate',
        moduleSummary: 'Configure WPA3 Wi-Fi, inspect TLS certificates, and manage host firewalls.',
        lessons: [
          {
            id: 'net-m3-l1',
            title: 'WPA3 Wi-Fi, VPNs, Firewalls & Public Hotspot Safety',
            durationMinutes: 24,
            type: 'text',
            videoTitle: 'Securing Home & Office Networks Properly',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Replace legacy WEP/WPA1 with WPA2-AES or WPA3 encryption, change default router admin passwords immediately, disable unnecessary open ports, and verify HTTPS TLS encryption whenever transmitting credentials.',
            resources: [
              makePdf(
                'res-net-3-pdf',
                'Network Encryption & Firewall Hardening (PDF)',
                'ManaLearn_Net_M3_Encryption.pdf',
                'Module 3 Study Notes: Network Hardening\n\nRouter Hardening Checklist:\n1. Change default admin username & password\n2. Enable WPA3 or WPA2-AES only\n3. Put smart IoT devices on an isolated Guest network'
              ),
            ],
          },
        ],
      },
      {
        id: 'net-m4',
        title: 'Module 4: Threat Landscape — Malware, Ransomware & Social Engineering',
        levelStage: 'Advanced',
        moduleSummary: 'Recognise threat vectors and understand defense-in-depth containment.',
        lessons: [
          {
            id: 'net-m4-l1',
            title: 'Malware Categories, Zero-Trust & Backup Recovery',
            durationMinutes: 26,
            type: 'text',
            videoTitle: 'Defending Against Ransomware & Credential Theft',
            videoDurationMinutes: 15,
            videoStatus: 'coming-soon',
            content:
              'Ransomware encrypts files and demands payment. Your strongest defense combines principle of least privilege (avoid daily work in full Administrator accounts), timely OS patching, and offline/immutable backups.',
            resources: [
              makePdf(
                'res-net-4-pdf',
                'Cyber Threats & Ransomware Defense Notes (PDF)',
                'ManaLearn_Net_M4_Threats.pdf',
                'Module 4 Study Notes: Threat Defense\n\n3-2-1 Backup Strategy:\n- 3 copies of data\n- 2 different media types\n- 1 copy stored off-site / immutable'
              ),
            ],
          },
        ],
      },
      {
        id: 'net-m5',
        title: 'Module 5: Systematic Troubleshooting & Incident Triage',
        levelStage: 'Advanced',
        moduleSummary: 'Apply the 6-step IT troubleshooting loop to resolve Wi-Fi, DNS, and app crashes.',
        lessons: [
          {
            id: 'net-m5-l1',
            title: '6-Step Troubleshooting Methodology & Network Triage',
            durationMinutes: 24,
            type: 'interactive',
            videoTitle: 'Step-by-Step Network & OS Incident Response',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Follow the 6-Step Troubleshooting Loop: (1) Identify the problem, (2) Establish a probable cause theory, (3) Test the theory, (4) Plan and implement the fix, (5) Verify full system functionality, (6) Document root cause.',
            resources: [
              makePdf(
                'res-net-5-pdf',
                '6-Step IT Troubleshooting Reference (PDF)',
                'ManaLearn_Net_M5_Troubleshooting.pdf',
                'Module 5 Study Notes: IT Triage\n\nCommon Scenarios:\n- Ping IP works, domain fails -> DNS issue!\n- Localhost works, gateway fails -> Wi-Fi/cable issue!\n- Suspected malware -> Disconnect network immediately before triage.'
              ),
            ],
          },
        ],
      },
      {
        id: 'net-m6',
        title: 'Module 6: Capstone — Small Office Network & Security Plan',
        levelStage: 'Advanced',
        moduleSummary: 'Design a secure network diagram, troubleshooting SOP, and backup policy.',
        lessons: [
          {
            id: 'net-m6-l1',
            title: 'Capstone: Secure Office Network & Incident Playbook',
            durationMinutes: 32,
            type: 'project',
            videoTitle: 'Capstone Network Security Architecture Review',
            videoDurationMinutes: 17,
            videoStatus: 'coming-soon',
            content:
              'Document a complete security & networking plan for a 15-person training lab: VLAN/Guest separation, WPA3 setup, least-privilege user accounts, 3-2-1 backup schedule, and an incident response checklist.',
            resources: [
              makePdf(
                'res-net-6-pdf',
                'Network & Cybersecurity Capstone Brief (PDF)',
                'ManaLearn_Net_M6_Capstone.pdf',
                'Module 6 Study Notes: Network Capstone\n\nPlan Sections:\n1. Network Topology & Wi-Fi Segmentation\n2. Endpoint Patch & Least-Privilege Policy\n3. 3-2-1 Backup & Recovery Drill'
              ),
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // AI & EMERGING TECH — BEGINNER: AI LITERACY & PROMPT ENGINEERING (6 MODULES)
  // =========================================================================
  {
    id: 'ai-prompt-engineering',
    title: 'AI Literacy, Generative AI & Prompt Engineering',
    category: 'AI and Emerging Technology',
    level: 'beginner',
    description:
      'Build clarity around how Artificial Intelligence and Large Language Models work, master structured prompt engineering frameworks, verify outputs critically, and apply AI ethically.',
    durationHours: 12,
    instructorId: 'inst-kwame',
    instructorName: 'Kwame Osei',
    thumbnail: ASSETS.aiThumb,
    objectives: [
      'Explain AI, Machine Learning, and Generative AI clearly without hype',
      'Craft high-precision prompts using Role, Context, Task, Constraints, and Format',
      'Use few-shot examples and step-by-step reasoning prompts effectively',
      'Verify outputs critically, avoid hallucinations, and protect data privacy',
    ],
    topics: ['Introduction to Artificial Intelligence', 'AI Literacy', 'Generative AI', 'Prompt Engineering', 'AI Ethics'],
    published: true,
    modules: [
      {
        id: 'ai-m1',
        title: 'Module 1: Introduction to Artificial Intelligence & Literacy',
        levelStage: 'Beginner',
        moduleSummary: 'Distinguish traditional rule-based software from Machine Learning and Generative AI.',
        lessons: [
          {
            id: 'ai-m1-l1',
            title: 'What AI Really Is (and Isn’t): Patterns, Tokens & Probability',
            durationMinutes: 20,
            type: 'video',
            videoTitle: 'How Modern AI Models Process Language & Images',
            videoDurationMinutes: 13,
            videoStatus: 'coming-soon',
            content:
              'Traditional software follows explicit human-written rules. Machine Learning discovers statistical patterns from training data. Generative AI predicts contextually likely tokens (words, code, pixels) based on your prompt.\n\nBecause models predict probable continuations—not verified database facts—human judgment always stays in the driver’s seat.',
            resources: [
              makePdf(
                'res-ai-1-pdf',
                'AI Literacy & Core Concepts Study Notes (PDF)',
                'ManaLearn_AI_M1_Literacy_Notes.pdf',
                'Module 1 Study Notes: AI Literacy\n\nKey Vocabulary:\n- Token: Sub-word chunk (~0.75 words) processed by language models.\n- Context Window: Total prompt + reply memory available in one turn.\n- Hallucination: Fluent-sounding but factually fabricated claim that must be checked.'
              ),
            ],
          },
        ],
      },
      {
        id: 'ai-m2',
        title: 'Module 2: The R-C-T-F Prompt Engineering Framework',
        levelStage: 'Beginner',
        moduleSummary: 'Replace vague one-liners with crisp Role, Context, Task, and Format prompts.',
        lessons: [
          {
            id: 'ai-m2-l1',
            title: 'Role, Context, Task & Format Prompt Anatomy',
            durationMinutes: 24,
            type: 'interactive',
            videoTitle: 'Turning Weak Prompts into Precision Instructions',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Use the R-C-T-F Prompt Formula:\n• Role: "Act as a senior data analyst"\n• Context: "I have a 12-row monthly sales sheet"\n• Task: "Write an XLOOKUP formula and explain each parameter"\n• Format: "Provide a concise 3-step bullet guide"\n\nPractice refining prompts inside ManaLearn AI Learning Assistant!',
            resources: [
              makePdf(
                'res-ai-2-pdf',
                'R-C-T-F Prompt Engineering Templates (PDF)',
                'ManaLearn_AI_M2_PromptFormula.pdf',
                'Module 2 Study Notes: Prompt Anatomy\n\nBefore vs After:\nWeak: "Help me with Excel."\nStrong: "Act as an Excel tutor for a beginner. Explain how =SUMIF() differs from =SUM() using a 3-row shop expense example in under 120 words."'
              ),
            ],
          },
        ],
      },
      {
        id: 'ai-m3',
        title: 'Module 3: Few-Shot Examples & Structured Output Control',
        levelStage: 'Intermediate',
        moduleSummary: 'Guide tone, tables, JSON, and formatting reliably with 2–3 worked examples.',
        lessons: [
          {
            id: 'ai-m3-l1',
            title: 'Zero-Shot vs Few-Shot Prompting & Markdown/CSV Tables',
            durationMinutes: 22,
            type: 'interactive',
            videoTitle: 'Showing Examples to Lock Output Quality',
            videoDurationMinutes: 13,
            videoStatus: 'coming-soon',
            content:
              'Instead of writing 5 sentences explaining your formatting preference, show 2 short examples ("Few-Shot Prompting"). Models imitate concrete examples with remarkable consistency.',
            resources: [
              makePdf(
                'res-ai-3-pdf',
                'Few-Shot & Structured Output Guide (PDF)',
                'ManaLearn_AI_M3_FewShot_Notes.pdf',
                'Module 3 Study Notes: Few-Shot Techniques\n\nWhen to Use:\n- Standardising product descriptions or lesson quizzes\n- Extracting structured CSV/table rows from unstructured notes\n- Locking consistent tone across study guides'
              ),
            ],
          },
        ],
      },
      {
        id: 'ai-m4',
        title: 'Module 4: Critical Verification & Responsible AI Privacy',
        levelStage: 'Intermediate',
        moduleSummary: 'Catch hallucinations, mitigate bias, and never paste confidential passwords or PII.',
        lessons: [
          {
            id: 'ai-m4-l1',
            title: 'Fact-Checking, Citations & Data Privacy Boundaries',
            durationMinutes: 22,
            type: 'text',
            videoTitle: 'AI Ethics, Bias & Safe Workplace Boundaries',
            videoDurationMinutes: 13,
            videoStatus: 'coming-soon',
            content:
              'Never paste passwords, bank numbers, private medical files, or unreleased client secrets into public AI tools.\n\nAlways verify legal citations, Excel/Python formulas, and statistics against authoritative documentation or live execution.',
            resources: [
              makePdf(
                'res-ai-4-pdf',
                'Responsible AI & Verification Checklist (PDF)',
                'ManaLearn_AI_M4_Ethics_Privacy.pdf',
                'Module 4 Study Notes: Responsible AI\n\n3-Point Verification Check:\n1. Fact check numbers, quotes, and URLs.\n2. Run generated formulas or code in a safe sandbox.\n3. Strip personal/confidential identifiers before prompting.'
              ),
            ],
          },
        ],
      },
      {
        id: 'ai-m5',
        title: 'Module 5: Iterative Refinement & Chain-of-Thought Critique',
        levelStage: 'Advanced',
        moduleSummary: 'Use multi-turn critique loops and rubric-based self-review prompts.',
        lessons: [
          {
            id: 'ai-m5-l1',
            title: 'Draft -> Critique -> Refine Workflows',
            durationMinutes: 24,
            type: 'text',
            videoTitle: 'Iterative Prompting for Higher-Order Reasoning',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Treat prompting as an iterative conversation rather than a one-shot vending machine. Ask the model to identify weak assumptions in its own first draft, or ask it to interview you with 3 clarifying questions first.',
            resources: [
              makePdf(
                'res-ai-5-pdf',
                'Iterative Critique & Reasoning Prompts (PDF)',
                'ManaLearn_AI_M5_Iteration_Notes.pdf',
                'Module 5 Study Notes: Multi-Turn Refinement\n\nPower Follow-Up Prompts:\n- "Before answering, ask me 3 clarifying questions."\n- "List 2 potential edge cases where this formula could fail."\n- "Simplify this explanation for a first-time learner."'
              ),
            ],
          },
        ],
      },
      {
        id: 'ai-m6',
        title: 'Module 6: Capstone — Personalised Prompt Playbook',
        levelStage: 'Advanced',
        moduleSummary: 'Create a reusable 5-prompt library tailored to your study or workplace goals.',
        lessons: [
          {
            id: 'ai-m6-l1',
            title: 'Capstone: Build & Test a 5-Template Prompt Library',
            durationMinutes: 30,
            type: 'project',
            videoTitle: 'Prompt Library Capstone Review',
            videoDurationMinutes: 15,
            videoStatus: 'coming-soon',
            content:
              'Author and test 5 reusable R-C-T-F prompt templates across study summarisation, spreadsheet debugging, email drafting, code review, and quiz creation using ManaLearn AI Learning Assistant.',
            resources: [
              makePdf(
                'res-ai-6-pdf',
                'Prompt Playbook Capstone Brief (PDF)',
                'ManaLearn_AI_M6_Capstone.pdf',
                'Module 6 Study Notes: Prompt Playbook\n\nRequired 5 Templates:\n1. Concept Simplifier\n2. Formula/Code Debugger\n3. Document Outliner\n4. Practice Quiz Generator\n5. Fact-Verification Reviewer'
              ),
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // AI & EMERGING TECH — INTERMEDIATE: AI FOR PRODUCTIVITY & CODING (6 MODULES)
  // =========================================================================
  {
    id: 'ai-productivity-coding',
    title: 'AI Tools for Education, Productivity & Assisted Coding',
    category: 'AI and Emerging Technology',
    level: 'intermediate',
    description:
      'Put Generative AI to daily practical work: accelerate lesson study plans, automate Office documents and spreadsheets, and pair-program responsibly with AI debugging assistants.',
    durationHours: 14,
    instructorId: 'inst-kwame',
    instructorName: 'Kwame Osei',
    thumbnail: ASSETS.aiThumb,
    objectives: [
      'Build personalised study guides, flashcards, and Socratic tutoring loops',
      'Use AI assistants to draft Excel formulas, reports, and presentation outlines',
      'Pair-program safely with AI for debugging, refactoring, and writing tests',
      'Evaluate multimodal workflows combining screenshots, CSVs, and voice input',
    ],
    topics: ['AI Tools for Education', 'AI Tools for Productivity', 'AI-assisted Programming', 'Prompt Engineering'],
    published: true,
    modules: [
      {
        id: 'aip-m1',
        title: 'Module 1: AI for Active Learning & Study Acceleration',
        levelStage: 'Beginner',
        moduleSummary: 'Turn AI into a patient Socratic tutor instead of a shortcut.',
        lessons: [
          {
            id: 'aip-m1-l1',
            title: 'Socratic Study Prompts, Analogies & Spaced Practice Quizzes',
            durationMinutes: 22,
            type: 'interactive',
            videoTitle: 'Learning Faster Without Skipping Understanding',
            videoDurationMinutes: 13,
            videoStatus: 'coming-soon',
            content:
              'Never ask AI to simply do your homework—ask it to quiz you, give progressive hints, or explain concepts with everyday analogies. Active recall doubles retention.',
            resources: [
              makePdf(
                'res-aip-1-pdf',
                'AI Study & Active Recall Playbook (PDF)',
                'ManaLearn_AI_Prod_M1_Study.pdf',
                'Module 1 Study Notes: AI in Education\n\nSocratic Tutor Prompt:\n"Quiz me one question at a time on Excel VLOOKUP. Wait for my reply before grading and only give a hint if I get stuck."'
              ),
            ],
          },
        ],
      },
      {
        id: 'aip-m2',
        title: 'Module 2: AI Copilot Workflows for Excel, Word & Slides',
        levelStage: 'Intermediate',
        moduleSummary: 'Generate clean formulas, executive summaries, and storyboard outlines fast.',
        lessons: [
          {
            id: 'aip-m2-l1',
            title: 'Drafting Complex Formulas, Reports & Presentation Storyboards',
            durationMinutes: 25,
            type: 'text',
            videoTitle: 'Pairing ManaLearn AI with Microsoft Office Tasks',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Describe your spreadsheet column letters accurately ("Column A has Dates, Column D has Revenue") so AI produces exact copy-ready XLOOKUP or SUMIFS formulas you can verify immediately in Excel Lab.',
            resources: [
              makePdf(
                'res-aip-2-pdf',
                'AI + Microsoft Office Productivity Guide (PDF)',
                'ManaLearn_AI_Prod_M2_Office.pdf',
                'Module 2 Study Notes: Office Productivity\n\nPro Tip:\nAlways share column headers + 2 sample rows (with fake numbers) when asking AI to write Excel formulas or VBA macros.'
              ),
            ],
          },
        ],
      },
      {
        id: 'aip-m3',
        title: 'Module 3: AI-Assisted Programming & Debugging',
        levelStage: 'Intermediate',
        moduleSummary: 'Use AI to trace errors, write unit tests, and explain unfamiliar codebases.',
        lessons: [
          {
            id: 'aip-m3-l1',
            title: 'Debugging Stack Traces, Refactoring & Test Generation',
            durationMinutes: 28,
            type: 'interactive',
            videoTitle: 'Pair Programming Effectively Inside CodeLab',
            videoDurationMinutes: 16,
            videoStatus: 'coming-soon',
            content:
              'When debugging code with AI, always provide three things: (1) the relevant snippet, (2) the exact error message/traceback, and (3) what you expected to happen. Never deploy AI-written code you cannot explain line-by-line.',
            resources: [
              makePdf(
                'res-aip-3-pdf',
                'AI-Assisted Coding & Debugging Notes (PDF)',
                'ManaLearn_AI_Prod_M3_Coding.pdf',
                'Module 3 Study Notes: AI Pair Programming\n\nCode Review Checklist:\n1. Check boundary cases (empty arrays, null/undefined, divide-by-zero).\n2. Verify library methods actually exist (models sometimes invent deprecated flags).\n3. Run the code in CodeLab or tests before shipping.'
              ),
            ],
          },
        ],
      },
      {
        id: 'aip-m4',
        title: 'Module 4: Multimodal AI — Working with Code Files & Screenshots',
        levelStage: 'Intermediate',
        moduleSummary: 'Attach CSVs, logs, and UI screenshots to troubleshoot issues visually.',
        lessons: [
          {
            id: 'aip-m4-l1',
            title: 'Analyzing CSV Samples & Error Screenshots Safely',
            durationMinutes: 22,
            type: 'text',
            videoTitle: 'Multimodal Troubleshooting with Attachments',
            videoDurationMinutes: 13,
            videoStatus: 'coming-soon',
            content:
              'Modern multimodal assistants can inspect error screenshots, CSV headers, and HTML snippets directly—cutting troubleshooting time dramatically.',
            resources: [
              makePdf(
                'res-aip-4-pdf',
                'Multimodal AI Workflows Study Notes (PDF)',
                'ManaLearn_AI_Prod_M4_Multimodal.pdf',
                'Module 4 Study Notes: Multimodal Prompts\n\nBest Uses:\n- Upload a cropped error dialog screenshot instead of retyping 20 lines.\n- Paste 5 sample CSV rows to ask for SQL schema or Python parsing code.'
              ),
            ],
          },
        ],
      },
      {
        id: 'aip-m5',
        title: 'Module 5: Voice-First Learning & Accessibility Workflows',
        levelStage: 'Advanced',
        moduleSummary: 'Combine speech commands and spoken explanations for hands-free study.',
        lessons: [
          {
            id: 'aip-m5-l1',
            title: 'Voice Tutoring, Audio Summaries & Inclusive Design',
            durationMinutes: 20,
            type: 'text',
            videoTitle: 'Learning Hands-Free with ManaLearn Voice',
            videoDurationMinutes: 12,
            videoStatus: 'coming-soon',
            content:
              'Voice-driven AI opens digital education to auditory learners, multitaskers, and learners with visual or motor accessibility preferences. Keep spoken prompts concise and crisp.',
            resources: [
              makePdf(
                'res-aip-5-pdf',
                'Voice Learning & Accessibility Guide (PDF)',
                'ManaLearn_AI_Prod_M5_Voice.pdf',
                'Module 5 Study Notes: Voice AI\n\nSharp Voice Patterns:\n- Direct navigation: "Next lesson", "Open my Excel course"\n- Audio control: "Slow down", "Repeat that explanation"\n- Concept queries: "Explain XLOOKUP simply"'
              ),
            ],
          },
        ],
      },
      {
        id: 'aip-m6',
        title: 'Module 6: Capstone — End-to-End AI Workflow Automation',
        levelStage: 'Advanced',
        moduleSummary: 'Document and run a complete multi-tool workflow spanning Research, Office, and Code.',
        lessons: [
          {
            id: 'aip-m6-l1',
            title: 'Capstone: Integrated AI Study & Productivity Pipeline',
            durationMinutes: 32,
            type: 'project',
            videoTitle: 'Productivity Capstone Demonstration',
            videoDurationMinutes: 16,
            videoStatus: 'coming-soon',
            content:
              'Combine ManaLearn AI Chat, Office Labs, and CodeLab to take a raw CSV dataset from cleaning formulas and a Python summary script to an executive 3-point summary brief.',
            resources: [
              makePdf(
                'res-aip-6-pdf',
                'AI Productivity Capstone Specification (PDF)',
                'ManaLearn_AI_Prod_M6_Capstone.pdf',
                'Module 6 Capstone Brief:\nDeliverables:\n1. Cleaned dataset analysis\n2. Verified Python or Excel formula snippet\n3. Concise executive summary checked for accuracy'
              ),
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // AI & EMERGING TECH — ADVANCED: DATA SCIENCE, ML, ROBOTICS & IOT (6 MODULES)
  // =========================================================================
  {
    id: 'emerging-tech-ml-iot',
    title: 'Data Science, Machine Learning, Robotics & IoT',
    category: 'AI and Emerging Technology',
    level: 'advanced',
    description:
      'Explore exploratory data science pipelines, supervised and unsupervised machine learning, model evaluation, connected Internet of Things sensors, and autonomous robotics architecture.',
    durationHours: 18,
    instructorId: 'inst-kwame',
    instructorName: 'Kwame Osei',
    thumbnail: ASSETS.aiThumb,
    objectives: [
      'Clean, explore, and engineer features in Data Science pipelines',
      'Distinguish regression, classification, and clustering ML workflows',
      'Evaluate model accuracy cleanly without data leakage or overfitting',
      'Design connected IoT telemetry loops and sensor-actuator robotics systems',
    ],
    topics: ['Data Science Fundamentals', 'Introduction to Machine Learning', 'Robotics', 'Internet of Things'],
    published: true,
    modules: [
      {
        id: 'ml-m1',
        title: 'Module 1: Data Science Fundamentals & Exploratory Analysis',
        levelStage: 'Beginner',
        moduleSummary: 'Understand the data science lifecycle from raw collection to EDA visuals.',
        lessons: [
          {
            id: 'ml-m1-l1',
            title: 'Data Collection, Missing Values & Exploratory Statistics',
            durationMinutes: 26,
            type: 'video',
            videoTitle: 'The 80/20 Rule of Data Cleaning & EDA',
            videoDurationMinutes: 15,
            videoStatus: 'coming-soon',
            content:
              'Garbage in, garbage out. Before training any algorithm, data scientists inspect distributions, handle missing or duplicate values, detect outliers, and compute mean, median, and standard deviation.',
            resources: [
              makePdf(
                'res-ml-1-pdf',
                'Data Science Lifecycle & EDA Study Notes (PDF)',
                'ManaLearn_ML_M1_DataScience.pdf',
                'Module 1 Study Notes: Data Science\n\n5 Stages:\n1. Problem Framing\n2. Data Ingestion & Cleaning\n3. Exploratory Data Analysis (EDA)\n4. Modeling & Validation\n5. Deployment & Monitoring'
              ),
            ],
          },
        ],
      },
      {
        id: 'ml-m2',
        title: 'Module 2: Supervised Machine Learning — Regression & Classification',
        levelStage: 'Intermediate',
        moduleSummary: 'Predict continuous numbers and discrete categories using labelled training sets.',
        lessons: [
          {
            id: 'ml-m2-l1',
            title: 'Train/Test Splits, Linear Regression & Decision Trees',
            durationMinutes: 28,
            type: 'text',
            videoTitle: 'Supervised ML: Predicting Values & Categories',
            videoDurationMinutes: 16,
            videoStatus: 'coming-soon',
            content:
              'Supervised Machine Learning learns from labelled examples (Features X -> Target y).\n\n• Regression predicts continuous values (e.g., house price, energy load).\n• Classification predicts categories (e.g., spam vs legitimate, pass vs risk).\nAlways split data into Train and unseen Test sets before measuring accuracy!',
            resources: [
              makePdf(
                'res-ml-2-pdf',
                'Supervised Learning & Model Splits (PDF)',
                'ManaLearn_ML_M2_Supervised.pdf',
                'Module 2 Study Notes: Supervised ML\n\nPreventing Overfitting:\nIf a model memorises training rows (99% train score, 55% test score), it failed to generalise. Always hold out an unseen 20% test set.'
              ),
            ],
          },
        ],
      },
      {
        id: 'ml-m3',
        title: 'Module 3: Unsupervised Learning & Neural Network Foundations',
        levelStage: 'Intermediate',
        moduleSummary: 'Discover hidden customer segments with K-Means clustering and understand neural layers.',
        lessons: [
          {
            id: 'ml-m3-l1',
            title: 'K-Means Clustering, Dimensionality & Neural Perceptrons',
            durationMinutes: 26,
            type: 'interactive',
            videoTitle: 'How Clustering & Deep Neural Layers Learn Features',
            videoDurationMinutes: 15,
            videoStatus: 'coming-soon',
            content:
              'Unsupervised Learning finds structure without pre-existing labels—such as grouping learners by study habits using K-Means Clustering.\n\nDeep Neural Networks stack weighted linear layers + non-linear activations to learn vision, audio, and language representations.',
            resources: [
              makePdf(
                'res-ml-3-pdf',
                'Clustering & Neural Foundations Notes (PDF)',
                'ManaLearn_ML_M3_Unsupervised_NN.pdf',
                'Module 3 Study Notes: Unsupervised & Neural Nets\n\nKey Concepts:\n- Clustering: Groups similar unlabelled items by distance.\n- Neural Layer: Output = Activation(Weights * Inputs + Bias).'
              ),
            ],
          },
        ],
      },
      {
        id: 'ml-m4',
        title: 'Module 4: Internet of Things (IoT) & Edge Telemetry',
        levelStage: 'Advanced',
        moduleSummary: 'Connect physical sensors over MQTT/HTTP to cloud dashboards and predictive alerts.',
        lessons: [
          {
            id: 'ml-m4-l1',
            title: 'Sensors, Microcontrollers, MQTT & Edge-to-Cloud Pipelines',
            durationMinutes: 28,
            type: 'text',
            videoTitle: 'IoT Architecture: From Physical Sensor to Cloud Dashboard',
            videoDurationMinutes: 16,
            videoStatus: 'coming-soon',
            content:
              'In Internet of Things (IoT) systems, physical sensors capture temperature, humidity, motion, or power telemetry. Microcontrollers (like ESP32) filter noisy readings at the edge and publish lightweight JSON packets over MQTT or HTTPS to cloud storage.',
            resources: [
              makePdf(
                'res-ml-4-pdf',
                'IoT Architecture & Telemetry Notes (PDF)',
                'ManaLearn_ML_M4_IoT_Notes.pdf',
                'Module 4 Study Notes: IoT Systems\n\n4 IoT Layers:\n1. Perception (Sensors & Actuators)\n2. Network (Wi-Fi, LoRaWAN, Cellular, MQTT)\n3. Processing (Edge rules & Cloud ML)\n4. Application (Monitoring dashboards & alerts)'
              ),
            ],
          },
        ],
      },
      {
        id: 'ml-m5',
        title: 'Module 5: Robotics Architecture — Sense, Plan & Act',
        levelStage: 'Advanced',
        moduleSummary: 'Understand feedback control loops, computer vision, and safe autonomous actuation.',
        lessons: [
          {
            id: 'ml-m5-l1',
            title: 'Perception, Path Planning & Closed-Loop Actuator Control',
            durationMinutes: 28,
            type: 'text',
            videoTitle: 'How Autonomous Robots Navigate Physical Environments',
            videoDurationMinutes: 16,
            videoStatus: 'coming-soon',
            content:
              'Modern robotics combines mechanical actuators (motors, servos, grippers) with a continuous Sense -> Plan -> Act feedback loop.\n\nLiDAR, cameras, and ultrasonic sensors build an environment map, path-planning algorithms compute collision-free trajectories, and PID controllers smooth motor motion.',
            resources: [
              makePdf(
                'res-ml-5-pdf',
                'Robotics Sense-Plan-Act Study Guide (PDF)',
                'ManaLearn_ML_M5_Robotics_Notes.pdf',
                'Module 5 Study Notes: Robotics\n\nControl Loops:\n- Open-loop: Sends blind timed motor commands (drifts easily).\n- Closed-loop (PID): Continuously compares sensor feedback against target position to stay accurate.'
              ),
            ],
          },
        ],
      },
      {
        id: 'ml-m6',
        title: 'Module 6: Capstone — Smart Campus IoT + ML Anomaly Design',
        levelStage: 'Advanced',
        moduleSummary: 'Architect an end-to-end smart sensor monitoring and predictive ML pipeline.',
        lessons: [
          {
            id: 'ml-m6-l1',
            title: 'Capstone: Predictive Energy & Lab Climate System Design',
            durationMinutes: 35,
            type: 'project',
            videoTitle: 'Smart Campus Emerging Tech Capstone Overview',
            videoDurationMinutes: 18,
            videoStatus: 'coming-soon',
            content:
              'Design an architecture blueprint combining IoT temperature/power sensors, clean edge telemetry payloads, an anomaly-detection ML model, and automated alert triggers for a smart school computer lab.',
            resources: [
              makePdf(
                'res-ml-6-pdf',
                'Emerging Tech Capstone Architecture Brief (PDF)',
                'ManaLearn_ML_M6_Capstone.pdf',
                'Module 6 Study Notes: Emerging Tech Capstone\n\nBlueprint Sections:\n1. Sensor & Microcontroller selection + security\n2. Telemetry schema (JSON timestamp, device_id, readings)\n3. ML evaluation metric (Precision/Recall for anomalies)'
              ),
            ],
          },
        ],
      },
    ],
  },
];
