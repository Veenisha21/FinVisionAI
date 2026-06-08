import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Bot, Send, User, Sparkles, HelpCircle, AlertCircle } from 'lucide-react';

const AIVealthCoach = () => {
  const { authFetch } = useAuth();
  
  const [messages, setMessages] = useState([
    {
      sender: 'coach',
      text: 'Hello! I am your FinVision AI Wealth Coach. I have analyzed your transaction history, current savings runway, and financial goals. Ask me anything about budgeting, saving, or growing your wealth!',
      time: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const chatEndRef = useRef(null);

  // Auto scroll to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Quick suggestions trigger
  const handleSuggestion = async (suggestion) => {
    setInput('');
    await sendMessage(suggestion);
  };

  // Send message
  const sendMessage = async (textToSend) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    // Append user message
    const userMsg = { sender: 'user', text, time: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setError('');

    try {
      const res = await authFetch('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: text })
      });
      const data = await res.json();
      
      if (res.ok) {
        setMessages(prev => [...prev, {
          sender: 'coach',
          text: data.reply,
          time: new Date()
        }]);
      } else {
        setError(data.message || 'Error communicating with AI Advisor.');
      }
    } catch (err) {
      setError('Connection timeout reaching AI Wealth Coach.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6 fade-in h-[calc(100vh-8rem)] flex flex-col">
      
      {/* Header Info */}
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
            <Bot className="h-6 w-6 text-indigo-400" />
            AI Wealth Coach
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">
            Contextual wealth planning and advisor chatbot.
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-500/15 border border-rose-500/30 px-4 py-3 text-xs text-rose-400 shrink-0">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Suggestion Chips Box */}
      <div className="flex flex-wrap gap-2 shrink-0">
        {[
          'Am I on track to meet my active financial goals?',
          'Suggest a simple budget plan for my savings rate.',
          'How can I reduce my grocery and utilities expenses?'
        ].map((s, idx) => (
          <button
            key={idx}
            onClick={() => handleSuggestion(s)}
            className="flex items-center gap-1 text-[11px] font-medium text-slate-300 rounded-full bg-slate-800/50 hover:bg-indigo-600/10 border border-slate-700/50 hover:border-indigo-500/25 px-3 py-1.5 transition duration-150"
          >
            <HelpCircle className="h-3 w-3 text-indigo-400" />
            {s}
          </button>
        ))}
      </div>

      {/* Main Chat Feed Box */}
      <div className="grow glass-panel rounded-2xl p-4 overflow-y-auto space-y-4 shadow-inner min-h-[250px]">
        {messages.map((msg, idx) => {
          const isCoach = msg.sender === 'coach';
          return (
            <div 
              key={idx} 
              className={`flex items-start gap-3 max-w-[85%] ${
                isCoach ? 'mr-auto' : 'ml-auto flex-row-reverse'
              }`}
            >
              {/* Avatar Icon */}
              <div className={`h-8 w-8 rounded-full shrink-0 flex items-center justify-center border ${
                isCoach 
                  ? 'bg-indigo-600/10 border-indigo-500/25 text-indigo-400' 
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}>
                {isCoach ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
              </div>

              {/* Message Content Bubble */}
              <div className={`rounded-2xl p-3.5 text-xs leading-relaxed ${
                isCoach 
                  ? 'bg-slate-800/40 text-slate-200 border border-slate-700/20' 
                  : 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/10'
              }`}>
                {/* Format paragraphs */}
                <div className="space-y-2 whitespace-pre-wrap">
                  {msg.text}
                </div>
                
                <span className={`block text-[9px] mt-1.5 text-right ${
                  isCoach ? 'text-slate-500' : 'text-indigo-200'
                }`}>
                  {new Date(msg.time).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          );
        })}

        {/* Loading Indicator Bubble */}
        {loading && (
          <div className="flex items-start gap-3 mr-auto max-w-[85%]">
            <div className="h-8 w-8 rounded-full shrink-0 flex items-center justify-center bg-indigo-600/10 border border-indigo-500/25 text-indigo-400">
              <Bot className="h-4 w-4" />
            </div>
            <div className="rounded-2xl p-3 bg-slate-800/40 border border-slate-700/20 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input panel Form */}
      <form onSubmit={handleSubmit} className="flex gap-3 shrink-0">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about cutting costs or planning milestones..."
          className="grow text-xs rounded-xl border border-slate-700 bg-slate-900/40 px-4 py-3 text-white outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition disabled:opacity-40 shrink-0"
        >
          <Send className="h-4.5 w-4.5" />
        </button>
      </form>

    </div>
  );
};

export default AIVealthCoach;
