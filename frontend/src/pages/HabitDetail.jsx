import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  Flame,
  Trophy,
  Percent,
  Lightbulb,
  PauseCircle,
  Archive,
  RotateCcw,
} from 'lucide-react';
import api from '../api/axios';

export default function HabitDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchReport = async () => {
    try {
      setError('');
      const res = await api.get(`/habits/${id}/report`);
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load habit report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [id]);

  const handleToggleDate = async (dateStr) => {
    try {
      await api.post(`/habits/${id}/toggle`, { date: dateStr });
      await fetchReport();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update date');
    }
  };

  const handleStatusChange = async (status) => {
    try {
      await api.patch(`/habits/${id}/status`, { status });
      await fetchReport();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update status');
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10 text-zinc-500 text-sm">
        Generating habit analytics report...
      </div>
    );
  }

  if (!data?.habit) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-4">
        <p className="text-rose-600 text-sm">{error || 'Habit not found'}</p>
        <Link to="/habits" className="text-indigo-600 text-sm font-semibold hover:underline">
          ← Back to Habits
        </Link>
      </div>
    );
  }

  const { habit, report } = data;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <Link
            to="/habits"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-zinc-500 hover:text-indigo-600 mb-2 font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Habits</span>
          </Link>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
              {habit.title}
            </h1>
            <span className="text-xs font-semibold uppercase px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
              {habit.status}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {habit.status !== 'active' && (
            <button
              type="button"
              onClick={() => handleStatusChange('active')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Continue Habit</span>
            </button>
          )}
          {habit.status === 'active' && (
            <button
              type="button"
              onClick={() => handleStatusChange('paused')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50 text-zinc-700 hover:text-amber-700 border border-zinc-200 text-xs font-semibold cursor-pointer"
            >
              <PauseCircle className="w-3.5 h-3.5" />
              <span>Stop / Pause</span>
            </button>
          )}
          {habit.status !== 'archived' && (
            <button
              type="button"
              onClick={() => handleStatusChange('archived')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-rose-50 text-zinc-700 hover:text-rose-700 border border-zinc-200 text-xs font-semibold cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Remove from Active</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* What / Why / Goal Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            What
          </span>
          <p className="text-sm text-zinc-800 mt-1.5 leading-relaxed">{habit.what}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            Why
          </span>
          <p className="text-sm text-zinc-800 mt-1.5 leading-relaxed">{habit.why}</p>
        </div>
        <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-5 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
            Goal
          </span>
          <p className="text-sm text-zinc-900 font-semibold mt-1.5 leading-relaxed">{habit.goal}</p>
        </div>
      </section>

      {/* Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-zinc-200/90 bg-white p-4 sm:p-5 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
            <Flame className="w-4 h-4 text-amber-500" />
            <span>Current Streak</span>
          </div>
          <p className="text-2xl font-bold text-zinc-900 mt-1">{report.currentStreak} days</p>
        </div>

        <div className="rounded-2xl border border-zinc-200/90 bg-white p-4 sm:p-5 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
            <Trophy className="w-4 h-4 text-indigo-600" />
            <span>Max Streak</span>
          </div>
          <p className="text-2xl font-bold text-zinc-900 mt-1">{report.maxStreak} days</p>
        </div>

        <div className="rounded-2xl border border-zinc-200/90 bg-white p-4 sm:p-5 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
            <Percent className="w-4 h-4 text-teal-600" />
            <span>Fulfillment</span>
          </div>
          <p className="text-2xl font-bold text-indigo-600 mt-1">
            {report.completionPercentage}%
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/90 bg-white p-4 sm:p-5 shadow-2xs">
          <span className="text-xs font-medium text-zinc-500">Done vs Missed</span>
          <p className="text-lg font-bold text-zinc-900 mt-1">
            <span className="text-teal-700">{report.completedCount} done</span> •{' '}
            <span className="text-rose-600">{report.missedCount} missed</span>
          </p>
        </div>
      </section>

      {/* Weekday Graph + Pattern Insights */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl border border-zinc-200/90 bg-white p-5 sm:p-6 shadow-xs">
          <h2 className="text-base font-bold text-zinc-900 mb-1">
            Day-of-Week Completion Rate (%)
          </h2>
          <p className="text-xs text-zinc-500 mb-4">
            Visualizes which days of the week you complete this habit most consistently
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.weekdayBreakdown} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="day" stroke="#71717a" fontSize={12} />
                <YAxis domain={[0, 100]} unit="%" stroke="#71717a" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e4e4e7',
                    borderRadius: '0.75rem',
                    color: '#18181b',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="rate" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-zinc-900 font-bold text-base">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            <h2>Pattern Insights</h2>
          </div>
          <ul className="space-y-2.5">
            {report.insights.map((note, idx) => (
              <li
                key={idx}
                className="text-xs sm:text-sm text-zinc-700 bg-[#FAF9F6] border border-zinc-200/70 rounded-xl p-3 leading-relaxed"
              >
                {note}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Day-Wise History Grid */}
      <section className="rounded-2xl border border-zinc-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-zinc-900">Day-Wise History</h2>
            <p className="text-xs text-zinc-500">
              Tap any date tile to toggle completed or missed
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 text-teal-700">
              <span className="w-3 h-3 rounded-xs bg-teal-600 inline-block" /> Done
            </span>
            <span className="inline-flex items-center gap-1.5 text-zinc-500">
              <span className="w-3 h-3 rounded-xs bg-zinc-200 inline-block" /> Missed
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
          {report.dayWiseHistory.map((entry) => (
            <button
              type="button"
              key={entry.date}
              onClick={() => handleToggleDate(entry.date)}
              className={`rounded-xl p-2.5 text-left border transition cursor-pointer ${
                entry.completed
                  ? 'bg-teal-50 border-teal-300 text-teal-900'
                  : 'bg-[#FAF9F6] border-zinc-200 text-zinc-500 hover:border-zinc-300'
              }`}
            >
              <div className="text-[11px] font-semibold opacity-75">
                {entry.dayName.slice(0, 3)}
              </div>
              <div className="text-xs font-bold mt-0.5">{entry.date}</div>
              <div className="text-[11px] mt-1 font-semibold">
                {entry.completed ? 'Completed' : 'Missed'}
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
