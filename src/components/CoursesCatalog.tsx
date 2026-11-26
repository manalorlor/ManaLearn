import React, { useMemo, useState } from 'react';
import { BookOpen, Clock, Search } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { CourseCategory, DifficultyLevel } from '../types/lms';

const CATEGORIES: ('All' | CourseCategory)[] = [
  'All',
  'Microsoft Excel',
  'Microsoft Word',
  'Microsoft PowerPoint',
  'Programming and Coding',
  'Computer and Digital Skills',
  'AI and Emerging Technology',
];

const LEVELS: ('all' | DifficultyLevel)[] = ['all', 'beginner', 'intermediate', 'advanced'];

export const CoursesCatalog: React.FC<{ onlyEnrolled?: boolean }> = ({ onlyEnrolled = false }) => {
  const {
    courses,
    enrollments,
    enrollInCourse,
    globalSearch,
    setSelectedCourseId,
    setSelectedLessonId,
    setActiveView,
  } = useLms();

  const [selectedCategory, setSelectedCategory] = useState<'All' | CourseCategory>('All');
  const [selectedLevel, setSelectedLevel] = useState<'all' | DifficultyLevel>('all');
  const [localSearch, setLocalSearch] = useState('');

  const queryText = (localSearch || globalSearch).trim().toLowerCase();

  const filteredCourses = useMemo(() => {
    const levelOrder: Record<DifficultyLevel, number> = {
      beginner: 0,
      intermediate: 1,
      advanced: 2,
    };
    return courses
      .filter((c) => {
        if (onlyEnrolled && !enrollments.some((e) => e.courseId === c.id)) return false;
        if (selectedCategory !== 'All' && c.category !== selectedCategory) return false;
        if (selectedLevel !== 'all' && c.level !== selectedLevel) return false;
        if (queryText) {
          const hay = `${c.title} ${c.category} ${c.description} ${c.topics.join(' ')}`.toLowerCase();
          if (!hay.includes(queryText)) return false;
        }
        return true;
      })
      .sort((a, b) => levelOrder[a.level] - levelOrder[b.level]);
  }, [courses, enrollments, onlyEnrolled, selectedCategory, selectedLevel, queryText]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {onlyEnrolled ? 'My Learning Library' : 'Explore Courses'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            {onlyEnrolled
              ? 'Resume your active courses and track completion toward your certificates.'
              : 'Structured Beginner-to-Advanced tracks with 5–8 modules, downloadable PDF study notes, and video sections.'}
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Filter courses or topics..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>

      {/* Category & Level Segmented Controls */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Level:</span>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                onClick={() => setSelectedLevel(lvl)}
                className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                  selectedLevel === lvl
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {lvl === 'all' ? 'All Levels' : lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center">
          <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <h2 className="font-display font-bold text-slate-900 dark:text-white text-lg mb-1">
            {onlyEnrolled ? 'No enrolled courses yet' : 'No matching courses found'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
            {onlyEnrolled
              ? 'Explore our structured library and enrol in a course to start tracking progress.'
              : 'Try adjusting your category, level filter, or search term.'}
          </p>
          {onlyEnrolled && (
            <button
              onClick={() => setActiveView('explore')}
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg"
            >
              Explore Courses
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => {
            const enrollment = enrollments.find((e) => e.courseId === course.id);
            const lessonCount = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);

            return (
              <article
                key={course.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                      <span>{course.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="capitalize font-medium text-blue-700 dark:text-blue-400">{course.level}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-2">
                      {course.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3 mb-4">
                      {course.description}
                    </p>
                    <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {course.durationHours} hours
                        </span>
                        <span>{course.modules.length} modules · {lessonCount} lessons</span>
                      </div>
                      <div>PDF Study Notes · Video Sections (Coming Soon)</div>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-slate-100 dark:border-slate-800">
                  {enrollment ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                        <span>Progress</span>
                        <span className="font-semibold">{enrollment.progressPercent}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-700 dark:bg-blue-500 rounded-full"
                          style={{ width: `${enrollment.progressPercent}%` }}
                        />
                      </div>
                      <button
                        onClick={() => {
                          setSelectedCourseId(course.id);
                          setSelectedLessonId(enrollment.lastLessonId || course.modules[0].lessons[0].id);
                          setActiveView('course-player');
                        }}
                        className="w-full py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors"
                      >
                        {enrollment.status === 'completed' ? 'Review Course' : 'Continue Learning'}
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <button
                        onClick={() => {
                          setSelectedCourseId(course.id);
                          setSelectedLessonId(course.modules[0].lessons[0].id);
                          setActiveView('course-player');
                        }}
                        className="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400"
                      >
                        Preview Syllabus
                      </button>
                      <button
                        onClick={() => enrollInCourse(course.id)}
                        className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Enrol Now
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
