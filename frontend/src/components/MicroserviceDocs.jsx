import React, { useState } from 'react';
import { Cpu, Terminal, Play, Copy, Check, Code, Server } from 'lucide-react';

export default function MicroserviceDocs() {
  const [selectedEndpoint, setSelectedEndpoint] = useState('POST /api/chat');
  const [testPayload, setTestPayload] = useState('{\n  "message": "How can I reduce my AC electricity bill?",\n  "sessionId": "home-user-1"\n}');
  const [testResult, setTestResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const endpoints = [
    {
      method: 'POST',
      path: '/api/chat',
      desc: 'Ask EcoBot AI a question and get instant savings advice for your home',
      samplePayload: '{\n  "message": "How to save geyser power bill?",\n  "sessionId": "home-user-1"\n}'
    },
    {
      method: 'GET',
      path: '/api/energy/dashboard',
      desc: 'Get your monthly home power units, bill total in Rupees, and appliance shares',
      samplePayload: ''
    },
    {
      method: 'GET',
      path: '/api/energy/predictions?days=30',
      desc: 'Get next month estimated power bill forecast',
      samplePayload: ''
    },
    {
      method: 'POST',
      path: '/api/energy/simulate',
      desc: 'Calculate bill savings when changing AC temperature or geyser timings',
      samplePayload: '{\n  "thermostatAdjustDegrees": 2,\n  "shiftEVCharging": true,\n  "upgradeLEDs": true\n}'
    },
    {
      method: 'GET',
      path: '/api/health',
      desc: 'Check if EcoBot backend service is online',
      samplePayload: ''
    }
  ];

  const handleSelectEndpoint = (ep) => {
    setSelectedEndpoint(`${ep.method} ${ep.path}`);
    setTestPayload(ep.samplePayload);
    setTestResult(null);
  };

  const handleRunTest = async () => {
    setLoading(true);
    setTestResult(null);
    try {
      const [method, path] = selectedEndpoint.split(' ');
      const options = {
        method,
        headers: { 'Content-Type': 'application/json' }
      };

      if (method === 'POST' && testPayload.trim()) {
        options.body = testPayload;
      }

      const response = await fetch(path, options);
      const json = await response.json();
      setTestResult(JSON.stringify(json, null, 2));
    } catch (err) {
      setTestResult(JSON.stringify({ error: err.message }, null, 2));
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const codeSnippetJS = `// Connect EcoBot in your Mobile or Smart Home App
async function askEcoBot(question) {
  const response = await fetch('http://localhost:5000/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: question,
      sessionId: 'my-home-session'
    })
  });
  const data = await response.json();
  console.log('EcoBot Advice:', data.reply);
  return data;
}`;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 text-xs font-semibold flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5" /> Easy App Integration
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Cpu className="w-6 h-6 text-cyan-400" />
            <span>Connect EcoBot to Smart Plugs & Apps</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Connect EcoBot AI to any home mobile app, smart plug device, or home automation system using clean web APIs.
          </p>
        </div>
      </div>

      {/* Endpoints & Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Endpoint List */}
        <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-3">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Code className="w-5 h-5 text-emerald-400" />
            <span>Available API Connections</span>
          </h2>

          <div className="space-y-2">
            {endpoints.map((ep, i) => {
              const fullKey = `${ep.method} ${ep.path}`;
              const isSelected = selectedEndpoint === fullKey;
              return (
                <div
                  key={i}
                  onClick={() => handleSelectEndpoint(ep)}
                  className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-slate-900 border-emerald-500/50 shadow-md'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 rounded font-bold ${
                      ep.method === 'POST' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-cyan-500/20 text-cyan-400'
                    }`}>
                      {ep.method}
                    </span>
                    <span className="font-mono text-slate-200 font-semibold">{ep.path}</span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-normal">{ep.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Interactive Sandbox */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Terminal className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-bold text-white">Live API Connection Tester</h2>
            </div>
            <button
              onClick={handleRunTest}
              disabled={loading}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs transition-all shadow-md disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{loading ? 'Testing...' : 'Test Connection'}</span>
            </button>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1 block">Selected Endpoint:</label>
            <input
              type="text"
              readOnly
              value={selectedEndpoint}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-emerald-400"
            />
          </div>

          {selectedEndpoint.startsWith('POST') && (
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">Request Input (JSON):</label>
              <textarea
                rows={4}
                value={testPayload}
                onChange={(e) => setTestPayload(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-emerald-500/50"
              />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-300">Live API Output:</label>
              {testResult && (
                <button
                  onClick={() => handleCopyCode(testResult)}
                  className="text-[11px] text-slate-400 hover:text-emerald-400 flex items-center gap-1"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy Response'}</span>
                </button>
              )}
            </div>
            <pre className="w-full h-56 bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-emerald-400 overflow-auto scrollbar-thin">
              {testResult || '// Click "Test Connection" to view live API output...'}
            </pre>
          </div>
        </div>
      </div>

      {/* Code Generator Snippets */}
      <div className="glass-card p-6 rounded-2xl border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Code className="w-5 h-5 text-cyan-400" />
            <span>Sample App Integration Code (JavaScript)</span>
          </h2>
          <button
            onClick={() => handleCopyCode(codeSnippetJS)}
            className="text-xs text-slate-300 hover:text-emerald-400 flex items-center gap-1 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Copy Code</span>
          </button>
        </div>

        <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs font-mono text-slate-200 overflow-x-auto">
          {codeSnippetJS}
        </pre>
      </div>
    </div>
  );
}
