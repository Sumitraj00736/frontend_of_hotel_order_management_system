import React from 'react';
import { Search, X, LayoutGrid } from 'lucide-react';

const DIETARY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'veg', label: 'Veg' },
  { id: 'non-veg', label: 'Non-Veg' },
  { id: 'vegan', label: 'Vegan' },
];

const GuestMenuFilters = ({
  search,
  onSearchChange,
  categories = [],
  selectedCategory,
  onSelectCategory,
  dietaryFilter,
  onDietaryChange,
}) => {
  return (
    <section className="max-w-5xl mx-auto px-3 sm:px-4 pt-4 pb-2 flex flex-col gap-3">
      {/* Search & Dietary Row */}
      <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search dishes, drinks, or categories..."
            className="w-full h-10 pl-9 pr-9 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-orange-500 shadow-sm transition-all"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 border border-slate-200/70 rounded-xl self-start">
          {DIETARY_FILTERS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => onDietaryChange(d.id)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all ${
                dietaryFilter === d.id
                  ? 'bg-white text-orange-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category Section */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3 shadow-sm">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-1.5">
            <LayoutGrid size={14} className="text-orange-500" />
            <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 m-0">Categories</h3>
          </div>
          <span className="text-[11px] font-semibold text-slate-400">{categories.length} total</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-none">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-orange-500 border-orange-500 text-white shadow-sm'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-orange-300'
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all shrink-0 ${
                selectedCategory === cat
                  ? 'bg-orange-500 border-orange-500 text-white shadow-sm'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-orange-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GuestMenuFilters;
