import React from 'react';
import { Sparkles, CheckCircle2, ShieldCheck, Zap, Smartphone } from 'lucide-react';

const RELEASES = [
  {
    version: 'v2.4',
    date: 'Latest Release',
    tag: 'UI & Mobile',
    tagCls: 'bg-orange-50 text-orange-700 border-orange-200',
    Icon: Smartphone,
    notes: [
      'Enhanced mobile Waiter workspace, compact menu cards, and bottom navigation bar.',
      'Added mobile slide-up Admin Checkout sheet with responsive item cards and sticky pay bar.',
      'Upgraded Inventory dashboard, separated all inventory forms, and enhanced Stock History.'
    ]
  },
  {
    version: 'v2.3',
    date: 'Security & Roles',
    tag: 'Security',
    tagCls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Icon: ShieldCheck,
    notes: [
      'Role permissions are enforced server-side across branch and settings endpoints.',
      'Hardened branch-scoped access controls and validation rules.'
    ]
  },
  {
    version: 'v2.2',
    date: 'Core Platform',
    tag: 'Performance',
    tagCls: 'bg-blue-50 text-blue-700 border-blue-200',
    Icon: Zap,
    notes: [
      'Live Socket.IO updates across Kitchen Display, Waiter App, and QR Table Ordering.',
      'Dashboard performance improvements and thermal receipt printing support.'
    ]
  }
];

const ReleaseNotes = () => (
  <div className="w-full max-w-4xl mx-auto px-1 sm:px-2 py-2 flex flex-col gap-5 pb-10">
    {/* Header */}
    <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex items-center gap-3.5">
      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
        <Sparkles size={20} />
      </div>
      <div>
        <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 m-0 tracking-tight">
          Release Notes
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 m-0 mt-0.5">
          Latest platform improvements, new features, and security updates.
        </p>
      </div>
    </div>

    {/* Timeline Cards */}
    <div className="flex flex-col gap-4">
      {RELEASES.map((rel) => {
        const Icon = rel.Icon;
        return (
          <div
            key={rel.version}
            className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col gap-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                  <Icon size={16} />
                </div>
                <div>
                  <span className="text-sm font-extrabold text-slate-900">{rel.version}</span>
                  <span className="text-xs text-slate-400 ml-2">{rel.date}</span>
                </div>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${rel.tagCls}`}>
                {rel.tag}
              </span>
            </div>

            <ul className="m-0 p-0 list-none flex flex-col gap-2">
              {rel.notes.map((line, i) => (
                <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-600">
                  <CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  </div>
);

export default ReleaseNotes;
