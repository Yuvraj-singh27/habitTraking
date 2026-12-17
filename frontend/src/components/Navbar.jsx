import { NavLink } from 'react-router-dom';
import { Compass, Home, ListChecks, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium transition ${
      isActive
        ? 'bg-indigo-600 text-white shadow-xs'
        : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/90 bg-white/90 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <NavLink to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-xs">
            <Compass className="w-4 h-4" />
          </div>
          <span className="font-bold text-base sm:text-lg tracking-tight text-zinc-900">
            Habit<span className="text-indigo-600">Traking</span>
          </span>
        </NavLink>

        {/* Core Navigation */}
        <nav className="flex items-center gap-1 sm:gap-1.5 bg-zinc-100/80 p-1 rounded-full border border-zinc-200/70">
          <NavLink to="/" end className={linkClass}>
            <Home className="w-4 h-4" />
            <span>Home</span>
          </NavLink>
          <NavLink to="/habits" className={linkClass}>
            <ListChecks className="w-4 h-4" />
            <span>Habits</span>
          </NavLink>
        </nav>

        {/* User & Logout */}
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden md:inline text-xs font-medium text-zinc-500">
            {user?.name}
          </span>
          <button
            type="button"
            onClick={logout}
            title="Logout"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium text-zinc-600 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
