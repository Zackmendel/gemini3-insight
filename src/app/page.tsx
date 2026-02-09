'use client';

import { useState, useEffect } from 'react';
import { Heart, Activity, Zap, MessageSquare, Shield, Search, ExternalLink, Code2, Network, Cpu, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';

interface Session {
  sessionId: string;
  updatedAt: number;
  label?: string;
  model?: string;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
}

export default function Dashboard() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [activity, setActivity] = useState<any[]>([]);
  const [sessions, setSessions] = useState<Record<string, Session>>({});
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSessions = async () => {
    try {
      const res = await fetch('/api/sessions');
      const data = await res.json();
      setSessions(data);
      if (Object.keys(data).length > 0 && !selectedSessionId) {
        setSelectedSessionId(data[Object.keys(data)[0]].sessionId);
      }
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const fetchActivity = async (id: string) => {
    try {
      const res = await fetch(`/api/sessions/${id}`);
      const data = await res.json();
      setActivity(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedSessionId) {
      fetchActivity(selectedSessionId);
    }
  }, [selectedSessionId]);

  const currentSession = selectedSessionId 
    ? Object.values(sessions).find(s => s.sessionId === selectedSessionId)
    : null;

  if (loading) {
     return <div className="h-screen w-full flex items-center justify-center bg-love-50 text-love-400">Loading Knowledge Broker...</div>;
  }

  return (
    <div className="h-screen bg-love-50 flex text-love-900 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-80 glass border-r border-love-100 flex flex-col shrink-0 z-20">
        <div className="p-6 border-b border-love-100 flex items-center gap-3">
          <div className="w-10 h-10 bg-love-500 rounded-full flex items-center justify-center animate-heartbeat heart-glow">
            <Heart className="text-white fill-white" size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Knowledge Broker</h1>
            <a 
              href="https://farcaster.xyz/zackmendel" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xs text-love-500 font-medium flex items-center gap-1 hover:underline transition-all"
            >
              <Network size={10} /> Live on Farcaster
            </a>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <p className="text-xs font-semibold text-love-400 uppercase px-2 mb-2">My Agents</p>
          {Object.entries(sessions).map(([key, session]) => (
            <button
              key={key} 
              onClick={() => setSelectedSessionId(session.sessionId)}
              className={`w-full text-left p-3 rounded-xl transition-all flex items-center gap-3 ${
                selectedSessionId === session.sessionId 
                  ? 'bg-love-500 text-white shadow-lg shadow-love-200' 
                  : 'hover:bg-love-100 text-love-700'
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${selectedSessionId === session.sessionId ? 'bg-white' : 'bg-love-300'}`} />
              <div className="flex-1 truncate">
                <p className="font-medium truncate">{session.label || key}</p>
                <p className={`text-xs ${selectedSessionId === session.sessionId ? 'text-love-100' : 'text-love-400'}`}>
                  {format(session.updatedAt, 'MMM d, HH:mm')}
                </p>
              </div>
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-love-100">
          <div className="p-4 bg-love-100 rounded-2xl flex items-center gap-3">
            <div className="w-8 h-8 bg-love-500/20 rounded-full flex items-center justify-center">
              <Shield className="text-love-500" size={16} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase">Gemini 3 Pro</p>
              <p className="text-[10px] text-love-500">Brain Active</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="glass border-b border-love-100 px-8 py-5 flex flex-col gap-4 shrink-0 z-10 relative">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                Activity Dashboard <span className="text-love-400 animate-bounce">💖</span>
              </h2>
              <p className="text-sm text-love-600 mt-2 max-w-2xl leading-relaxed">
                Your intelligent Knowledge Broker agent, autonomously synthesizing data and bridging insights across the Farcaster ecosystem.
              </p>
            </div>
            
            <div className="flex items-center gap-4 shrink-0">
               <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-love-300" size={16} />
                  <input 
                    type="text" 
                    placeholder="Search activity..." 
                    className="pl-10 pr-4 py-2 bg-love-100/50 border border-love-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-love-400 w-64"
                  />
               </div>
               <button className="w-10 h-10 rounded-full glass border border-love-200 flex items-center justify-center hover:bg-love-100 transition-colors">
                  <ExternalLink size={18} />
               </button>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
             <span className="text-xs font-bold uppercase text-love-300 tracking-wider">Tech Stack:</span>
             <TechBadge icon={<Code2 size={12} />} name="Next.js" />
             <TechBadge icon={<Sparkles size={12} />} name="Gemini Pro" />
             <TechBadge icon={<Network size={12} />} name="Farcaster" />
             <TechBadge icon={<Cpu size={12} />} name="Tailwind" />
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 flex flex-col p-8 gap-6 overflow-hidden">
          {/* Stats - Fixed Height */}
          <section className="grid grid-cols-4 gap-6 shrink-0">
            <StatsCard 
              icon={<Zap size={20} className="text-yellow-500" />} 
              label="Model" 
              value={currentSession?.model || 'Gemini 3'} 
              color="bg-yellow-50"
            />
            <StatsCard 
              icon={<MessageSquare size={20} className="text-blue-500" />} 
              label="Messages" 
              value={activity.filter(a => a.type === 'message').length.toString()} 
              color="bg-blue-50"
            />
            <StatsCard 
              icon={<Activity size={20} className="text-love-500" />} 
              label="Tokens Used" 
              value={currentSession?.totalTokens?.toLocaleString() || '0'} 
              color="bg-love-50"
            />
            <StatsCard 
              icon={<Shield size={20} className="text-green-500" />} 
              label="Status" 
              value="Healthy" 
              color="bg-green-50"
            />
          </section>

          {/* Activity Feed - Scrollable Container */}
          <section className="flex-1 flex flex-col min-h-0 glass rounded-2xl border border-love-100 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-love-50 bg-white/30 backdrop-blur-sm shrink-0 flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase text-love-400 tracking-wider flex items-center gap-2">
                <Activity size={14} /> Thought Stream
              </h3>
              <span className="text-[10px] bg-love-100 text-love-600 px-2 py-0.5 rounded-full">Live Feed</span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3 scroll-smooth">
              <AnimatePresence mode="popLayout">
                {activity.slice().reverse().map((event, i) => (
                  <motion.div
                    key={event.id || i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 glass rounded-xl border border-love-100 flex gap-4 items-start hover:shadow-md transition-shadow bg-white/40"
                  >
                    <div className={`mt-1 p-2 rounded-lg shrink-0 ${getEventColor(event.type)}`}>
                      {getEventIcon(event.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-bold uppercase tracking-widest text-love-300">{event.type.replace('_', ' ')}</span>
                        <span className="text-[10px] text-love-300 whitespace-nowrap ml-2">{format(new Date(event.timestamp), 'HH:mm:ss.SSS')}</span>
                      </div>
                      <div className="mt-1 text-sm text-love-800 break-words">
                        {renderEventContent(event)}
                      </div>
                    </div>
                  </motion.div>
                ))}
                {activity.length === 0 && (
                   <div className="h-full flex flex-col items-center justify-center text-love-300 opacity-50">
                      <MessageSquare size={48} className="mb-2" />
                      <p>Waiting for thoughts...</p>
                   </div>
                )}
              </AnimatePresence>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function TechBadge({ name, icon }: { name: string, icon?: any }) {
  return (
    <span className="px-3 py-1.5 bg-white/60 border border-love-200 rounded-lg text-xs font-semibold text-love-700 shadow-sm flex items-center gap-2 hover:bg-love-50 transition-colors cursor-default">
      {icon}
      {name}
    </span>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function StatsCard({ icon, label, value, color }: any) {
  return (
    <div className={`p-6 rounded-3xl glass border border-love-100 flex items-center gap-4 shadow-sm hover:shadow-md transition-all`}>
      <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center shrink-0`}>
        {icon}
      </div>
      <div>
        <p className="text-xs text-love-400 font-medium">{label}</p>
        <p className="text-lg font-bold">{value}</p>
      </div>
    </div>
  );
}

function getEventIcon(type: string) {
  switch (type) {
    case 'message': return <MessageSquare size={14} />;
    case 'model_change': return <Zap size={14} />;
    case 'thinking_level_change': return <Activity size={14} />;
    default: return <Heart size={14} />;
  }
}

function getEventColor(type: string) {
  switch (type) {
    case 'message': return 'bg-blue-100 text-blue-500';
    case 'model_change': return 'bg-yellow-100 text-yellow-500';
    case 'thinking_level_change': return 'bg-purple-100 text-purple-500';
    default: return 'bg-love-100 text-love-500';
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function renderEventContent(event: any) {
  if (event.type === 'message') {
    const role = event.message?.role;
    const content = event.message?.content?.[0]?.text || '';
    return (
      <div className="space-y-1">
        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${role === 'user' ? 'bg-blue-100 text-blue-600' : 'bg-love-100 text-love-600'}`}>
          {role?.toUpperCase()}
        </span>
        <p className="mt-1 leading-relaxed opacity-90">{content.length > 200 ? content.substring(0, 200) + '...' : content}</p>
      </div>
    );
  }
  if (event.type === 'model_change') {
    return <p>Switched model to <span className="font-bold text-love-600">{event.modelId}</span></p>;
  }
  if (event.type === 'thinking_level_change') {
    return <p>Reasoning depth adjusted to <span className="font-bold text-love-600 uppercase">{event.thinkingLevel}</span></p>;
  }
  return <p className="text-love-400 italic">System event captured</p>;
}