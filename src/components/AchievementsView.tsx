import React from 'react';
import { Award, Flame, Trophy } from 'lucide-react';
import { useLms } from '../context/LmsContext';

export const AchievementsView: React.FC = () => {
  const { profile, badges, leaderboard } = useLms();

  const xp = profile?.xp || 0;
  const level = profile?.level || 1;
  const xpIntoLevel = xp % 250;
  const xpProgress = Math.round((xpIntoLevel / 250) * 100);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Achievements, Milestones & Progress
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Steady, meaningful milestones celebrating practical skill mastery.
        </p>
      </div>

      {/* Level & Challenge Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500">Current Level</div>
              <div className="font-display text-2xl font-bold tabular-nums">
                Level {level} · {xp} XP
              </div>
            </div>
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-amber-600 tabular-nums">
              <Flame className="w-5 h-5" />
              <span>{profile?.streakDays || 1}-Day Streak</span>
            </div>
          </div>

          <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-700 dark:bg-blue-500 rounded-full transition-all"
              style={{ width: `${xpProgress}%` }}
            />
          </div>
          <div className="text-xs text-slate-500 tabular-nums">
            {250 - xpIntoLevel} XP needed to reach Level {level + 1}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="font-display font-bold text-base">Weekly Challenge</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Complete 2 lessons and practice 1 formula or code exercise this week to earn +150 bonus XP.
          </p>
          <div className="text-xs text-blue-700 dark:text-blue-400 font-semibold">
            Active Challenge · All Tracks
          </div>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Skill Badges ({badges.filter((b) => b.earned).length} of {badges.length} Earned)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`border rounded-xl p-5 flex flex-col justify-between ${
                b.earned
                  ? 'bg-white dark:bg-slate-900 border-blue-600'
                  : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-75'
              }`}
            >
              <div>
                <Award
                  className={`w-6 h-6 mb-3 ${
                    b.earned ? 'text-blue-700 dark:text-blue-400' : 'text-slate-400'
                  }`}
                />
                <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white mb-1">
                  {b.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mb-3">
                  {b.description}
                </p>
              </div>
              <div className="text-xs font-semibold tabular-nums">
                {b.earned ? (
                  <span className="text-emerald-600 dark:text-emerald-400">Unlocked</span>
                ) : (
                  <span className="text-slate-500">{b.requirement} · +{b.xpReward} XP</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Community Leaderboard (Non-PII Public Profiles) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-5 h-5 text-amber-600" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Learner Leaderboard
          </h2>
        </div>

        {leaderboard.length === 0 ? (
          <p className="text-sm text-slate-500">Sign in and complete lessons to appear on the learner leaderboard.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <tr>
                  <th className="py-2 pr-4">Rank</th>
                  <th className="py-2 pr-4">Learner</th>
                  <th className="py-2 pr-4">Level</th>
                  <th className="py-2 text-right">Total XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {leaderboard.map((entry, idx) => (
                  <tr key={entry.uid}>
                    <td className="py-2.5 pr-4 font-mono tabular-nums font-semibold">#{idx + 1}</td>
                    <td className="py-2.5 pr-4 font-medium">{entry.displayName}</td>
                    <td className="py-2.5 pr-4 tabular-nums">Level {entry.level}</td>
                    <td className="py-2.5 text-right font-mono tabular-nums font-semibold text-blue-700 dark:text-blue-400">
                      {entry.xp} XP
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
