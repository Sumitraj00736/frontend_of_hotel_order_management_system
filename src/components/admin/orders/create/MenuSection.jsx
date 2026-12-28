import React from 'react';
import { LayoutGrid, Search, Star, Plus, X, SlidersHorizontal, UtensilsCrossed } from 'lucide-react';
import MobileChoiceDropdown from '../../../waiter/MobileChoiceDropdown.jsx';

const MenuSection = ({
  orderTableNumber,
  orderTargetName,
  addSearch,
  onSearchChange,
  addCategory,
  menuCategories = [],
  menuSubMenus = [],
  onCategoryChange,
  filteredMenus = [],
  onAdd,
  onCustomize,
  onClose,
  allowViewToggle = false,
  cartItemQuantities = {}
}) => {
  return (
    <div
      className={`bg-white h-full min-h-0 flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 shadow-sm ${
        allowViewToggle ? 'waiter-menu-view' : ''
      }`}
    >
      {/* Header Section */}
      <header className="px-4 py-3 z-30 bg-white border-b border-slate-100 shrink-0 space-y-2.5">
        <div className="flex flex-wrap justify-between items-center gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight truncate m-0">
              Select Dishes
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-600 text-[11px] font-bold border border-orange-200/80 shrink-0">
              <LayoutGrid size={11} />
              <span>{orderTargetName || orderTableNumber || 'Walk-in'}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-1 sm:flex-initial justify-end">
            {menuSubMenus.length > 0 && (
              <select
                aria-label="Filter by sub menu"
                className="hidden sm:block border border-slate-200 rounded-xl px-2.5 h-9 text-xs font-semibold bg-slate-50 text-slate-700 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none"
                onChange={(e) => onCategoryChange({ subMenu: e.target.value })}
              >
                <option value="all">All Sub Menus</option>
                {menuSubMenus.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            )}

            {allowViewToggle && (
              <MobileChoiceDropdown
                className="hidden md:flex"
                label="Dish category"
                value={addCategory}
                options={[
                  { value: 'recommended', label: 'Recommended', icon: <Star size={14} /> },
                  { value: 'all', label: 'All dishes', icon: <LayoutGrid size={14} /> },
                  ...menuCategories.map((category) => ({ value: category, label: category }))
                ]}
                onChange={(category) => onCategoryChange({ category })}
              />
            )}

            <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 h-9 w-full sm:w-52 focus-within:border-orange-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-orange-500/15 transition-all">
              <Search size={14} className="text-slate-400 shrink-0 mr-2" />
              <input
                type="text"
                className="w-full min-w-0 bg-transparent border-none outline-none text-xs font-medium text-slate-800 placeholder:text-slate-400"
                placeholder="Search dishes..."
                value={addSearch}
                onChange={(e) => onSearchChange(e.target.value)}
              />
              {addSearch && (
                <button
                  type="button"
                  aria-label="Clear search"
                  className="text-slate-400 hover:text-slate-600 ml-1 shrink-0 cursor-pointer"
                  onClick={() => onSearchChange('')}
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {typeof onClose === 'function' && (
              <button
                type="button"
                aria-label="Close menu"
                className="p-1.5 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-rose-600 transition shrink-0 cursor-pointer"
                onClick={onClose}
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-0.5">
          <button
            type="button"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold rounded-full border transition shrink-0 whitespace-nowrap cursor-pointer ${
              addCategory === 'recommended'
                ? 'bg-orange-500 border-orange-500 text-white shadow-sm shadow-orange-200'
                : 'bg-white border-slate-200 text-slate-600 hover:border-orange-300 hover:text-slate-900'
            }`}
            onClick={() => onCategoryChange({ category: 'recommended' })}
          >
            <Star size={11} fill={addCategory === 'recommended' ? 'white' : 'none'} />
            <span>Recommended</span>
          </button>
          <button
            type="button"
            className={`inline-flex items-center px-3 py-1.5 text-[11px] font-bold rounded-full border transition shrink-0 whitespace-nowrap cursor-pointer ${
              addCategory === 'all'
                ? 'bg-orange-500 border-orange-500 text-white shadow-sm shadow-orange-200'
                : 'bg-white border-slate-200 text-slate-600 hover:border-orange-300 hover:text-slate-900'
            }`}
            onClick={() => onCategoryChange({ category: 'all' })}
          >
            All
          </button>
          {menuCategories.map((c) => (
            <button
              type="button"
              key={c}
              className={`inline-flex items-center px-3 py-1.5 text-[11px] font-bold rounded-full border transition shrink-0 whitespace-nowrap cursor-pointer ${
                addCategory === c
                  ? 'bg-orange-500 border-orange-500 text-white shadow-sm shadow-orange-200'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-orange-300 hover:text-slate-900'
              }`}
              onClick={() => onCategoryChange({ category: c })}
            >
              {c}
            </button>
          ))}
        </div>
      </header>

      {/* Main Grid */}
      <main className="pos-menu-scroll flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 bg-slate-50/70">
        <div className="flex justify-between items-center mb-3">
          <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
            {addCategory === 'all' ? 'All Items' : addCategory}
          </span>
          <span className="text-[11px] font-semibold text-slate-400">
            {filteredMenus.length} {filteredMenus.length === 1 ? 'item' : 'items'} available
          </span>
        </div>

        {filteredMenus.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center bg-white rounded-2xl border border-dashed border-slate-200">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mb-2.5">
              <UtensilsCrossed size={22} />
            </div>
            <p className="text-sm font-bold text-slate-800 m-0">No dishes found</p>
            <p className="text-xs text-slate-400 mt-1 mb-0">
              Try a different search term or category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3">
            {filteredMenus.map((m) => {
              const variantCount = m.variants?.length || 0;
              const hasAddOns = (m.addOns || []).some((row) => row && typeof row === 'object' && row.active !== false);
              const minPrice = variantCount
                ? Math.min(...m.variants.map((v) => v.price))
                : m.price;
              const qtyInCart = cartItemQuantities[m._id] || 0;
              const categoryLabel =
                typeof m.category === 'object' ? m.category?.name : m.category;
              const isVeg = Boolean(m.isVeg);
              const isUnavailable = m.isAvailable === false;

              const handleQuickAdd = () => {
                if (isUnavailable) return;
                if (variantCount > 0 || hasAddOns) onCustomize(m);
                else onAdd({ menuItem: m, quantity: 1, priceAtOrderTime: m.price || 0 });
              };

              return (
                <article
                  key={m._id}
                  onClick={handleQuickAdd}
                  aria-disabled={isUnavailable || undefined}
                  className={`bg-white border rounded-2xl shadow-xs transition-all duration-150 flex flex-col overflow-hidden group ${
                    isUnavailable
                      ? 'border-slate-200 opacity-60 cursor-not-allowed grayscale-[35%]'
                      : qtyInCart > 0
                        ? 'border-orange-300 ring-1 ring-orange-200/70 hover:shadow-md hover:-translate-y-0.5 cursor-pointer'
                        : 'border-slate-200/80 hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 cursor-pointer'
                  }`}
                >
                  {/* Image */}
                  <div className="relative h-24 w-full bg-slate-100 shrink-0 overflow-hidden">
                    {m.imageUrl ? (
                      <img
                        src={m.imageUrl}
                        alt={m.name}
                        className={`w-full h-full object-cover transition-transform duration-300 ${
                          isUnavailable ? '' : 'group-hover:scale-105'
                        }`}
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 text-slate-400">
                        <span className="font-extrabold text-xl uppercase tracking-tight">
                          {m.name?.charAt(0) || 'M'}
                        </span>
                      </div>
                    )}

                    {/* Veg / Non-Veg dot */}
                    <span
                      title={isVeg ? 'Veg' : 'Non-Veg'}
                      className={`absolute top-2 left-2 w-4 h-4 rounded-sm bg-white/95 border flex items-center justify-center shadow-xs ${
                        isVeg ? 'border-emerald-600' : 'border-rose-600'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                        }`}
                      />
                    </span>

                    {isUnavailable ? (
                      <span className="absolute top-2 right-2 z-10 px-2 py-0.5 rounded-full bg-slate-900/75 text-white text-[10px] font-bold tracking-wide">
                        Unavailable
                      </span>
                    ) : qtyInCart > 0 ? (
                      <span className="absolute top-2 right-2 z-10 min-w-[22px] h-[22px] px-1.5 rounded-full bg-orange-500 text-white text-[10px] font-extrabold flex items-center justify-center shadow-sm">
                        {qtyInCart}
                      </span>
                    ) : null}
                  </div>

                  {/* Body */}
                  <div className="p-3 flex-1 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <div className="min-w-0">
                        <h4 className={`font-bold text-[13px] leading-snug line-clamp-1 m-0 transition-colors ${isUnavailable ? 'text-slate-500' : 'text-slate-900 group-hover:text-orange-600'}`}>
                          {m.name}
                        </h4>
                        <div className="text-[11px] font-medium text-slate-400 truncate mt-0.5">
                          {categoryLabel || 'Menu Item'}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center gap-2 mt-auto pt-2 border-t border-slate-100">
                      <span className={`font-extrabold text-[13px] whitespace-nowrap tabular-nums ${isUnavailable ? 'text-slate-400' : 'text-slate-900'}`}>
                        Rs {Number(minPrice || 0).toLocaleString()}
                      </span>
                      <button
                        type="button"
                        disabled={isUnavailable}
                        aria-label={isUnavailable ? `${m.name} unavailable` : `Add ${m.name}`}
                        className={`inline-flex items-center gap-1 px-2.5 h-7 rounded-full text-[11px] font-bold shadow-xs transition-all shrink-0 whitespace-nowrap ${
                          isUnavailable
                            ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            : 'bg-orange-500 hover:bg-orange-600 text-white active:scale-95 cursor-pointer'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuickAdd();
                        }}
                      >
                        {isUnavailable ? (
                          <span>Disabled</span>
                        ) : (
                          <>
                            <Plus size={12} strokeWidth={2.75} />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>

                    {(variantCount > 0 || hasAddOns) && (
                      <button
                        type="button"
                        disabled={isUnavailable}
                        className={`w-full h-7 inline-flex items-center justify-center gap-1.5 px-2 rounded-lg border text-[11px] font-semibold whitespace-nowrap transition-colors ${
                          isUnavailable
                            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200 cursor-pointer'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isUnavailable) return;
                          onCustomize(m);
                        }}
                      >
                        <SlidersHorizontal size={11} className="shrink-0 text-slate-400" />
                        <span>
                          Customize{hasAddOns ? ' · Extras' : ''}
                        </span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default MenuSection;
