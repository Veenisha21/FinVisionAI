import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  ArrowUpRight, ArrowDownRight, Wallet, Hourglass, 
  Sparkles, FileText, Check, Plus, Trash2, Calendar, 
  DollarSign, Tag, Info, AlertCircle 
} from 'lucide-react';

const Dashboard = () => {
  const { authFetch } = useAuth();
  
  // Data States
  const [transactions, setTransactions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    netSavings: 0,
    runwayMonths: 0
  });

  // Action States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploadMessage, setUploadMessage] = useState('');
  
  // Manual Form State
  const [manualForm, setManualForm] = useState({
    amount: '',
    type: 'expense',
    category: 'Food',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  // AI Parser State
  const [aiInput, setAiInput] = useState('');
  const [aiParsedData, setAiParsedData] = useState(null);
  const [parsingLoading, setParsingLoading] = useState(false);

  // File Upload State
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Fetch all initial data
  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // 1. Fetch transactions
      const resTrans = await authFetch('/api/transactions');
      const dataTrans = await resTrans.json();
      if (resTrans.ok) setTransactions(dataTrans);

      // 2. Fetch analytics summary
      const resAnal = await authFetch('/api/analytics/predict');
      const dataAnal = await resAnal.json();
      if (resAnal.ok && dataAnal.summary) {
        setSummary(dataAnal.summary);
      }

      // 3. Fetch goals
      const resGoals = await authFetch('/api/goals');
      const dataGoals = await resGoals.json();
      if (resGoals.ok) setGoals(dataGoals);

    } catch (err) {
      setError('Error loading dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle manual transaction submit
  const handleManualSubmit = async (e) => {
    e.preventDefault();
    const { amount, type, category, description, date } = manualForm;
    if (!amount || !description) return;

    try {
      const res = await authFetch('/api/transactions', {
        method: 'POST',
        body: JSON.stringify({
          amount: parseFloat(amount),
          type,
          category,
          description,
          date: new Date(date)
        })
      });

      if (res.ok) {
        setManualForm({
          amount: '',
          type: 'expense',
          category: 'Food',
          description: '',
          date: new Date().toISOString().split('T')[0]
        });
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle single sentence AI Parse
  const handleAIParse = async (e) => {
    e.preventDefault();
    if (!aiInput.trim()) return;

    try {
      setParsingLoading(true);
      setError('');
      const res = await authFetch('/api/ai/parse', {
        method: 'POST',
        body: JSON.stringify({ text: aiInput })
      });
      const data = await res.json();
      if (res.ok) {
        setAiParsedData(data);
      } else {
        setError(data.message || 'AI Parsing failed');
      }
    } catch (err) {
      setError('Error calling AI parsing service');
    } finally {
      setParsingLoading(false);
    }
  };

  // Confirm AI parsed transaction save
  const handleConfirmAITransaction = async () => {
    if (!aiParsedData) return;

    try {
      const res = await authFetch('/api/transactions', {
        method: 'POST',
        body: JSON.stringify({
          ...aiParsedData,
          isAIAutomated: true
        })
      });

      if (res.ok) {
        setAiInput('');
        setAiParsedData(null);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete transaction
  const handleDeleteTransaction = async (id) => {
    try {
      const res = await authFetch(`/api/transactions/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Statement File Upload
  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append('statement', selectedFile);

    try {
      setUploading(true);
      setUploadMessage('');
      
      const token = localStorage.getItem('finvision_token');
      const res = await fetch('/api/transactions/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();
      if (res.ok) {
        setUploadMessage(`Parsed and saved ${data.count} transaction records.`);
        setSelectedFile(null);
        // Clear input file
        document.getElementById('statement-file-input').value = '';
        fetchData();
      } else {
        setError(data.message || 'File parsing failed.');
      }
    } catch (err) {
      setError('Network error uploading file');
    } finally {
      setUploading(false);
    }
  };

  if (loading && transactions.length === 0) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0b0f19]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 fade-in">
      
      {/* Upper header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Financial Dashboard</h1>
          <p className="text-slate-400 mt-1">Real-time ledger overview & AI processing control deck.</p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-500/15 border border-rose-500/30 px-4 py-3 text-sm text-rose-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Grid: 4 Metric Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        
        {/* Income Card */}
        <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Income</p>
              <h3 className="mt-2 text-2xl font-bold text-emerald-400">${summary.totalIncome.toLocaleString()}</h3>
            </div>
            <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400">
              <ArrowUpRight className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
            <span className="text-emerald-400 font-semibold flex items-center">Salary + freelance inflows</span>
          </div>
        </div>

        {/* Expenses Card */}
        <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Expenses</p>
              <h3 className="mt-2 text-2xl font-bold text-rose-400">${summary.totalExpenses.toLocaleString()}</h3>
            </div>
            <div className="rounded-xl bg-rose-500/10 p-2.5 text-rose-400">
              <ArrowDownRight className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
            <span className="text-rose-400 font-semibold flex items-center">Debit outlays</span>
          </div>
        </div>

        {/* Net Savings Card */}
        <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Net Savings</p>
              <h3 className={`mt-2 text-2xl font-bold ${summary.netSavings >= 0 ? 'text-indigo-400' : 'text-rose-400'}`}>
                ${summary.netSavings.toLocaleString()}
              </h3>
            </div>
            <div className="rounded-xl bg-indigo-500/10 p-2.5 text-indigo-400">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
            <span className="font-semibold text-slate-300">
              {summary.netSavings >= 0 ? 'Surplus wealth generated' : 'Deficit consumption pattern'}
            </span>
          </div>
        </div>

        {/* Runway Tracker Card */}
        <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Runway Tracker</p>
              <h3 className="mt-2 text-2xl font-bold text-cyan-400 glow-text-indigo">
                {summary.runwayMonths} {summary.runwayMonths === 1 ? 'Month' : 'Months'}
              </h3>
            </div>
            <div className="rounded-xl bg-cyan-500/10 p-2.5 text-cyan-400">
              <Hourglass className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
            <span className="text-slate-300">Financial survival capacity</span>
          </div>
        </div>

      </div>

      {/* Grid Layout: Controls (AI processing & files) & Leftover Ledger items */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left column: AI Processing, Statement Ingestor & Manual Form */}
        <div className="space-y-8 lg:col-span-1">
          
          {/* AI Unstructured sentence parser */}
          <div className="glass-panel rounded-2xl p-6 border border-indigo-500/20 relative">
            <div className="absolute top-3 right-3 text-indigo-400 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
              AI Agent
            </div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-2">
              Instant NLP Ingestion
            </h2>
            <p className="text-slate-400 text-xs mb-4">
              Write a sentence describing an event. Our AI parser will structure it instantly.
            </p>
            
            <form onSubmit={handleAIParse} className="space-y-3">
              <textarea
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Spent $65 at Whole Foods for weekly grocery items yesterday..."
                className="w-full h-20 text-xs rounded-xl border border-slate-700 bg-slate-900/40 p-3 text-white placeholder-slate-500 outline-none transition focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={parsingLoading || !aiInput.trim()}
                className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-2.5 text-xs font-semibold text-white transition disabled:opacity-40"
              >
                {parsingLoading ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    Extract Transaction
                  </>
                )}
              </button>
            </form>

            {/* AI Extracted Result preview block */}
            {aiParsedData && (
              <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 space-y-3 fade-in">
                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" /> Structuring Completed
                </h4>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
                  <div><span className="text-slate-500">Amount:</span> ${aiParsedData.amount}</div>
                  <div><span className="text-slate-500">Type:</span> <span className={aiParsedData.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}>{aiParsedData.type}</span></div>
                  <div><span className="text-slate-500">Category:</span> {aiParsedData.category}</div>
                  <div><span className="text-slate-500">Date:</span> {new Date(aiParsedData.date).toLocaleDateString()}</div>
                  <div className="col-span-2"><span className="text-slate-500">Description:</span> {aiParsedData.description}</div>
                </div>
                <button
                  onClick={handleConfirmAITransaction}
                  className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition"
                >
                  Approve and Save to Ledger
                </button>
              </div>
            )}
          </div>

          {/* Statement File Ingestor */}
          <div className="glass-panel rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-2">
              <FileText className="h-5 w-5 text-slate-400" />
              Statement Ingestion
            </h2>
            <p className="text-slate-400 text-xs mb-4">
              Upload plain text or CSV statements. The parser parses lines individually.
            </p>

            <form onSubmit={handleFileUpload} className="space-y-4">
              <div className="relative border border-dashed border-slate-700 hover:border-slate-500 rounded-xl p-4 text-center cursor-pointer transition">
                <input
                  id="statement-file-input"
                  type="file"
                  accept=".csv,.txt"
                  required
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="space-y-1 text-slate-400">
                  <FileText className="mx-auto h-8 w-8 stroke-1 text-slate-500" />
                  <p className="text-xs">
                    {selectedFile ? (
                      <span className="font-bold text-indigo-400">{selectedFile.name}</span>
                    ) : (
                      <span>Choose file or drag & drop</span>
                    )}
                  </p>
                  <p className="text-[10px] text-slate-600">CSV or TXT bank statements up to 5MB</p>
                </div>
              </div>

              {uploadMessage && (
                <div className="rounded-lg bg-emerald-500/10 p-2.5 text-center text-xs text-emerald-400 font-semibold">
                  {uploadMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={uploading || !selectedFile}
                className="w-full rounded-xl bg-slate-800 hover:bg-slate-700 py-2.5 text-xs font-semibold text-white transition disabled:opacity-40 border border-slate-700/50"
              >
                {uploading ? 'Parsing Statement...' : 'Ingest Document'}
              </button>
            </form>
          </div>

          {/* Manual Entry Form */}
          <div className="glass-panel rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
              <Plus className="h-5 w-5 text-slate-400" />
              Manual Transaction
            </h2>
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={manualForm.amount}
                    onChange={(e) => setManualForm({...manualForm, amount: e.target.value})}
                    placeholder="250.00"
                    className="w-full text-xs rounded-xl border border-slate-700 bg-slate-900/40 p-2.5 text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Type</label>
                  <select
                    value={manualForm.type}
                    onChange={(e) => setManualForm({...manualForm, type: e.target.value})}
                    className="w-full text-xs rounded-xl border border-slate-700 bg-slate-900/40 p-2.5 text-white outline-none focus:border-indigo-500"
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Category</label>
                  <select
                    value={manualForm.category}
                    onChange={(e) => setManualForm({...manualForm, category: e.target.value})}
                    className="w-full text-xs rounded-xl border border-slate-700 bg-slate-900/40 p-2.5 text-white outline-none focus:border-indigo-500"
                  >
                    {['Food', 'Rent', 'Utilities', 'Travel', 'Entertainment', 'Healthcare', 'Shopping', 'Salary', 'Others'].map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Date</label>
                  <input
                    type="date"
                    required
                    value={manualForm.date}
                    onChange={(e) => setManualForm({...manualForm, date: e.target.value})}
                    className="w-full text-xs rounded-xl border border-slate-700 bg-slate-900/40 p-2.5 text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Description</label>
                <input
                  type="text"
                  required
                  value={manualForm.description}
                  onChange={(e) => setManualForm({...manualForm, description: e.target.value})}
                  placeholder="Grocery store purchase"
                  className="w-full text-xs rounded-xl border border-slate-700 bg-slate-900/40 p-2.5 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700/50 transition"
              >
                Save to Ledger
              </button>
            </form>
          </div>

        </div>

        {/* Right column: Ledger History & Savings Goals */}
        <div className="space-y-8 lg:col-span-2">
          
          {/* Active Goals Panel */}
          <div className="glass-panel rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-4">Savings Targets Milestones</h2>
            {goals.length === 0 ? (
              <p className="text-xs text-slate-500">No active goals configured. Set some in the Goals tracker tab.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {goals.map(goal => {
                  const percent = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
                  return (
                    <div key={goal._id} className="rounded-xl border border-slate-800 bg-slate-900/20 p-4 space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-sm font-bold text-slate-200">{goal.title}</h4>
                          <p className="text-[10px] text-slate-500">Target: {new Date(goal.targetDate).toLocaleDateString()}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                          goal.status === 'achieved' 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25' 
                            : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/25'
                        }`}>
                          {goal.status}
                        </span>
                      </div>
                      
                      {/* Progress slider bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-400">${goal.currentAmount} saved</span>
                          <span className="text-slate-500">${goal.targetAmount} total</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${
                              goal.status === 'achieved' ? 'bg-emerald-500' : 'bg-indigo-500'
                            }`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <div className="text-right text-[10px] font-semibold text-slate-400">
                          {percent}% completed
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Ledger History List */}
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-white">Transactions Ledger</h2>
              <span className="text-xs text-slate-500">{transactions.length} records total</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 font-semibold uppercase tracking-wider">
                    <th className="pb-3 pr-2">Date</th>
                    <th className="pb-3 px-2">Description</th>
                    <th className="pb-3 px-2">Category</th>
                    <th className="pb-3 px-2 text-right">Amount</th>
                    <th className="pb-3 pl-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-slate-500 italic">
                        No transactions registered yet. Type or upload a statement above!
                      </td>
                    </tr>
                  ) : (
                    transactions.map(t => (
                      <tr key={t._id} className="hover:bg-slate-800/10 group transition-all duration-150">
                        <td className="py-3 pr-2 text-slate-400 font-medium whitespace-nowrap">
                          {new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td className="py-3 px-2 text-white font-semibold">
                          <div className="flex items-center gap-1.5">
                            {t.description}
                            {t.isAIAutomated && (
                              <span className="flex items-center gap-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-0.5 text-[9px] font-bold text-indigo-400">
                                <Sparkles className="h-2.5 w-2.5 animate-pulse" />
                                AI
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-2 text-slate-300">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700/30">
                            {t.category}
                          </span>
                        </td>
                        <td className={`py-3 px-2 text-right font-bold ${t.type === 'income' ? 'text-emerald-400' : 'text-slate-200'}`}>
                          {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                        </td>
                        <td className="py-3 pl-2 text-center">
                          <button
                            onClick={() => handleDeleteTransaction(t._id)}
                            className="rounded p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all duration-150"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Dashboard;
