import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import ChatInterface from './components/ChatInterface';
import AnalyticsView from './components/AnalyticsView';
import MicroserviceDocs from './components/MicroserviceDocs';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [summary, setSummary] = useState(null);
  const [dailyData, setDailyData] = useState([]);
  const [billingHistory, setBillingHistory] = useState([]);
  const [apiStatus, setApiStatus] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [initialPrompt, setInitialPrompt] = useState(null);

  const [messages, setMessages] = useState([
    {
      sender: 'assistant',
      message: "Namaste. Welcome to EcoBot Home Advice Assistant.\n\nI have analyzed your actual home electricity billing dataset dataset.xlsx.\n\nYour latest bill for August 2026 is Rs. 940 for 400 Units, down from June 2026's bill of Rs. 1,201 for 424 Units, saving you Rs. 261.\n\nHow can I help you save more on your AC, Geyser, or home electricity bill today.",
      source: 'EcoBot AI',
      timestamp: new Date()
    }
  ]);

  // Fetch telemetry & check API status
  const fetchDashboardData = async () => {
    try {
      const res = await fetch('/api/energy/dashboard');
      const data = await res.json();
      if (data.success) {
        setSummary(data.summary);
        setDailyData(data.dailyComparison);
        setBillingHistory(data.billingHistory || []);
        setApiStatus(true);
      }
    } catch (err) {
      console.warn('Dashboard fetch error, API offline or connecting:', err);
      setApiStatus(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Handle sending chat message
  const handleSendMessage = async (text) => {
    const userMsg = {
      sender: 'user',
      message: text,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          sessionId: 'user-session-main'
        })
      });

      const data = await response.json();

      if (data.success) {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'assistant',
            message: data.reply,
            widget: data.widget || null,
            source: data.source || 'EcoBot GenAI',
            timestamp: new Date(data.timestamp || Date.now())
          }
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'assistant',
            message: "I encountered a minor issue fetching the response. Please try asking again!",
            timestamp: new Date()
          }
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          message: "EcoBot backend microservice is offline or connecting. Please ensure the backend server is running on port 5000.",
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAskChat = (promptText) => {
    setInitialPrompt(promptText);
    setActiveTab('chat');
  };

  const handleClearHistory = () => {
    setMessages([
      {
        sender: 'assistant',
        message: "Chat history cleared. How can I assist you with your energy management?",
        source: 'EcoBot System',
        timestamp: new Date()
      }
    ]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F19] text-slate-100 font-sans">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} apiStatus={apiStatus} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6">
        {activeTab === 'dashboard' && (
          <Dashboard
            summary={summary}
            dailyData={dailyData}
            billingHistory={billingHistory}
            onAskChat={handleAskChat}
          />
        )}

        {activeTab === 'chat' && (
          <ChatInterface
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            onClearHistory={handleClearHistory}
            initialPrompt={initialPrompt}
            clearInitialPrompt={() => setInitialPrompt(null)}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            dailyData={dailyData}
            billingHistory={billingHistory}
          />
        )}

        {activeTab === 'docs' && (
          <MicroserviceDocs />
        )}
      </main>

      <footer className="glass-panel border-t border-slate-800/80 py-4 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>🌱 EcoBot AI Energy Microservice Platform &copy; 2026</span>
          <span className="text-slate-400">Powered by Google Gemini GenAI & MERN Stack Architecture</span>
        </div>
      </footer>
    </div>
  );
}
