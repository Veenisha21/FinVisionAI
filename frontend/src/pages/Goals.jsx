import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Target, Plus, Trash2, Edit2, Check, AlertCircle, Calendar, Sparkles } from 'lucide-react';

const Goals = () => {
  const { authFetch } = useAuth();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create Goal Form State
  const [form, setForm] = useState({
    title: '',
    targetAmount: '',
    currentAmount: '',
    targetDate: ''
  });

  // Edit Goal Progress State
  const [editingId, setEditingId] = useState(null);
  const [editAmount, setEditAmount] = useState('');

  const fetchGoals = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await authFetch('/api/goals');
      const data = await res.json();
      if (res.ok) {
        setGoals(data);
      } else {
        setError(data.message || 'Failed to fetch financial goals');
      }
    } catch (err) {
      setError('Connection error updating goals database');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  // Submit Goal
  const handleSubmit = async (e) => {
    e.preventDefault();
    const { title, targetAmount, currentAmount, targetDate } = form;
    if (!title || !targetAmount || !targetDate) return;

    try {
      const res = await authFetch('/api/goals', {
        method: 'POST',
        body: JSON.stringify({
          title,
          targetAmount: parseFloat(targetAmount),
          currentAmount: currentAmount ? parseFloat(currentAmount) : 0,
          targetDate: new Date(targetDate)
        })
      });

      if (res.ok) {
        setForm({
          title: '',
          targetAmount: '',
          currentAmount: '',
          targetDate: ''
        });
        fetchGoals();
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to create goal');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Update Goal Progress Balance
  const handleUpdateProgress = async (id) => {
    if (!editAmount || isNaN(editAmount)) return;

    try {
      const res = await authFetch(`/api/goals/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ currentAmount: parseFloat(editAmount) })
      });

      if (res.ok) {
        setEditingId(null);
        setEditAmount('');
        fetchGoals();
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to update goal');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Goal
  const handleDelete = async (id) => {
    try {
      const res = await authFetch(`/api/goals/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchGoals();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && goals.length === 0) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0b0f19]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
      </div>
    );
  }

  const activeGoalsCount = goals.filter(g => g.status === 'active').length;
  const achievedGoalsCount = goals.filter(g => g.status === 'achieved').length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 fade-in">
      
      {/* Header Info */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Savings Targets Goals</h1>
          <p className="text-slate-400 mt-1">Configure and manage your long term financial milestones.</p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-500/15 border border-rose-500/30 px-4 py-3 text-sm text-rose-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Grid: Form & Targets list */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Create Goal Form */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Target className="h-5 w-5 text-indigo-400" />
              Configure Target Goal
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Goal Title</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({...form, title: e.target.value})}
                  placeholder="e.g., Tesla Downpayment, Emergency Fund"
                  className="w-full text-xs rounded-xl border border-slate-700 bg-slate-900/40 p-2.5 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Target Value ($)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={form.targetAmount}
                    onChange={(e) => setForm({...form, targetAmount: e.target.value})}
                    placeholder="10000"
                    className="w-full text-xs rounded-xl border border-slate-700 bg-slate-900/40 p-2.5 text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Starting Balance ($)</label>
                  <input
                    type="number"
                    value={form.currentAmount}
                    onChange={(e) => setForm({...form, currentAmount: e.target.value})}
                    placeholder="500"
                    className="w-full text-xs rounded-xl border border-slate-700 bg-slate-900/40 p-2.5 text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Target Completion Date</label>
                <input
                  type="date"
                  required
                  value={form.targetDate}
                  onChange={(e) => setForm({...form, targetDate: e.target.value})}
                  className="w-full text-xs rounded-xl border border-slate-700 bg-slate-900/40 p-2.5 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition shadow-lg shadow-indigo-500/10"
              >
                Create Financial Goal
              </button>
            </form>
          </div>

          {/* Quick stats box */}
          <div className="glass-panel rounded-2xl p-6 grid grid-cols-2 gap-4">
            <div className="text-center rounded-xl bg-slate-900/30 border border-slate-800 p-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Active Targets</span>
              <span className="text-2xl font-black text-indigo-400 mt-1 block">{activeGoalsCount}</span>
            </div>
            <div className="text-center rounded-xl bg-slate-900/30 border border-slate-800 p-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Achieved</span>
              <span className="text-2xl font-black text-emerald-400 mt-1 block">{achievedGoalsCount}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Goals Progress Cards */}
        <div className="lg:col-span-2 space-y-6">
          {goals.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center text-slate-500 italic">
              No financial goals configured yet. Set your first goal on the left panel!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {goals.map(goal => {
                const percent = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
                const isEditing = editingId === goal._id;
                
                return (
                  <div key={goal._id} className="glass-panel rounded-2xl p-6 space-y-4 flex flex-col justify-between">
                    
                    {/* Upper title metadata */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="text-base font-bold text-white leading-tight">{goal.title}</h4>
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider shrink-0 ${
                          goal.status === 'achieved'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
                            : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/25'
                        }`}>
                          {goal.status}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                        <Calendar className="h-3 w-3" />
                        Target: {new Date(goal.targetDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </div>

                    {/* Progress Slider */}
                    <div className="space-y-1.5 mt-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">${goal.currentAmount.toLocaleString()} saved</span>
                        <span className="text-slate-500">${goal.targetAmount.toLocaleString()} target</span>
                      </div>
                      
                      <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            goal.status === 'achieved' ? 'bg-emerald-500' : 'bg-indigo-500'
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      
                      <div className="flex justify-between items-center text-[10px] font-bold">
                        <span className="text-indigo-400">
                          {percent === 100 && (
                            <span className="flex items-center gap-0.5 text-emerald-400">
                              <Sparkles className="h-3.5 w-3.5 animate-pulse" /> Achieved!
                            </span>
                          )}
                        </span>
                        <span className="text-slate-400">{percent}% Completed</span>
                      </div>
                    </div>

                    {/* Edit buttons & Action panel */}
                    <div className="border-t border-slate-800/80 pt-4 flex gap-2">
                      {isEditing ? (
                        <div className="flex w-full items-center gap-2">
                          <input
                            type="number"
                            value={editAmount}
                            onChange={(e) => setEditAmount(e.target.value)}
                            placeholder="Saved amount"
                            className="w-full text-xs rounded-lg border border-slate-700 bg-slate-900/60 p-2 text-white outline-none"
                          />
                          <button
                            onClick={() => handleUpdateProgress(goal._id)}
                            className="rounded-lg bg-emerald-600 hover:bg-emerald-500 p-2 text-white transition"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={() => {
                              setEditingId(goal._id);
                              setEditAmount(goal.currentAmount);
                            }}
                            className="flex-1 py-1.5 rounded-lg border border-slate-700 hover:border-slate-500 text-xs font-semibold text-slate-300 hover:text-white transition flex items-center justify-center gap-1"
                          >
                            <Edit2 className="h-3 w-3" />
                            Update Balance
                          </button>
                          
                          <button
                            onClick={() => handleDelete(goal._id)}
                            className="rounded-lg border border-rose-500/10 hover:bg-rose-500/15 p-2 text-rose-400 hover:border-rose-500/30 transition shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default Goals;
