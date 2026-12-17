import React, { useState } from 'react';
import { MessageSquare, Send, Clock, CheckCircle2 } from 'lucide-react';

const SupportFeedback = ({ items = [], onSubmit }) => {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e?.preventDefault();
    if (!message.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit?.({ subject: subject.trim(), message: message.trim() });
      setSubject('');
      setMessage('');
      setSent(true);
      setTimeout(() => setSent(false), 3000);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-1 sm:px-2 py-2 flex flex-col gap-5 pb-10">
      {/* Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
          <MessageSquare size={20} />
        </div>
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 m-0 tracking-tight">
            Support & Feedback
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 m-0 mt-0.5">
            Share feature requests, report issues, and track your submitted requests.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Form Card */}
        <form
          onSubmit={submit}
          className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/60">
            <h2 className="text-sm font-extrabold text-slate-900 m-0">Share Feedback</h2>
            <p className="text-xs text-slate-500 m-0">We review every message from your branch</p>
          </div>

          <div className="p-5 flex flex-col gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Subject</label>
              <input
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15"
                placeholder="e.g. Receipt printer alignment, Feature request"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Message <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={4}
                required
                className="w-full p-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 resize-y"
                placeholder="Describe your feedback or issue in detail..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            {sent && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                <CheckCircle2 size={14} />
                <span>Feedback submitted successfully!</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !message.trim()}
              className="w-full h-10 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold shadow-sm inline-flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
            >
              <Send size={14} />
              <span>{submitting ? 'Sending...' : 'Send Feedback'}</span>
            </button>
          </div>
        </form>

        {/* Recent Requests */}
        <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 m-0">
                Recent Requests ({items.length})
              </h2>
              <p className="text-xs text-slate-500 m-0">Messages logged by your branch</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {items.length === 0 ? (
              <div className="p-10 text-center flex flex-col items-center gap-2 text-slate-400">
                <MessageSquare size={26} className="opacity-40" />
                <div className="text-sm font-bold text-slate-700">No feedback yet</div>
                <p className="text-xs text-slate-500 m-0">Your submitted messages will appear here.</p>
              </div>
            ) : (
              items.map((item) => (
                <div key={item._id} className="p-4 sm:px-5 hover:bg-slate-50/70 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {item.subject || 'Support Request'}
                      </div>
                      {item.message && (
                        <p className="text-xs text-slate-600 mt-1 mb-0 line-clamp-2">
                          {item.message}
                        </p>
                      )}
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-bold uppercase shrink-0">
                      {item.status || 'open'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-2">
                    <Clock size={11} />
                    <span>{new Date(item.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportFeedback;
