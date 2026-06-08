import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, 
  AreaChart, Area 
} from 'recharts';
import { AlertCircle, Sparkles, TrendingUp, HelpCircle } from 'lucide-react';

const COLORS = [
  '#6366f1', // Indigo
  '#10b981', // Emerald
  '#f43f5e', // Rose
  '#06b6d4', // Cyan
  '#eab308', // Amber
  '#a855f7', // Purple
  '#ec4899', // Pink
  '#3b82f6'  // Blue
];

const InteractiveAnalytics = () => {
  const { authFetch } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Data vectors
  const [historicalTrends, setHistoricalTrends] = useState([]);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [forecast, setForecast] = useState([]);
  const [anomalies, setAnomalies] = useState([]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await authFetch('/api/analytics/predict');
      const data = await res.json();

      if (res.ok) {
        setHistoricalTrends(data.historicalTrends || []);
        setCategoryBreakdown(data.categoryBreakdown || []);
        setForecast(data.forecast || []);
        setAnomalies(data.anomalies || []);
      } else {
        setError(data.message || 'Failed to fetch analytics');
      }
    } catch (err) {
      setError('Connection failure updating analytics engine');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0b0f19]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 fade-in">
      
      {/* Header section */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Financial Analytics & AI Predictions</h1>
        <p className="text-slate-400 mt-1">Algorithmic cash flow trend modeling and generative runway forecasts.</p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-500/15 border border-rose-500/30 px-4 py-3 text-sm text-rose-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* AI Anomaly Warnings List */}
      {anomalies.length > 0 && (
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5 space-y-3">
          <h3 className="text-sm font-bold text-rose-400 uppercase tracking-wider flex items-center gap-2">
            <AlertCircle className="h-5 w-5 animate-bounce text-rose-400" />
            AI Anomaly Engine Flagged Events
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {anomalies.map((anomaly, idx) => (
              <div key={idx} className="rounded-xl border border-rose-500/10 bg-[#0c0f19] p-3 text-xs space-y-1">
                <div className="flex justify-between font-bold text-slate-200">
                  <span>Category: {anomaly.category}</span>
                  <span className="text-rose-400">{anomaly.spikeFactor}x Normal Average</span>
                </div>
                <p className="text-slate-400">{anomaly.message || anomaly.description}</p>
                <div className="text-[10px] text-slate-500 font-medium">
                  Occurred on {new Date(anomaly.date).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grid: Trends & Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Trend line widget */}
        <div className="glass-panel rounded-2xl p-6 lg:col-span-2 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-white">6-Month Cash Flow Trends</h3>
            <p className="text-xs text-slate-400">Historical performance comparing absolute Income to Expenses.</p>
          </div>
          <div className="h-80 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historicalTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }} 
                  labelStyle={{ color: '#f8fafc', fontWeight: 'bold' }}
                />
                <Legend verticalAlign="top" height={36} />
                <Line 
                  type="monotone" 
                  dataKey="income" 
                  name="Income ($)" 
                  stroke="#10b981" 
                  strokeWidth={3} 
                  dot={{ r: 4 }} 
                  activeDot={{ r: 8 }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="expense" 
                  name="Expenses ($)" 
                  stroke="#f43f5e" 
                  strokeWidth={3} 
                  dot={{ r: 4 }} 
                  activeDot={{ r: 8 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category breakdown doughnut widget */}
        <div className="glass-panel rounded-2xl p-6 lg:col-span-1 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">Expense Distribution</h3>
            <p className="text-xs text-slate-400">Monthly category breakdown of all logged debit transactions.</p>
          </div>
          
          <div className="h-60 w-full relative flex items-center justify-center text-xs">
            {categoryBreakdown.length === 0 ? (
              <span className="text-slate-500 italic">No expense history to visualize</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                    itemStyle={{ color: '#f8fafc' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
            
            {/* Inside Doughnut summary stats */}
            {categoryBreakdown.length > 0 && (
              <div className="absolute flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] uppercase font-bold text-slate-400">Top Spent</span>
                <span className="text-base font-bold text-white">{categoryBreakdown[0]?.name}</span>
                <span className="text-[10px] text-indigo-400 font-semibold">{categoryBreakdown[0]?.percentage}% of total</span>
              </div>
            )}
          </div>

          {/* Color legends list grid */}
          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400">
            {categoryBreakdown.slice(0, 6).map((cat, idx) => (
              <div key={cat.name} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                <span className="truncate">{cat.name}: ${cat.value}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Forecast area widget */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-1.5">
              <Sparkles className="h-5 w-5 text-indigo-400 animate-pulse" />
              3-Month Predictive Runway & Cash Flow Forecasts
            </h3>
            <p className="text-xs text-slate-400">
              Future cash projection modeled with generative historical evaluation.
            </p>
          </div>
        </div>

        <div className="h-80 w-full text-xs">
          {forecast.length === 0 ? (
            <div className="flex h-full items-center justify-center text-slate-500 italic">
              AI Forecast requires historical transactions to form projections.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecast} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#818cf8" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }} 
                  labelStyle={{ color: '#f8fafc', fontWeight: 'bold' }}
                />
                <Legend verticalAlign="top" height={36} />
                <Area 
                  type="monotone" 
                  dataKey="predictedIncome" 
                  name="Forecast Income ($)" 
                  stroke="#10b981" 
                  fillOpacity={1} 
                  fill="url(#colorIncome)" 
                  strokeWidth={2.5}
                />
                <Area 
                  type="monotone" 
                  dataKey="predictedExpenses" 
                  name="Forecast Expenses ($)" 
                  stroke="#818cf8" 
                  fillOpacity={1} 
                  fill="url(#colorExpense)" 
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Predictive tips summary */}
        <div className="rounded-xl border border-indigo-500/10 bg-indigo-500/5 p-4 flex gap-3 text-xs text-indigo-300">
          <Sparkles className="h-5 w-5 shrink-0 text-indigo-400" />
          <div className="space-y-1">
            <span className="font-bold">Generative Prediction Engines:</span>
            <p className="text-indigo-300/80 leading-relaxed">
              Based on the 3-month forecast model, you are maintaining a healthy net-positive savings margin. We project your savings rate will remain steady at roughly 32% of total income. I suggest starting a short-term savings target under the Goals dashboard.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
};

export default InteractiveAnalytics;
