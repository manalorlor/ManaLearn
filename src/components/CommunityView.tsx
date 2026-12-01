import React, { useState } from 'react';
import { Megaphone, MessageSquare, Send, Trash2 } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { DiscussionReply } from '../types/lms';

export const CommunityView: React.FC = () => {
  const {
    discussions,
    announcements,
    courses,
    createDiscussionPost,
    addDiscussionReply,
    loadDiscussionReplies,
    deleteDiscussionPost,
    firebaseUser,
    authReady,
    openAuthModal,
    profile,
    activeRoleView,
    showToast,
  } = useLms();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('Q&A Help');
  const [courseId, setCourseId] = useState('excel-beginners');
  const [filterCat, setFilterCat] = useState('All');

  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [repliesMap, setRepliesMap] = useState<Record<string, DiscussionReply[]>>({});
  const [replyText, setReplyText] = useState('');

  const canModerate = profile?.role === 'admin' || profile?.role === 'instructor' || activeRoleView !== 'student';

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) {
      if (authReady) openAuthModal('signup');
      return;
    }
    if (!title.trim() || !body.trim()) {
      showToast('error', 'Missing Fields', 'Please enter a thread title and description.');
      return;
    }
    try {
      await createDiscussionPost(courseId, title.trim(), body.trim(), category);
      setTitle('');
      setBody('');
    } catch {
      // error toast handled in LmsContext
    }
  };

  const toggleExpandPost = async (postId: string) => {
    if (expandedPostId === postId) {
      setExpandedPostId(null);
      return;
    }
    setExpandedPostId(postId);
    try {
      const loaded = await loadDiscussionReplies(postId);
      setRepliesMap((prev) => ({ ...prev, [postId]: loaded }));
    } catch {
      // error toast handled in LmsContext
    }
  };

  const handleReply = async (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    if (!firebaseUser) {
      if (authReady) openAuthModal('signup');
      return;
    }
    if (!replyText.trim()) {
      showToast('error', 'Empty Reply', 'Please write a reply before posting.');
      return;
    }
    try {
      await addDiscussionReply(postId, replyText.trim());
      setReplyText('');
      const loaded = await loadDiscussionReplies(postId);
      setRepliesMap((prev) => ({ ...prev, [postId]: loaded }));
    } catch {
      // error toast handled in LmsContext
    }
  };

  const visiblePosts = discussions.filter(
    (d) => filterCat === 'All' || d.category === filterCat
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Learning Community & Study Groups
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Ask questions, share solutions, join peer study groups, and read instructor announcements.
        </p>
      </div>

      {/* Instructor Announcements */}
      {announcements.length > 0 && (
        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 font-display font-bold text-sm text-blue-900 dark:text-blue-200">
            <Megaphone className="w-4 h-4" />
            <span>Platform & Instructor Announcements</span>
          </div>
          <div className="space-y-2">
            {announcements.map((a) => (
              <div key={a.id} className="text-sm">
                <span className="font-semibold">{a.title}</span> — {a.body}{' '}
                <span className="text-xs text-slate-500">({a.authorName} · {a.createdAtLabel})</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* New Thread Form */}
        <form
          onSubmit={handleCreatePost}
          className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
        >
          <h2 className="font-display font-bold text-base">Start a Discussion</h2>
          <div>
            <label className="block text-xs font-medium mb-1">Course</label>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Topic Type</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              <option>Q&A Help</option>
              <option>Study Group</option>
              <option>Project Showcase</option>
              <option>Career Tips</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. How to combine IF and SUM?"
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Details</label>
            <textarea
              required
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Describe your question or share a helpful study tip..."
              className="w-full p-3 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
          {firebaseUser && (
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Posting as <span className="font-semibold text-slate-800 dark:text-slate-200">{profile?.displayName || firebaseUser.displayName || 'Learner'}</span>
            </div>
          )}
          <button
            type="submit"
            disabled={!authReady}
            className="w-full py-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold rounded-lg"
          >
            {!authReady ? 'Checking session...' : firebaseUser ? 'Post Thread' : 'Sign In to Post'}
          </button>
        </form>

        {/* Thread Feed */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            {['All', 'Q&A Help', 'Study Group', 'Project Showcase', 'Career Tips'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCat(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                  filterCat === cat
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {visiblePosts.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center">
              <MessageSquare className="w-7 h-7 text-slate-400 mx-auto mb-2" />
              <p className="text-sm text-slate-600 dark:text-slate-300">
                No discussion threads yet. Start the first peer conversation on the left!
              </p>
            </div>
          ) : (
            visiblePosts.map((post) => {
              const isExpanded = expandedPostId === post.id;
              const replies = repliesMap[post.id] || [];
              const courseTitle = courses.find((c) => c.id === post.courseId)?.title || post.courseId;

              return (
                <div
                  key={post.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {post.category} · {courseTitle} · {post.authorName} ({post.authorRole}) · {post.createdAtLabel}
                      </div>
                      <h3 className="font-display font-bold text-base text-slate-900 dark:text-white mt-1">
                        {post.title}
                      </h3>
                    </div>
                    {(canModerate || post.authorId === firebaseUser?.uid) && (
                      <button
                        onClick={() => void deleteDiscussionPost(post.id).catch(() => {})}
                        title="Delete post"
                        className="p-1.5 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">
                    {post.body}
                  </p>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <button
                      onClick={() => toggleExpandPost(post.id)}
                      className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline tabular-nums"
                    >
                      {isExpanded ? 'Hide Replies' : `View Replies (${post.repliesCount})`}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="pt-3 space-y-3 border-t border-slate-100 dark:border-slate-800">
                      {replies.map((r) => (
                        <div key={r.id} className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs space-y-1">
                          <div className="font-semibold">
                            {r.authorName} ({r.authorRole}) · {r.createdAtLabel}
                          </div>
                          <div className="text-slate-700 dark:text-slate-300">{r.body}</div>
                        </div>
                      ))}

                      <form onSubmit={(e) => handleReply(e, post.id)} className="flex gap-2">
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write a helpful reply..."
                          className="flex-1 px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-700 text-white text-xs font-semibold rounded-lg"
                        >
                          <Send className="w-3 h-3" />
                          <span>Reply</span>
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
