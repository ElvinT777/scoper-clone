'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Dashboard() {
  const router = useRouter();
  const textareaRef = useRef(null);
  
  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scenario, setScenario] = useState('');
  const [response, setResponse] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [activeTab, setActiveTab] = useState('advisor');

  useEffect(() => {
    fetchUserData();
    fetchConversations();
  }, []);

  const fetchUserData = async () => {
    try {
      const res = await fetch('/api/user/me');
      if (!res.ok) {
        router.push('/login');
        return;
      }
      const data = await res.json();
      setUser(data.user);
    } catch (error) {
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/conversations');
      if (res.ok) {
        const data = await res.json();
        setConversations(data.conversations || []);
      }
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
    }
  };

  const handleAsk = async () => {
    if (!scenario.trim() || isAsking) return;
    
    setIsAsking(true);
    setResponse('');
    
    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to get response');
      }
      
      setResponse(data.response);
      fetchConversations(); // Refresh conversation list
    } catch (error) {
      setResponse(`Error: ${error.message}`);
    } finally {
      setIsAsking(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  const clearInput = () => {
    setScenario('');
    setResponse('');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-slate-700 border-t-blue-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="glass sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="text-xl font-bold text-white">Scoper</span>
            </Link>
            
            <div className="flex items-center gap-2">
              {['advisor', 'profile', 'history'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    activeTab === tab
                      ? 'bg-slate-700/50 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab === 'advisor' && 'Advisor'}
                  {tab === 'profile' && 'Profile'}
                  {tab === 'history' && `History (${conversations.length})`}
                </button>
              ))}
              
              <button
                onClick={handleLogout}
                className="ml-4 px-4 py-2 text-slate-400 hover:text-white transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-8">
        
        {/* Advisor Tab */}
        {activeTab === 'advisor' && (
          <div className="animate-fade-in">
            {/* Greeting */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">
                Hello, {user?.profile?.name || 'there'} 👋
              </h1>
              <p className="text-slate-400 text-lg">
                What situation would you like guidance on today?
              </p>
            </div>
            
            {/* Input Section */}
            <div className="card p-6 mb-6">
              <textarea
                ref={textareaRef}
                value={scenario}
                onChange={(e) => setScenario(e.target.value)}
                placeholder="Describe your scenario, dilemma, or question. The more context you provide, the more personalized my advice will be..."
                rows={5}
                className="textarea-field"
              />
              
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-slate-500">
                  {scenario.length > 0 && `${scenario.length} characters`}
                </p>
                
                <div className="flex gap-3">
                  {scenario && (
                    <button onClick={clearInput} className="btn-secondary">
                      Clear
                    </button>
                  )}
                  <button
                    onClick={handleAsk}
                    disabled={!scenario.trim() || isAsking}
                    className="btn-primary"
                  >
                    {isAsking ? (
                      <span className="flex items-center gap-2">
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Thinking...
                      </span>
                    ) : (
                      'Get Advice'
                    )}
                  </button>
                </div>
              </div>
            </div>
            
            {/* Loading indicator */}
            {isAsking && (
              <div className="card p-8 text-center mb-6">
                <div className="flex justify-center gap-2 mb-4">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
                <p className="text-slate-400">
                  Considering your profile and conversation history...
                </p>
              </div>
            )}
            
            {/* Response */}
            {response && !isAsking && (
              <div className="card overflow-hidden animate-slide-up">
                <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 px-6 py-4 border-b border-slate-700/50">
                  <div className="flex items-center gap-2 text-blue-400 font-medium">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Your Personalized Advice
                  </div>
                </div>
                
                <div className="p-6">
                  {response.split('\n').filter(p => p.trim()).map((paragraph, i) => (
                    <p key={i} className="text-slate-200 leading-relaxed mb-4 last:mb-0">
                      {paragraph}
                    </p>
                  ))}
                </div>
                
                <div className="px-6 py-4 bg-green-500/5 border-t border-green-500/20">
                  <div className="flex items-center gap-2 text-green-400 text-sm">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    This conversation has been saved to your history
                  </div>
                </div>
              </div>
            )}
            
            {/* Recent topics */}
            {!response && !isAsking && conversations.length > 0 && (
              <div className="mt-8">
                <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-4">
                  Recent Topics
                </h3>
                <div className="flex flex-wrap gap-2">
                  {conversations.slice(0, 5).map((conv, i) => (
                    <button
                      key={i}
                      onClick={() => setScenario(`Following up on: ${conv.scenario.substring(0, 100)}...`)}
                      className="px-4 py-2 bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700/50 rounded-full text-sm text-slate-300 transition-colors"
                    >
                      {conv.scenario.substring(0, 40)}...
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && user && (
          <div className="animate-fade-in space-y-6">
            <h2 className="text-2xl font-bold text-white">Your Profile</h2>
            
            {/* Basic Info */}
            <div className="card p-6">
              <h3 className="text-sm font-medium text-blue-400 uppercase tracking-wider mb-6">
                Basic Information
              </h3>
              
              <div className="grid md:grid-cols-3 gap-6 mb-6">
                {[
                  ['Name', user.profile?.name],
                  ['Age', user.profile?.age],
                  ['Occupation', user.profile?.occupation],
                ].map(([label, value]) => (
                  <div key={label}>
                    <div className="text-xs text-slate-500 uppercase mb-1">{label}</div>
                    <div className="text-white font-medium">{value || '—'}</div>
                  </div>
                ))}
              </div>
              
              {[
                ['Goals', user.profile?.goals],
                ['Challenges', user.profile?.challenges],
                ['Values', user.profile?.values],
              ].map(([label, value]) => (
                <div key={label} className="mb-4 last:mb-0">
                  <div className="text-xs text-slate-500 uppercase mb-1">{label}</div>
                  <p className="text-slate-300">{value || '—'}</p>
                </div>
              ))}
            </div>
            
            {/* AI Insights */}
            {user.insights && (
              <div className="card p-6">
                <h3 className="text-sm font-medium text-purple-400 uppercase tracking-wider mb-2">
                  AI-Generated Insights
                </h3>
                <p className="text-slate-500 text-sm mb-6">
                  These insights are continuously refined based on your conversations
                </p>
                
                <div className="grid md:grid-cols-2 gap-4">
                  {Object.entries(user.insights)
                    .filter(([key]) => !['raw_insights', 'last_updated', '_id'].includes(key) && user.insights[key])
                    .map(([key, value]) => (
                      <div 
                        key={key} 
                        className={`p-4 rounded-xl bg-slate-800/30 border border-slate-700/30 ${
                          key === 'learned_patterns' ? 'md:col-span-2' : ''
                        }`}
                      >
                        <div className="text-xs text-purple-400 font-medium uppercase mb-2">
                          {key.replace(/_/g, ' ')}
                        </div>
                        <div className="text-slate-300 text-sm">
                          {Array.isArray(value) 
                            ? value.length > 0 ? value.join(', ') : '—'
                            : typeof value === 'object'
                              ? JSON.stringify(value)
                              : value || '—'
                          }
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">Conversation History</h2>
                <p className="text-slate-400 mt-1">
                  All your conversations inform future advice
                </p>
              </div>
            </div>
            
            {conversations.length === 0 ? (
              <div className="card p-12 text-center">
                <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-white mb-2">No conversations yet</h3>
                <p className="text-slate-400 mb-6">Start by asking for advice on any situation you're facing</p>
                <button
                  onClick={() => setActiveTab('advisor')}
                  className="btn-primary"
                >
                  Ask Your First Question
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {conversations.map((conv, i) => (
                  <div key={i} className="card-hover p-6">
                    <div className="text-xs text-slate-500 mb-3">
                      {new Date(conv.createdAt).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                    
                    <div className="mb-4">
                      <div className="text-xs text-blue-400 font-medium uppercase mb-1">You asked:</div>
                      <p className="text-slate-200">{conv.scenario}</p>
                    </div>
                    
                    <div className="pt-4 border-t border-slate-700/50">
                      <div className="text-xs text-purple-400 font-medium uppercase mb-1">Advice given:</div>
                      <p className="text-slate-400 text-sm line-clamp-3">
                        {conv.response.substring(0, 300)}...
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
