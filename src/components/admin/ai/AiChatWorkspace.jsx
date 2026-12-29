import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MessagesSquare,
  Plus,
  Send,
  Trash2,
  Copy,
  Check,
  FileText,
  FileSpreadsheet,
  Download,
  PanelLeftClose,
  PanelLeftOpen,
  MessageSquare,
  Search,
  Lock,
  Building2,
  Calendar,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Maximize2,
  Minimize2,
  X
} from 'lucide-react';
import aiApi from './aiApi.js';
import AiMarkdown from './AiMarkdown.jsx';
import { exportReportToPdf, exportReportToExcel, exportReportToCsv } from './reportExporters.js';

const QUICK_PROMPTS = [
  {
    title: 'Executive P&L Report',
    prompt: 'Give me a complete personalized Executive P&L Report with revenue, expenses, purchases, net profit, margin, and key action steps.'
  },
  {
    title: 'Compare All Branches',
    superOnly: true,
    prompt: 'Compare performance across all branches in a table (revenue, expenses, purchases, net profit, margin, orders) and tell me which branch needs attention.'
  },
  {
    title: 'Top & Slow Menu Items',
    prompt: 'Analyze our top-selling dishes and unavailable menu items. Suggest what to promote and what to fix.'
  },
  {
    title: 'Expense & Cost Audit',
    prompt: 'Audit our expenses and supplier purchases. Highlight the biggest cost drivers and give practical cost-saving suggestions.'
  },
  {
    title: 'Staff Performance',
    prompt: 'Give me a staff/waiter performance report ranked by invoices handled and revenue generated.'
  },
  {
    title: 'Low Stock & Restock Plan',
    prompt: 'List all low-stock ingredients right now and give me a prioritized restocking action list.'
  }
];

const formatDateInput = (d) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getPresetDates = (preset) => {
  const now = new Date();
  if (preset === 'today') {
    const s = formatDateInput(now);
    return { from: s, to: s };
  }
  if (preset === '7d') {
    const d = new Date(now);
    d.setDate(d.getDate() - 6);
    return { from: formatDateInput(d), to: formatDateInput(now) };
  }
  if (preset === '30d') {
    const d = new Date(now);
    d.setDate(d.getDate() - 29);
    return { from: formatDateInput(d), to: formatDateInput(now) };
  }
  return { from: '', to: '' };
};

const isToday = (iso) => {
  if (!iso) return false;
  const d = new Date(iso);
  const now = new Date();
  return d.toDateString() === now.toDateString();
};

// Persist AI workspace state across modal open/close & route switches
const workspaceCache = {
  branchKey: null,
  status: null,
  sessions: null,
  activeSessionId: null,
  messages: []
};

export default function AiChatWorkspace({
  compact = false,
  fullScreen = false,
  initialStatus = null,
  onExpandFull = null,
  onExitFull = null,
  onCloseDrawer = null
}) {
  const effectiveSeedStatus = initialStatus || workspaceCache.status;
  const [statusLoading, setStatusLoading] = useState(!effectiveSeedStatus);
  const [aiStatus, setAiStatus] = useState(effectiveSeedStatus);
  const [statusError, setStatusError] = useState('');

  const [sessions, setSessions] = useState(() => workspaceCache.sessions || []);
  const [activeSessionId, setActiveSessionId] = useState(() => workspaceCache.activeSessionId || null);
  const [messages, setMessages] = useState(() => workspaceCache.messages || []);
  const [loadingSession, setLoadingSession] = useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(() => !compact && (!fullScreen || window.innerWidth >= 768));
  useEffect(() => {
    setSidebarOpen(fullScreen ? window.innerWidth >= 768 : !compact);
  }, [fullScreen, compact]);
  const [searchQuery, setSearchQuery] = useState('');

  const [scope, setScope] = useState(() =>
    effectiveSeedStatus?.canAccessAllBranches ? 'all' : 'branch'
  );
  const [selectedBranchId, setSelectedBranchId] = useState(
    () => effectiveSeedStatus?.activeBranchId || effectiveSeedStatus?.branches?.[0]?.id || ''
  );
  const [datePreset, setDatePreset] = useState('30d');
  const [dateFrom, setDateFrom] = useState(() => getPresetDates('30d').from);
  const [dateTo, setDateTo] = useState(() => getPresetDates('30d').to);

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    workspaceCache.status = aiStatus;
    workspaceCache.sessions = sessions;
    workspaceCache.activeSessionId = activeSessionId;
    workspaceCache.messages = messages;
  }, [aiStatus, sessions, activeSessionId, messages]);

  const loadInitial = useCallback(async () => {
    const hasSeed = Boolean(initialStatus || workspaceCache.status);
    if (!hasSeed) setStatusLoading(true);
    setStatusError('');
    try {
      const [statusRes, sessionsRes] = await Promise.all([
        initialStatus ? Promise.resolve({ data: initialStatus }) : aiApi.getStatus(),
        aiApi.listSessions().catch(() => null)
      ]);
      const s = statusRes.data || {};
      const nextBranchKey = s.activeBranchId || null;
      if (workspaceCache.branchKey && nextBranchKey && workspaceCache.branchKey !== nextBranchKey) {
        workspaceCache.activeSessionId = null;
        workspaceCache.messages = [];
        setActiveSessionId(null);
        setMessages([]);
      }
      workspaceCache.branchKey = nextBranchKey;
      setAiStatus(s);
      setSelectedBranchId((prev) => prev || s.activeBranchId || s.branches?.[0]?.id || '');
      if (s.canAccessAllBranches) {
        setScope('all');
      } else {
        setScope('branch');
      }
      if (s.enabled && sessionsRes?.data?.sessions) {
        setSessions(sessionsRes.data.sessions);
      }
    } catch (err) {
      if (!hasSeed) {
        setStatusError(
          err.response?.data?.message || 'Unable to verify AI access for your account.'
        );
      }
    } finally {
      setStatusLoading(false);
    }
  }, [initialStatus]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleSelectSession = async (sessionId) => {
    setActiveSessionId(sessionId);
    setChatError('');
    setLoadingSession(true);
    try {
      const res = await aiApi.getSession(sessionId);
      const sess = res.data?.session;
      if (sess) {
        setMessages(sess.messages || []);
        if (aiStatus?.canAccessAllBranches) {
          setScope(sess.scope === 'all' ? 'all' : 'branch');
          if (sess.branchId) setSelectedBranchId(sess.branchId);
        }
      }
    } catch (err) {
      setChatError(err.response?.data?.message || 'Failed to load chat.');
    } finally {
      setLoadingSession(false);
    }
  };

  const handleNewChat = () => {
    setActiveSessionId(null);
    setMessages([]);
    setChatError('');
    setInput('');
    textareaRef.current?.focus();
  };

  const handleDeleteSession = async (e, id) => {
    e.stopPropagation();
    try {
      await aiApi.deleteSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
      if (activeSessionId === id) {
        setActiveSessionId(null);
        setMessages([]);
      }
    } catch (err) {
      setChatError(err.response?.data?.message || 'Failed to delete chat.');
    }
  };

  const handlePresetChange = (preset) => {
    setDatePreset(preset);
    if (preset !== 'custom') {
      const { from, to } = getPresetDates(preset);
      setDateFrom(from);
      setDateTo(to);
    }
  };

  const handleSend = async (customPrompt = null) => {
    const text = String(customPrompt ?? input).trim();
    if (!text || sending || !aiStatus?.enabled) return;

    setChatError('');
    if (!customPrompt) setInput('');

    const tempUserMsg = {
      _id: `temp-${Date.now()}`,
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
      meta: {
        scope,
        branchName:
          scope === 'all'
            ? `All Branches (${aiStatus.branches?.length || 0})`
            : aiStatus.branches?.find((b) => b.id === selectedBranchId)?.name || 'Active Branch'
      }
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setSending(true);

    try {
      const res = await aiApi.sendMessage({
        sessionId: activeSessionId,
        prompt: text,
        scope,
        branchId: scope === 'branch' ? selectedBranchId : null,
        dateFrom,
        dateTo
      });

      const { session, userMessage, assistantMessage } = res.data || {};
      if (session?.id) {
        setActiveSessionId(session.id);
        setSessions((prev) => {
          const rest = prev.filter((s) => s.id !== session.id);
          return [
            {
              id: session.id,
              title: session.title,
              scope: session.scope,
              branchId: session.branchId,
              updatedAt: session.updatedAt,
              createdAt: session.createdAt,
              lastMessage: assistantMessage?.content?.slice(0, 80) || ''
            },
            ...rest
          ];
        });
      }

      setMessages((prev) => [
        ...prev.filter((m) => m._id !== tempUserMsg._id),
        userMessage || tempUserMsg,
        assistantMessage
      ]);
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m._id !== tempUserMsg._id));
      setChatError(
        err.response?.data?.message || 'Failed to get AI response. Please try again.'
      );
      if (!customPrompt) setInput(text);
    } finally {
      setSending(false);
    }
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard error
    }
  };

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        (s.title || '').toLowerCase().includes(q) ||
        (s.lastMessage || '').toLowerCase().includes(q)
    );
  }, [sessions, searchQuery]);

  const todaySessions = filteredSessions.filter((s) => isToday(s.updatedAt));
  const earlierSessions = filteredSessions.filter((s) => !isToday(s.updatedAt));

  if (statusLoading) {
    return (
      <div className="w-full h-[540px] flex flex-col items-center justify-center bg-white border border-orange-100 rounded-2xl shadow-sm gap-3">
        <Loader2 className="animate-spin text-orange-500" size={28} />
        <p className="text-sm font-semibold text-slate-600">Loading Mero Restro AI Advisor...</p>
      </div>
    );
  }

  if (statusError) {
    return (
      <div className="w-full min-h-[380px] flex flex-col items-center justify-center bg-white border border-rose-200 rounded-2xl p-8 text-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
          <Lock size={22} />
        </div>
        <h2 className="text-base font-extrabold text-slate-900 m-0">AI Access Restricted</h2>
        <p className="text-sm text-slate-500 max-w-md m-0">{statusError}</p>
        {onCloseDrawer && (
          <button
            type="button"
            onClick={onCloseDrawer}
            className="mt-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
          >
            Close
          </button>
        )}
      </div>
    );
  }

  if (!aiStatus?.enabled) {
    return (
      <div className="w-full min-h-[420px] flex flex-col items-center justify-center bg-gradient-to-br from-orange-50/60 via-white to-amber-50/50 border border-orange-200/70 rounded-2xl p-8 text-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shadow-sm">
          <Lock size={26} />
        </div>
        <div className="space-y-1.5 max-w-md">
          <h2 className="text-lg font-extrabold text-slate-900 m-0">
            AI Advisor Not Enabled Yet
          </h2>
          <p className="text-sm text-slate-600 m-0 leading-relaxed">
            AI access for <strong>{aiStatus?.orgName || 'your restaurant'}</strong> is currently
            turned off. Please contact <strong>Mero Restro Central Control</strong> to enable the
            AI Finance &amp; Restaurant Advisor for your organization.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-orange-200 text-xs font-semibold text-orange-700">
          <ShieldCheck size={14} />
          Controlled from Central Control Admin → Restaurant Overview
        </div>
        {onCloseDrawer && (
          <button
            type="button"
            onClick={onCloseDrawer}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700"
          >
            Close
          </button>
        )}
      </div>
    );
  }

  const visibleQuickPrompts = QUICK_PROMPTS.filter(
    (q) => !q.superOnly || aiStatus.canAccessAllBranches
  );

  const renderSessionGroup = (label, list) => {
    if (!list.length) return null;
    return (
      <div className="space-y-1">
        <div className="px-2.5 pt-2 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-orange-900/45">
          {label}
        </div>
        {list.map((sess) => {
          const isActive = sess.id === activeSessionId;
          return (
            <button
              key={sess.id}
              type="button"
              onClick={() => handleSelectSession(sess.id)}
              className={`group w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-left transition-colors ${isActive
                ? 'bg-orange-100/80 text-orange-950 font-bold'
                : 'text-slate-700 hover:bg-orange-50/70'
                }`}
            >
              <MessageSquare
                size={13}
                className={`shrink-0 ${isActive ? 'text-orange-600' : 'text-slate-400'}`}
              />
              <span className="flex-1 text-xs truncate">{sess.title}</span>
              <span
                role="button"
                tabIndex={0}
                title="Delete chat"
                onClick={(e) => handleDeleteSession(e, sess.id)}
                onKeyDown={(e) => e.key === 'Enter' && handleDeleteSession(e, sess.id)}
                className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-rose-100 text-slate-400 hover:text-rose-600 transition-opacity"
              >
                <Trash2 size={12} />
              </span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div
      className={`relative w-full min-h-0 flex overflow-hidden bg-white ${fullScreen ? 'h-full rounded-none' : compact ? 'h-full rounded-none sm:rounded-2xl border border-orange-100/90' : 'h-[calc(100vh-116px)] min-h-[600px] rounded-2xl border border-orange-100/90'} shadow-sm`}
    >
      {/* Left ChatGPT-Style Sidebar */}
      {sidebarOpen && (
        <aside className={`w-[260px] shrink-0 bg-orange-50 border-r border-orange-100 flex flex-col ${fullScreen ? 'absolute inset-y-0 left-0 z-10 shadow-lg md:static md:shadow-none' : ''}`}>
          <div className="p-3 border-b border-orange-100/80 flex items-center gap-2">
            <button
              type="button"
              onClick={handleNewChat}
              className="flex-1 h-9 px-3 rounded-xl bg-white hover:bg-orange-50 border border-orange-200/80 text-xs font-bold text-slate-800 flex items-center gap-2 shadow-2xs transition-colors"
            >
              <Plus size={15} className="text-orange-500" />
              New Chat
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              title="Collapse sidebar"
              className="w-9 h-9 rounded-xl bg-white hover:bg-orange-50 border border-orange-100 flex items-center justify-center text-slate-500"
            >
              <PanelLeftClose size={15} />
            </button>
          </div>

          <div className="px-3 pt-2.5 pb-1">
            <div className="flex items-center gap-1.5 bg-white border border-orange-100 rounded-xl px-2.5 h-8">
              <Search size={12} className="text-slate-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chats..."
                className="w-full bg-transparent text-xs outline-none text-slate-700 placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-2 py-2 space-y-2">
            {filteredSessions.length === 0 ? (
              <div className="px-3 py-8 text-center text-xs text-slate-400">
                No chat history yet. Start a conversation to save reports.
              </div>
            ) : (
              <>
                {renderSessionGroup('Today', todaySessions)}
                {renderSessionGroup('Previous', earlierSessions)}
              </>
            )}
          </div>

          <div className="p-3 border-t border-orange-100/80 bg-white/70">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                <MessagesSquare size={14} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-slate-800 m-0 truncate">
                  {aiStatus.orgName}
                </p>
                <p className="text-[10px] font-semibold text-orange-600 m-0 uppercase tracking-wide">
                  {aiStatus.canAccessAllBranches ? 'Super Admin • All Branches' : 'Admin • Active Branch'}
                </p>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* Main Chat Panel */}
      <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-white">
        {/* Top Control Bar */}
        <header className="shrink-0 px-3 sm:px-4 py-2.5 border-b border-orange-100/80 bg-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                title="Open chat history"
                className="w-8 h-8 rounded-lg hover:bg-orange-50 border border-orange-100 flex items-center justify-center text-slate-600"
              >
                <PanelLeftOpen size={15} />
              </button>
            )}
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-sm shrink-0">
              <MessagesSquare size={15} />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold text-slate-900 m-0 leading-tight truncate">
                AI Advisor
              </h2>
              <p className="text-[11px] text-slate-500 m-0 leading-tight truncate">
                {aiStatus.providerConfigured
                  ? `Verified Local Insights`
                  // ? `${aiStatus.provider.toUpperCase()} • ${aiStatus.model}`
                  : 'Verified Local Insights'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Branch Scope Selector */}
            <div className="flex items-center gap-1 bg-orange-50/70 border border-orange-200/70 rounded-xl px-2 h-8">
              <Building2 size={12} className="text-orange-600 shrink-0" />
              {aiStatus.canAccessAllBranches ? (
                <select
                  value={scope === 'all' ? 'all' : selectedBranchId}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'all') {
                      setScope('all');
                    } else {
                      setScope('branch');
                      setSelectedBranchId(val);
                    }
                  }}
                  className="bg-transparent text-[11px] font-bold text-slate-800 outline-none cursor-pointer max-w-[160px]"
                >
                  <option value="all">All Branches ({aiStatus.branches?.length || 0})</option>
                  {(aiStatus.branches || []).map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="text-[11px] font-bold text-slate-700">
                  {aiStatus.branches?.[0]?.name || 'Active Branch'}
                </span>
              )}
            </div>

            {/* Date Preset */}
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200/80 rounded-xl px-2 h-8">
              <Calendar size={12} className="text-slate-400 shrink-0" />
              <select
                value={datePreset}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="bg-transparent text-[11px] font-bold text-slate-700 outline-none cursor-pointer"
              >
                <option value="today">Today</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="all">All Time</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            {datePreset === 'custom' && (
              <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-2 h-8">
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="bg-transparent text-[11px] font-semibold text-slate-700 outline-none"
                />
                <span className="text-slate-300 text-xs">–</span>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="bg-transparent text-[11px] font-semibold text-slate-700 outline-none"
                />
              </div>
            )}

            {onExpandFull && (
              <button
                type="button"
                onClick={onExpandFull}
                title="Open full AI workspace"
                className="w-8 h-8 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-600 flex items-center justify-center"
              >
                <Maximize2 size={14} />
              </button>
            )}
            {onExitFull && (
              <button type="button" onClick={onExitFull} title="Return to floating chat"
                aria-label="Return to floating chat"
                className="w-8 h-8 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-600 flex items-center justify-center">
                <Minimize2 size={14} />
              </button>
            )}
            {onCloseDrawer && (
              <button
                type="button"
                onClick={onCloseDrawer}
                title="Close AI chat"
                className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </header>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 bg-gradient-to-b from-orange-50/15 to-white">
          <div className="max-w-3xl mx-auto space-y-5">
            {loadingSession ? (
              <div className="py-16 flex flex-col items-center gap-2 text-slate-400">
                <Loader2 className="animate-spin text-orange-500" size={22} />
                <span className="text-xs font-semibold">Loading conversation...</span>
              </div>
            ) : messages.length === 0 ? (
              <div className="py-8 sm:py-12 space-y-6 text-center">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shadow-sm">
                  <MessagesSquare size={26} />
                </div>
                <div className="space-y-1.5">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 m-0 tracking-tight">
                    Ask anything about {aiStatus.orgName}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto m-0">
                    Personalized, data-verified reports grounded in your live sales, expenses,
                    purchases, menu, staff, and inventory — ready to download in PDF, Excel, or CSV.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left pt-2">
                  {visibleQuickPrompts.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => handleSend(item.prompt)}
                      className="p-3.5 rounded-2xl bg-white hover:bg-orange-50/60 border border-orange-100 hover:border-orange-300/70 transition-all shadow-2xs text-left group"
                    >
                      <div className="text-xs font-extrabold text-slate-800 group-hover:text-orange-700">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                        {item.prompt}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                const key = msg._id || `msg-${idx}`;
                return (
                  <div
                    key={key}
                    className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                        <MessagesSquare size={14} />
                      </div>
                    )}

                    <div className={isUser ? 'max-w-[82%]' : 'flex-1 min-w-0 max-w-[92%]'}>
                      <div
                        className={
                          isUser
                            ? 'bg-orange-500 text-white rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm shadow-sm'
                            : 'bg-white border border-orange-100 rounded-2xl rounded-tl-sm px-4 py-3.5 shadow-2xs'
                        }
                      >
                        {isUser ? (
                          <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                        ) : (
                          <AiMarkdown content={msg.content} />
                        )}
                      </div>

                      {!isUser && (
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {msg.meta?.branchName && (
                              <span className="px-2 py-0.5 rounded-full bg-orange-50 border border-orange-100 text-[10px] font-bold text-orange-700">
                                {msg.meta.branchName}
                              </span>
                            )}
                            {msg.meta?.provider && (
                              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold text-slate-600 uppercase">
                                {/* {msg.meta.provider} */}
                              </span>
                            )}
                            {(msg.meta?.groundedMetrics || []).slice(0, 3).map((gm) => (
                              <span
                                key={gm}
                                className="px-2 py-0.5 rounded-full bg-emerald-50 text-[10px] font-semibold text-emerald-700"
                              >
                                {gm}
                              </span>
                            ))}
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleCopy(key, msg.content)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-[10px] font-bold text-slate-600"
                            >
                              {copiedId === key ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
                              {copiedId === key ? 'Copied' : 'Copy'}
                            </button>
                            <button
                              type="button"
                              onClick={() => exportReportToPdf(msg)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200/80 text-[10px] font-bold text-rose-700"
                            >
                              <FileText size={11} />
                              PDF
                            </button>
                            <button
                              type="button"
                              onClick={() => exportReportToExcel(msg)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 text-[10px] font-bold text-emerald-700"
                            >
                              <FileSpreadsheet size={11} />
                              Excel
                            </button>
                            <button
                              type="button"
                              onClick={() => exportReportToCsv(msg)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200/80 text-[10px] font-bold text-amber-800"
                            >
                              <Download size={11} />
                              CSV
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {sending && (
              <div className="flex gap-3 items-start">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shrink-0">
                  <MessagesSquare size={14} className="animate-pulse" />
                </div>
                <div className="bg-white border border-orange-100 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Loader2 size={14} className="animate-spin text-orange-500" />
                  Analyzing live restaurant data and preparing your report...
                </div>
              </div>
            )}

            {chatError && (
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                <AlertCircle size={14} className="shrink-0" />
                <span>{chatError}</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Bottom Composer */}
        <footer className="shrink-0 px-3 sm:px-6 py-3 border-t border-orange-100/80 bg-white">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-end gap-2 bg-orange-50/40 border border-orange-200/90 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-500/15 rounded-2xl px-3 py-2 transition-all">
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={
                  aiStatus.canAccessAllBranches
                    ? 'Ask about profit, expenses, top dishes, staff, or request a branch/PDF/Excel report...'
                    : 'Ask about your branch revenue, expenses, menu, staff, or request a report...'
                }
                className="flex-1 bg-transparent resize-none outline-none text-sm text-slate-800 placeholder:text-slate-400 max-h-32 py-1"
              />
              <button
                type="button"
                disabled={!input.trim() || sending}
                onClick={() => handleSend()}
                className="w-9 h-9 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white flex items-center justify-center shrink-0 shadow-sm disabled:opacity-40 transition-all"
              >
                <Send size={15} />
              </button>
            </div>
            <p className="text-[10px] text-center text-slate-400 mt-1.5 mb-0">
              AI answers strictly from your live Mero Restro database. Download any report as PDF, Excel, or CSV.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
