import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, Circle, Flame, Plus, Sparkles, ArrowRight } from 'lucide-react';
import api from '../api/axios';

export default function Home() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const fetchDashboard = async () => {
    try {
      setError('');
      const res = await api.get('/habits/dashboard');
      setData(res.data);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleToggleToday = async (habitId) => {
    if (busyId) return;
    setBusyId(habitId);
    setError('');
    try {
      await api.post(`/habits/${habitId}/toggle`, {});
      await fetchDashboard();
    } catch (err) {
      console.error('Toggle error:', err);
      setError(
        err.response?.data?.message ||
          `Could not update check-in (status ${err.response?.status || 'network error'})`
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleAdoptSuggestion = async (suggestion) => {
    if (busyId) return;
    setBusyId(suggestion.title);
    setError('');
    try {
      await api.post('/habits', {
        title: suggestion.title,
        category: suggestion.category,
        what: suggestion.what,
        why: suggestion.why,
        goal: suggestion.goal,
      });
      await fetchDashboard();
    } catch (err) {
      console.error('Adopt suggestion error:', err);
      setError(err.response?.data?.message || 'Could not add suggested habit');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10 text-zinc-500 text-sm">
        Loading your daily fulfillment overview...
      </div>
    );
  }

  const graphData = data?.fulfillmentGraph || [];
  const progressList = data?.habitProgressList || [];
  const suggestions = data?.suggestions || [];

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            {data?.todayStr}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 mt-0.5">
            Daily Fulfillment Overview
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            Past 14-day fulfillment trend and completion progress across your chosen habits
          </p>
        </div>

        <Link
          to="/habits"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2.5 text-sm transition w-full sm:w-auto shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add / Manage Habits</span>
        </Link>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* 1. Overall Fulfillment Graph */}
      <section className="rounded-2xl border border-zinc-200/90 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-zinc-900">
              Past Fulfillment Graph
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500">
              Daily percentage of chosen habits completed over the last 14 days
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200/70">
            14-Day Trend
          </span>
        </div>

        <div className="h-60 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={graphData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="indigoFulfill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey="label" stroke="#71717a" fontSize={12} />
              <YAxis domain={[0, 100]} unit="%" stroke="#71717a" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#e4e4e7',
                  borderRadius: '0.75rem',
                  color: '#18181b',
                  fontSize: '12px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                }}
                formatter={(val, _name, item) => [
                  `${val}% (${item.payload.completed}/${item.payload.total} done)`,
                  'Fulfillment',
                ]}
              />
              <Area
                type="monotone"
                dataKey="percentage"
                stroke="#4f46e5"
                strokeWidth={2.5}
                fill="url(#indigoFulfill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* 2. Chosen Habits & Completion Lines */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-zinc-900">Chosen Habits Progress</h2>
          <span className="text-xs text-zinc-500">Completion since habit start</span>
        </div>

        {progressList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center">
            <p className="text-sm text-zinc-500">
              No active habits yet. Create one on the Habits page or pick a suggestion below.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {progressList.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-zinc-300 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 mb-1.5">
                      {item.category}
                    </span>
                    <h3 className="font-bold text-zinc-900 text-base sm:text-lg leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
                      Goal: {item.goal}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleToday(item.id)}
                    disabled={busyId === item.id}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${
                      item.doneToday
                        ? 'bg-teal-50 text-teal-700 border border-teal-200'
                        : 'bg-zinc-900 hover:bg-indigo-600 text-white'
                    }`}
                  >
                    {busyId === item.id ? (
                      <span>Updating...</span>
                    ) : item.doneToday ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-teal-600" />
                        <span>Done Today</span>
                      </>
                    ) : (
                      <>
                        <Circle className="w-4 h-4" />
                        <span>Mark Done</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Completion Line */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-zinc-500">
                      {item.completedCount} / {item.totalDays} days fulfilled
                    </span>
                    <span className="font-bold text-indigo-600">
                      {item.completionPercentage}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                      style={{ width: `${item.completionPercentage}%` }}
                    />
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-zinc-100 text-xs">
                  <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                    <Flame className="w-3.5 h-3.5" />
                    {item.currentStreak}d streak
                  </span>
                  <Link
                    to={`/habits/${item.id}`}
                    className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-semibold"
                  >
                    <span>Open Report</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Habit Suggestions */}
      {suggestions.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <h2 className="text-lg font-bold text-zinc-900">Suggested Habits</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {suggestions.map((sug) => (
              <div
                key={sug.title}
                className="rounded-2xl border border-zinc-200/80 bg-white/90 p-5 flex flex-col justify-between gap-4 shadow-2xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h3 className="font-bold text-zinc-900 text-sm sm:text-base">{sug.title}</h3>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
                      {sug.category}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 leading-relaxed">{sug.what}</p>
                  <p className="text-xs text-teal-700 font-medium mt-2">Goal: {sug.goal}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleAdoptSuggestion(sug)}
                  disabled={busyId === sug.title}
                  className="self-start inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200/80 hover:border-indigo-600 px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{busyId === sug.title ? 'Adding...' : 'Add Habit'}</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
