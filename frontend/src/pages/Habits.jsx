import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  CheckCircle2,
  Circle,
  PauseCircle,
  Archive,
  RotateCcw,
  BarChart2,
  X,
} from 'lucide-react';
import api from '../api/axios';

const CATEGORIES = [
  'Coding',
  'Fitness',
  'Health',
  'Learning',
  'Mindfulness',
  'Productivity',
  'Other',
];

const EMPTY_FORM = {
  title: '',
  category: 'Coding',
  what: '',
  why: '',
  goal: '',
};

export default function Habits() {
  const [activeHabits, setActiveHabits] = useState([]);
  const [historyHabits, setHistoryHabits] = useState([]);
  const [tab, setTab] = useState('active');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadHabits = async () => {
    try {
      setError('');
      const { data } = await api.get('/habits');
      setActiveHabits(data.activeHabits || []);
      setHistoryHabits(data.historyHabits || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch habits');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHabits();
  }, []);

  const handleCreateHabit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/habits', form);
      setForm(EMPTY_FORM);
      setShowModal(false);
      await loadHabits();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create habit');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (habitId) => {
    try {
      await api.post(`/habits/${habitId}/toggle`, {});
      await loadHabits();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to toggle habit');
    }
  };

  const handleStatusChange = async (habitId, status) => {
    try {
      await api.patch(`/habits/${habitId}/status`, { status });
      await loadHabits();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update habit status');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
            Habits &amp; Intentions
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            Every habit includes What, Why, and Goal. Stopping or removing keeps full history.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2.5 text-sm transition cursor-pointer w-full sm:w-auto shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>New Habit</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="inline-flex gap-1.5 bg-white p-1.5 rounded-2xl border border-zinc-200/90 shadow-2xs">
        <button
          type="button"
          onClick={() => setTab('active')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
            tab === 'active'
              ? 'bg-indigo-600 text-white'
              : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
          }`}
        >
          Active ({activeHabits.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('history')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
            tab === 'history'
              ? 'bg-indigo-600 text-white'
              : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
          }`}
        >
          Paused / History ({historyHabits.length})
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-zinc-500">Loading habits...</p>
      ) : tab === 'active' ? (
        activeHabits.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center">
            <p className="text-zinc-800 font-semibold">No active habits yet</p>
            <p className="text-sm text-zinc-500 mt-1">
              Click &ldquo;New Habit&rdquo; to define What, Why, and Goal.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {activeHabits.map((habit) => (
              <div
                key={habit._id}
                className="rounded-2xl border border-zinc-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                        {habit.category}
                      </span>
                      <span className="text-xs text-zinc-400">Started {habit.startDate}</span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-bold text-zinc-900 mt-1.5">
                      {habit.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleToggle(habit._id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        habit.stats?.doneToday
                          ? 'bg-teal-50 text-teal-700 border border-teal-200'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                      }`}
                    >
                      {habit.stats?.doneToday ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-teal-600" />
                          <span>Completed Today</span>
                        </>
                      ) : (
                        <>
                          <Circle className="w-4 h-4" />
                          <span>Check In Today</span>
                        </>
                      )}
                    </button>

                    <Link
                      to={`/habits/${habit._id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 text-zinc-800 transition"
                    >
                      <BarChart2 className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Detail Report</span>
                    </Link>
                  </div>
                </div>

                {/* What / Why / Goal */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#FAF9F6] rounded-xl p-4 border border-zinc-200/70 text-xs sm:text-sm">
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-0.5">
                      What
                    </span>
                    <p className="text-zinc-700">{habit.what}</p>
                  </div>
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-0.5">
                      Why
                    </span>
                    <p className="text-zinc-700">{habit.why}</p>
                  </div>
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-indigo-600 mb-0.5">
                      Goal
                    </span>
                    <p className="text-zinc-900 font-semibold">{habit.goal}</p>
                  </div>
                </div>

                {/* Stats + Status Controls */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-3 border-t border-zinc-100">
                  <div className="flex items-center gap-4 text-xs text-zinc-600">
                    <span>
                      Fulfillment:{' '}
                      <strong className="text-indigo-600">
                        {habit.stats?.completionPercentage ?? 0}%
                      </strong>
                    </span>
                    <span>
                      Streak:{' '}
                      <strong className="text-amber-600">
                        {habit.stats?.currentStreak ?? 0}d
                      </strong>
                    </span>
                    <span>
                      Best: <strong className="text-zinc-900">{habit.stats?.maxStreak ?? 0}d</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => handleStatusChange(habit._id, 'paused')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-amber-50 text-zinc-700 hover:text-amber-700 font-medium transition cursor-pointer"
                    >
                      <PauseCircle className="w-3.5 h-3.5" />
                      <span>Stop / Pause</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusChange(habit._id, 'archived')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-rose-50 text-zinc-700 hover:text-rose-700 font-medium transition cursor-pointer"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      <span>Remove from Active</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : historyHabits.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center">
          <p className="text-sm text-zinc-500">
            No paused or removed habits yet. Your history stays safe whenever you stop a habit.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {historyHabits.map((habit) => (
            <div
              key={habit._id}
              className="rounded-2xl border border-zinc-200/90 bg-white p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-2xs"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-700">
                    {habit.status}
                  </span>
                  <span className="text-xs text-zinc-500">
                    {habit.stats?.completedCount ?? 0} days completed •{' '}
                    {habit.stats?.completionPercentage ?? 0}% overall
                  </span>
                </div>
                <h3 className="text-base font-bold text-zinc-900 mt-1">{habit.title}</h3>
                <p className="text-xs text-zinc-500 mt-0.5">Goal: {habit.goal}</p>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to={`/habits/${habit._id}`}
                  className="px-3.5 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-semibold text-zinc-800 transition"
                >
                  View History Report
                </Link>
                <button
                  type="button"
                  onClick={() => handleStatusChange(habit._id, 'active')}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 text-xs font-semibold transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Continue Habit</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Habit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl my-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-zinc-900">Create New Habit</h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateHabit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                    Habit Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g., Coding 2 Hours or Running"
                    className="w-full rounded-xl bg-[#FAF9F6] border border-zinc-200 px-3.5 py-2 text-sm text-zinc-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl bg-[#FAF9F6] border border-zinc-200 px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                  What — Exact action you will take *
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.what}
                  onChange={(e) => setForm({ ...form, what: e.target.value })}
                  placeholder="e.g., Practice DSA problems and MERN stack for 2 focused hours"
                  className="w-full rounded-xl bg-[#FAF9F6] border border-zinc-200 px-3.5 py-2 text-sm text-zinc-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                  Why — Why this habit matters *
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.why}
                  onChange={(e) => setForm({ ...form, why: e.target.value })}
                  placeholder="e.g., Builds steady engineering skill and real daily momentum"
                  className="w-full rounded-xl bg-[#FAF9F6] border border-zinc-200 px-3.5 py-2 text-sm text-zinc-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                  Goal — Concrete target *
                </label>
                <input
                  type="text"
                  required
                  value={form.goal}
                  onChange={(e) => setForm({ ...form, goal: e.target.value })}
                  placeholder="e.g., Complete 25 days this month / Run 50 km"
                  className="w-full rounded-xl bg-[#FAF9F6] border border-zinc-200 px-3.5 py-2 text-sm text-zinc-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-sm cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Habit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
