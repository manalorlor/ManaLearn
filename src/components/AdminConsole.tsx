import React from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Shield, Users } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { CATEGORY_SUMMARIES } from '../data/curriculum';
import { UserRole } from '../types/lms';

const ENGAGEMENT_DATA = [
  { month: 'Jul', learners: 210, completions: 64 },
  { month: 'Aug', learners: 320, completions: 98 },
  { month: 'Sep', learners: 450, completions: 142 },
  { month: 'Oct', learners: 610, completions: 210 },
  { month: 'Nov', learners: 785, completions: 288 },
];

export const AdminConsole: React.FC<{ initialTab?: 'analytics' | 'users' }> = ({
  initialTab = 'analytics',
}) => {
  const { allUsersAdmin, courses, certificates, enrollments, assignUserRole } = useLms();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Administrator Platform Console
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Manage users, role permissions, courses, categories, certificates, and platform engagement.
        </p>
      </div>

      {/* Platform KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500">Registered Users</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">
            {allUsersAdmin.length || 1}
          </div>
          <div className="text-xs text-slate-500 mt-1">Live Firestore accounts</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500">Published Courses</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">
            {courses.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Across {CATEGORY_SUMMARIES.length} categories</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500">Active Enrolments</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">
            {enrollments.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Tracked in real time</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500">Issued Certificates</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">
            {certificates.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Publicly verifiable</div>
        </div>
      </div>

      {initialTab === 'analytics' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <h2 className="font-display font-bold text-base mb-1">Platform Growth & Completions</h2>
          <p className="text-xs text-slate-500 mb-4">Sample monthly learner engagement curve</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ENGAGEMENT_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip />
                <Area type="monotone" dataKey="learners" name="Active Learners" stroke="#1d4ed8" fill="#1d4ed8" fillOpacity={0.15} />
                <Area type="monotone" dataKey="completions" name="Course Completions" stroke="#059669" fill="#059669" fillOpacity={0.15} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* User & Role Management */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-700 dark:text-blue-400" />
          <h2 className="font-display font-bold text-lg">User & Role Access Management</h2>
        </div>

        {allUsersAdmin.length === 0 ? (
          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 text-sm text-slate-600 dark:text-slate-300 flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-700 shrink-0" />
            <span>Sign in with the administrator account to manage user roles and permissions.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <tr>
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Level</th>
                  <th className="py-2 pr-4">XP</th>
                  <th className="py-2">Assigned Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {allUsersAdmin.map((u) => (
                  <tr key={u.uid}>
                    <td className="py-3 pr-4 font-medium">{u.displayName}</td>
                    <td className="py-3 pr-4 text-slate-500 tabular-nums">Lv {u.level || 1}</td>
                    <td className="py-3 pr-4 tabular-nums">{u.xp} XP</td>
                    <td className="py-3">
                      <select
                        aria-label={`Role for ${u.displayName}`}
                        value={u.role}
                        onChange={(e) => void assignUserRole(u.uid, e.target.value as UserRole).catch(() => {})}
                        className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg capitalize"
                      >
                        <option value="student">Student</option>
                        <option value="instructor">Instructor</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Categories & Course Inventory */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="font-display font-bold text-lg">Course & Category Governance</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CATEGORY_SUMMARIES.map((cat) => {
            const count = courses.filter((c) => c.category === cat.category).length;
            return (
              <div key={cat.category} className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg">
                <div className="font-semibold text-sm">{cat.category}</div>
                <div className="text-xs text-slate-500 mt-1 tabular-nums">
                  {count} published course(s) · {cat.levelRange}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
