import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, BarChart3, Bot, Target, LogOut, User } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  const linkClass = ({ isActive }) => 
    `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
      isActive 
        ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30' 
        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
    }`;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#0b0f19]/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 shadow-lg shadow-indigo-500/20">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <span className="bg-gradient-to-r from-white via-slate-200 to-indigo-400 bg-clip-text text-lg font-bold tracking-tight text-transparent">
              FinVision <span className="text-indigo-400">AI</span>
            </span>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-2">
            <NavLink to="/" end className={linkClass}>
              <BarChart3 className="h-4 w-4" />
              Dashboard
            </NavLink>
            <NavLink to="/analytics" className={linkClass}>
              <TrendingUp className="h-4 w-4" />
              Analytics
            </NavLink>
            <NavLink to="/advisor" className={linkClass}>
              <Bot className="h-4 w-4" />
              AI Coach
            </NavLink>
            <NavLink to="/goals" className={linkClass}>
              <Target className="h-4 w-4" />
              Goals
            </NavLink>
          </div>

          {/* User Profile & Logout */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/40 border border-slate-700/30">
              <User className="h-4 w-4 text-indigo-400" />
              <span className="text-xs font-semibold text-slate-300">{user.name}</span>
            </div>
            <button 
              onClick={logout}
              className="flex items-center gap-2 rounded-lg border border-rose-500/20 px-3 py-1.5 text-xs font-medium text-rose-400 transition-all hover:bg-rose-500/10 hover:border-rose-500/40"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;
