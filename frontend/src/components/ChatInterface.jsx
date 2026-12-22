import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, Bot, User, Sparkles, RefreshCw, Copy, Check, ChevronRight, BarChart2 
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export default function ChatInterface({ 
  messages, 
  onSendMessage, 
  isLoading, 
  onClearHistory, 
  initialPrompt,
  clearInitialPrompt 
}) {
  const [inputText, setInputText] = useState('');
  const [copiedIdx, setCopiedIdx] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (initialPrompt) {
      onSendMessage(initialPrompt);
      clearInitialPrompt();
    }
  }, [initialPrompt]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const quickPrompts = [
    { label: "❄️ Reduce AC Bill", query: "How to save electricity bill on Air Conditioner (AC)?" },
    { label: "🚿 Geyser Tips", query: "Geyser power saving tips to reduce bill" },
    { label: "🔮 Predict Next Bill (₹)", query: "Predict my next month electricity bill in Rupees" },
    { label: "📊 Power Units Summary", query: "Show my current month power units and savings" }
  ];

  // Render visual interactive widget inside assistant chat response
  const renderWidget = (widget) => {
    if (!widget) return null;

    if (widget.type === 'comparisonChart') {
      return (
        <div className="mt-3 p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
            <span className="flex items-center gap-1.5"><BarChart2 className="w-4 h-4 text-emerald-400" /> {widget.title}</span>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={widget.data} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#64748B" fontSize={10} tickFormatter={(val) => val.split(' ')[0]} />
                <YAxis stroke="#64748B" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px' }} />
                <Bar dataKey="currentKWh" fill="#10B981" radius={[4, 4, 0, 0]} name="October (Units)" />
                <Bar dataKey="previousKWh" fill="#06B6D4" radius={[4, 4, 0, 0]} name="September (Units)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      );
    }

    if (widget.type === 'predictionSummary') {
      return (
        <div className="mt-3 p-4 rounded-xl bg-slate-900 border border-purple-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> {widget.title}
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-medium">
              Next Month Estimate
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center pt-2">
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
              <div className="text-[10px] text-slate-400">Predicted Units</div>
              <div className="text-sm font-bold text-white">{widget.data.totalPredictedKWh} Units</div>
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
              <div className="text-[10px] text-slate-400">Est. Bill Amount</div>
              <div className="text-sm font-bold text-emerald-400">₹{Math.round(widget.data.estimatedTotalCost)}</div>
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
              <div className="text-[10px] text-slate-400">Carbon Impact</div>
              <div className="text-sm font-bold text-cyan-400">{widget.data.co2Kg} kg</div>
            </div>
          </div>
        </div>
      );
    }

    if (widget.type === 'recommendationsList') {
      return (
        <div className="mt-3 space-y-2">
          {widget.items.map((item, i) => (
            <div key={i} className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs flex items-center justify-between">
              <div>
                <span className="font-semibold text-emerald-400">{item.title}:</span>
                <span className="text-slate-300 ml-1">Save ~₹{Math.round(item.savingsCostPerMonth)} / Month</span>
              </div>
              <button 
                onClick={() => onSendMessage(`Explain how to do this: ${item.title}`)}
                className="text-[11px] font-semibold text-cyan-400 hover:underline flex items-center gap-0.5"
              >
                How To <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      );
    }

    return null;
  };

  const formatHumanText = (text) => {
    if (!text) return '';
    return text
      .replace(/[\#\*\_\^\$\@\~\\]+/g, '')
      .replace(/&/g, 'and')
      .replace(/%/g, ' percent')
      .replace(/!+/g, '.')
      .replace(/###/g, '')
      .replace(/==/g, '')
      .trim();
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-140px)] flex flex-col glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 p-0.5 flex items-center justify-center">
            <div className="h-full w-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Bot className="h-5 w-5 text-emerald-400" />
            </div>
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span>EcoBot Home Advice Assistant</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                Home AI
              </span>
            </h2>
            <p className="text-xs text-slate-400">Ask any question in simple words to lower your household electricity bill</p>
          </div>
        </div>

        <button
          onClick={onClearHistory}
          className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 text-xs flex items-center gap-1.5 transition-colors"
          title="Reset conversation"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Clear Chat</span>
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {messages.map((msg, index) => {
          const isUser = msg.sender === 'user';
          return (
            <div key={index} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
              {!isUser && (
                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4 text-emerald-400" />
                </div>
              )}

              <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-sm leading-relaxed ${
                isUser
                  ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-tr-none shadow-md'
                  : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none shadow-lg'
              }`}>
                <div className="whitespace-pre-wrap font-sans">
                  {formatHumanText(msg.message)}
                </div>

                {/* Render interactive visual widget if available */}
                {msg.widget && renderWidget(msg.widget)}

                {!isUser && (
                  <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                    <span>EcoBot Advisor</span>
                    <button
                      onClick={() => handleCopy(msg.message, index)}
                      className="hover:text-slate-300 flex items-center gap-1 transition-colors"
                    >
                      {copiedIdx === index ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedIdx === index ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                )}
              </div>

              {isUser && (
                <div className="h-8 w-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4 text-slate-300" />
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-3 justify-start">
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-emerald-400 animate-pulse" />
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl rounded-tl-none p-4 text-sm text-slate-400 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce"></div>
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.4s]"></div>
              <span className="text-xs text-slate-400 ml-1">EcoBot AI is finding the best savings tips...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Toolbar */}
      <div className="px-4 py-2 bg-slate-900/40 border-t border-slate-800/60 overflow-x-auto flex items-center gap-2 scrollbar-none">
        <span className="text-[11px] text-slate-500 font-medium shrink-0 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-emerald-400" /> Quick Questions:
        </span>
        {quickPrompts.map((item, idx) => (
          <button
            key={idx}
            onClick={() => onSendMessage(item.query)}
            className="text-xs px-3 py-1 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-emerald-500/40 shrink-0 transition-all"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="p-3 bg-slate-900/90 border-t border-slate-800 flex items-center gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask EcoBot in simple words e.g. 'How to reduce my AC bill?'"
          className="flex-1 bg-slate-950 border border-slate-800 focus:border-emerald-500/50 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isLoading}
          className="h-11 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-emerald-500/20 shrink-0"
        >
          <span>Send</span>
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
