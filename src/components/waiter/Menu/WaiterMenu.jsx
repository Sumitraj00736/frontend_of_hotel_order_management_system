import React, { useMemo, useState } from 'react';
import {
  UtensilsCrossed,
  Search,
  Plus,
  X,
  ChevronDown,
  Bike,
  ShoppingBag,
  ShoppingCart,
} from 'lucide-react';

const ORDER_TYPE_OPTIONS = [
  { id: 'dine_in', label: 'Dine In Order', desc: 'Assign to a dining table', icon: UtensilsCrossed },
  { id: 'delivery', label: 'Delivery Order', desc: 'Dispatch to an address', icon: Bike },
  { id: 'takeaway', label: 'Take Away', desc: 'Counter takeaway order', icon: ShoppingBag },
  { id: 'pickup', label: 'Pick Up', desc: 'Customer self-pickup', icon: ShoppingCart },
];

const WaiterMenu = ({
  menuItems = [],
  onAdd = () => {},
  onCustomize,
  search,
  onSearch,
  onCreateOrder,
  showHeader = true,
}) => {
  const selectItem = (item) => {
    const hasAddOns = (item.addOns || []).some((row) => row && typeof row === 'object' && row.active !== false);
    if (onCustomize && (item.variants?.length || hasAddOns)) onCustomize(item);
    else onAdd(item);
  };
  const [localSearch, setLocalSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showOrderDropdown, setShowOrderDropdown] = useState(false);

  const query = search !== undefined ? search : localSearch;
  const handleQueryChange = (val) => {
    if (onSearch) onSearch(val);
    else setLocalSearch(val);
  };

  const categories = useMemo(() => {
    const names = new Set(['All']);
    (menuItems || []).forEach((item) => {
      const catName =
        typeof item.category === 'object' ? item.category?.name : item.category;
      if (catName) names.add(catName);
    });
    return Array.from(names);
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    const q = String(query || '').trim().toLowerCase();
    return (menuItems || []).filter((item) => {
      const catName =
        typeof item.category === 'object'
          ? item.category?.name || 'General'
          : item.category || 'General';
      if (selectedCategory !== 'All' && catName !== selectedCategory) return false;
      if (!q) return true;
      return (
        String(item.name || '').toLowerCase().includes(q) ||
        catName.toLowerCase().includes(q)
      );
    });
  }, [menuItems, query, selectedCategory]);

  return (
    <div className="p-3 sm:p-5 space-y-4">
      {showHeader && (
        <header className="relative z-30 bg-white border border-slate-200/80 rounded-2xl px-4 sm:px-5 py-4 shadow-sm space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
                <UtensilsCrossed size={20} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight m-0">
                    Menu
                  </h1>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-50 text-orange-600 border border-orange-200/70">
                    {filteredItems.length} {filteredItems.length === 1 ? 'Dish' : 'Dishes'}
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-500 m-0 mt-0.5">
                  Browse dishes, filter by category, and start orders instantly
                </p>
              </div>
            </div>

            <div className="flex items-center flex-wrap gap-2">
              <div className="relative flex items-center flex-1 sm:flex-initial sm:w-56">
                <Search size={15} className="absolute left-3 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => handleQueryChange(e.target.value)}
                  placeholder="Search menu items..."
                  className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-8 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-orange-500 focus:bg-white transition"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => handleQueryChange('')}
                    className="absolute right-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {onCreateOrder && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowOrderDropdown((v) => !v)}
                    className="h-10 inline-flex items-center gap-1.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-bold shadow-sm shadow-orange-500/20 transition cursor-pointer"
                  >
                    <Plus size={15} />
                    <span>Create Order</span>
                    <ChevronDown size={13} className={showOrderDropdown ? 'rotate-180 transition-transform' : 'transition-transform'} />
                  </button>

                  {showOrderDropdown && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setShowOrderDropdown(false)}
                      />
                      <div className="absolute right-0 top-full mt-2 z-50 bg-white rounded-2xl shadow-xl border border-slate-200 p-2.5 w-60 space-y-1">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 pb-1">
                          Select Order Mode
                        </div>
                        {ORDER_TYPE_OPTIONS.map((opt) => {
                          const Icon = opt.icon;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                setShowOrderDropdown(false);
                                onCreateOrder(opt.id);
                              }}
                              className="flex items-center gap-2.5 w-full text-left px-2.5 py-2 rounded-xl hover:bg-orange-50/70 transition cursor-pointer"
                            >
                              <span className="w-8 h-8 rounded-lg bg-orange-50 border border-orange-100 text-orange-500 flex items-center justify-center shrink-0">
                                <Icon size={15} />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-xs font-bold text-slate-800">{opt.label}</span>
                                <span className="block text-[10px] text-slate-400 truncate">{opt.desc}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {categories.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pt-1 border-t border-slate-100">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition shrink-0 whitespace-nowrap cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-orange-500 border-orange-500 text-white shadow-xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-orange-300 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </header>
      )}

      {filteredItems.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl py-16 px-4 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mx-auto mb-3">
            <UtensilsCrossed size={22} />
          </div>
          <h4 className="text-sm font-extrabold text-slate-800 m-0">No dishes available</h4>
          <p className="text-xs text-slate-400 mt-1 mb-0">
            Try changing your search or category filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5" role="list">
          {filteredItems.map((item) => {
            const categoryName =
              typeof item.category === 'object'
                ? item.category?.name || 'General'
                : item.category || 'General';
            const hasVariants = item.variants?.length > 0;
            const minPrice = hasVariants
              ? Math.min(...item.variants.map((v) => v.price))
              : typeof item.price === 'object'
                ? item.price.base || 0
                : item.price ?? 0;
            const isVeg = Boolean(item.isVeg);
            const isUnavailable = item.isAvailable === false;

            return (
              <article
                key={item._id || item.id || item.name}
                role="listitem"
                tabIndex={isUnavailable ? -1 : 0}
                aria-disabled={isUnavailable || undefined}
                onKeyDown={(e) => {
                  if (isUnavailable) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    selectItem(item);
                  }
                }}
                onClick={() => {
                  if (isUnavailable) return;
                  selectItem(item);
                }}
                aria-label={isUnavailable ? `${item.name} (Unavailable)` : `Add ${item.name}`}
                className={`bg-white border rounded-2xl overflow-hidden shadow-xs transition-all flex flex-col group ${
                  isUnavailable
                    ? 'border-slate-200 opacity-60 cursor-not-allowed grayscale-[35%]'
                    : 'border-slate-200/80 hover:shadow-md hover:border-orange-200 hover:-translate-y-0.5 cursor-pointer'
                }`}
              >
                <div className="relative h-32 bg-slate-100 overflow-hidden shrink-0">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className={`w-full h-full object-cover transition-transform duration-300 ${
                        isUnavailable ? '' : 'group-hover:scale-105'
                      }`}
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100/70 text-orange-400 font-extrabold text-3xl uppercase">
                      {item.name?.charAt(0) || 'M'}
                    </div>
                  )}

                  {isUnavailable && (
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-slate-900/75 text-white text-[10px] font-bold tracking-wide">
                      Unavailable
                    </span>
                  )}

                  <span
                    title={isVeg ? 'Veg' : 'Non-Veg'}
                    className={`absolute top-2.5 left-2.5 w-4 h-4 rounded-sm bg-white/95 border flex items-center justify-center shadow-xs ${
                      isVeg ? 'border-emerald-600' : 'border-rose-600'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                      }`}
                    />
                  </span>
                </div>

                <div className="p-3.5 flex-1 flex flex-col gap-2">
                  <div className="min-w-0">
                    <h3 className={`text-[13px] font-bold line-clamp-1 m-0 transition-colors ${isUnavailable ? 'text-slate-500' : 'text-slate-900 group-hover:text-orange-600'}`}>
                      {item.name}
                    </h3>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[10px] font-semibold">
                      {categoryName}
                    </span>
                  </div>

                  <div className="mt-auto pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className={`text-sm font-extrabold whitespace-nowrap tabular-nums ${isUnavailable ? 'text-slate-400' : 'text-slate-900'}`}>
                      Rs {Number(minPrice || 0).toLocaleString()}
                      {hasVariants ? '+' : ''}
                    </span>
                    <button
                      type="button"
                      disabled={isUnavailable}
                      aria-label={isUnavailable ? `${item.name} unavailable` : `Add ${item.name} to order`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isUnavailable) return;
                        selectItem(item);
                      }}
                      className={`inline-flex items-center gap-1 h-7 px-3 rounded-full text-[11px] font-bold shadow-xs transition shrink-0 ${
                        isUnavailable
                          ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                          : 'bg-orange-500 hover:bg-orange-600 text-white active:scale-95 cursor-pointer'
                      }`}
                    >
                      {isUnavailable ? (
                        'Disabled'
                      ) : (
                        <>
                          <Plus size={12} strokeWidth={2.75} />
                          Add
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default WaiterMenu;
