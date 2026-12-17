import { CheckCircle2, Flame } from 'lucide-react';

export default function App() {
  const sampleHabits = [
    { id: 1, title: 'Morning Hydration', streak: 5, doneToday: true },
    { id: 2, title: '60m Deep Practice', streak: 12, doneToday: false },
    { id: 3, title: 'Read 15 Pages', streak: 3, doneToday: false },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-emerald-400" />
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-emerald-400">
              HabitTraking
            </h1>
          </div>
          <span className="text-xs sm:text-sm text-slate-400">
            Daily Habit Tracker
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:py-8">
        <div className="mb-6">
          <h2 className="text-xl sm:text-2xl font-semibold">Today&apos;s Focus</h2>
          <p className="text-sm text-slate-400 mt-1">
            Responsive UI scaffold ready. Next step: connect backend API &amp; database.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sampleHabits.map((habit) => (
            <div
              key={habit.id}
              className="rounded-xl border border-slate-800 bg-slate-900 p-4 flex items-center justify-between"
            >
              <div>
                <h3 className="font-medium text-slate-100">{habit.title}</h3>
                <p className="text-xs text-emerald-400 mt-1">
                  {habit.streak} day streak
                </p>
              </div>
              <CheckCircle2
                className={`w-6 h-6 ${
                  habit.doneToday ? 'text-emerald-400' : 'text-slate-700'
                }`}
              />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
