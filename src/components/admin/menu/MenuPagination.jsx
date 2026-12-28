import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';

const buildPageList = (current, total) => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = [1];
  if (current > 3) pages.push('...');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
};

export default function MenuPagination({ catalog, label = 'items' }) {
  const { pagination, page = 1, setPage, loading, error, refresh } = catalog;
  const total = pagination?.total ?? 0;
  const limit = pagination?.limit ?? 10;
  const totalPages = Math.max(1, pagination?.totalPages || 1);
  const safePage = Math.min(Math.max(1, page), totalPages);

  const startItem = total === 0 ? 0 : (safePage - 1) * limit + 1;
  const endItem = Math.min(total, safePage * limit);

  const pageNumbers = useMemo(() => buildPageList(safePage, totalPages), [safePage, totalPages]);

  return (
    <nav
      aria-label="Pagination"
      className="mt-4 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <div role="status" className="text-xs font-medium text-slate-500">
        {error ? (
          <span className="inline-flex items-center gap-2 font-semibold text-rose-600">
            {error}
            <button
              type="button"
              onClick={refresh}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
            >
              <RefreshCw size={11} />
              Retry
            </button>
          </span>
        ) : loading ? (
          <span className="inline-flex items-center gap-2 text-slate-500">
            <RefreshCw size={12} className="animate-spin text-orange-500" />
            Loading page {safePage}…
          </span>
        ) : total === 0 ? (
          <span>No {label} found</span>
        ) : (
          <span>
            Showing <strong className="font-bold text-slate-900 tabular-nums">{startItem}</strong>–
            <strong className="font-bold text-slate-900 tabular-nums">{endItem}</strong> of{' '}
            <strong className="font-bold text-slate-900 tabular-nums">{total}</strong> {label}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-1.5 sm:justify-end">
        <button
          type="button"
          aria-label="Previous page"
          disabled={loading || safePage <= 1}
          onClick={() => setPage(Math.max(1, safePage - 1))}
          className="inline-flex h-8 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={14} />
          <span className="hidden sm:inline">Prev</span>
        </button>

        <div className="flex items-center gap-1">
          {pageNumbers.map((item, idx) =>
            item === '...' ? (
              <span key={`dots-${idx}`} className="px-1.5 text-xs font-bold text-slate-400">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                aria-current={item === safePage ? 'page' : undefined}
                disabled={loading}
                onClick={() => setPage(item)}
                className={
                  item === safePage
                    ? 'inline-flex h-8 min-w-[32px] items-center justify-center rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-2.5 text-xs font-extrabold text-white shadow-sm tabular-nums'
                    : 'inline-flex h-8 min-w-[32px] items-center justify-center rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-600 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 tabular-nums disabled:opacity-50'
                }
              >
                {item}
              </button>
            )
          )}
        </div>

        <button
          type="button"
          aria-label="Next page"
          disabled={loading || safePage >= totalPages}
          onClick={() => setPage(Math.min(totalPages, safePage + 1))}
          className="inline-flex h-8 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight size={14} />
        </button>
      </div>
    </nav>
  );
}
