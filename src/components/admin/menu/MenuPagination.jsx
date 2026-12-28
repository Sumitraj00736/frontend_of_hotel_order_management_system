import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function MenuPagination({ catalog }) {
  const { pagination, page, setPage, loading, error, refresh } = catalog;
  const totalPages = pagination?.totalPages || 1;
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
      <span role="status">{error || (loading ? 'Loading menu page…' : `Page ${page} of ${totalPages} · ${pagination?.total || 0} results`)}</span>
      <div className="flex items-center gap-2">
        {error && <button type="button" onClick={refresh} className="font-semibold text-orange-600">Retry</button>}
        <button type="button" aria-label="Previous page" disabled={loading || page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border p-2 disabled:opacity-40"><ChevronLeft size={16} /></button>
        <span className="tabular-nums">{page} / {totalPages}</span>
        <button type="button" aria-label="Next page" disabled={loading || page >= totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border p-2 disabled:opacity-40"><ChevronRight size={16} /></button>
      </div>
    </div>
  );
}
