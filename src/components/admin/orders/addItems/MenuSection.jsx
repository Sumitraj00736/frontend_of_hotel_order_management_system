import React, { useState } from 'react';
import { Search, Star, Plus, X } from 'lucide-react';

const MenuSection = ({
  addSearch,
  onSearchChange,
  addCategory,
  menuCategories,
  menuSubMenus,
  onCategoryChange,
  filteredMenus,
  onAdd,
  onCustomize,
  onClose,
  cartItemQuantities = {},
  disabled = false
}) => {
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden h-full">
      {/* Header Section */}
      <header className="px-5 py-4 border-b border-gray-100 bg-gray-50 shrink-0">
        <div className="flex items-center justify-between gap-4">
          {!isSearchExpanded ? (
            <>
              <h3 className="text-sm font-semibold text-gray-700">Dishes</h3>

              <div className="flex items-center gap-2">
                <button
                  className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition"
                  onClick={() => setIsSearchExpanded(true)}
                >
                  <Search size={16} />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2 w-full">
              <Search size={14} className="text-gray-400 shrink-0" />
              <input
                autoFocus
                type="text"
                className="flex-1 min-w-0 text-xs focus:outline-none bg-transparent"
                placeholder="Search dish name..."
                value={addSearch}
                onChange={(e) => onSearchChange(e.target.value)}
              />
              <button
                className="p-1 text-gray-400 hover:text-gray-600 transition"
                onClick={() => {
                  setIsSearchExpanded(false);
                  onSearchChange('');
                }}
              >
                <X size={14} />
              </button>
            </div>
          )}
        </div>

        {/* Submenu selections */}
        {menuSubMenus.length > 0 && (
          <div className="mt-2.5 flex gap-2">
            <select
              className="text-[11px] border border-gray-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
              onChange={(e) => onCategoryChange({ subMenu: e.target.value === 'all' ? '' : e.target.value })}
            >
              <option value="all">Sub Menu</option>
              {menuSubMenus.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        )}

        {/* Category Navigation Tabs */}
        <div className="flex gap-1.5 overflow-x-auto mt-3 pb-1 -mb-1 scrollbar-none">
          <button
            className={`flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full border transition shrink-0 ${addCategory === 'recommended'
              ? 'bg-primary border-primary text-white shadow-sm'
              : 'bg-white border-gray-200 text-gray-500 hover:border-primary/30'
              }`}
            onClick={() => onCategoryChange({ category: 'recommended' })}
          >
            <Star size={11} fill={addCategory === 'recommended' ? "white" : "none"} />
            <span>Recommended</span>
          </button>
          <button
            className={`px-3 py-1 text-xs font-semibold rounded-full border transition shrink-0 ${addCategory === 'All'
              ? 'bg-primary border-primary text-white shadow-sm'
              : 'bg-white border-gray-200 text-gray-500 hover:border-primary/30'
              }`}
            onClick={() => onCategoryChange({ category: 'All' })}
          >
            All
          </button>
          {menuCategories.filter(c => c !== 'All').map((c) => (
            <button
              key={c}
              className={`px-3 py-1 text-xs font-semibold rounded-full border transition shrink-0 ${addCategory === c
                ? 'bg-primary border-primary text-white shadow-sm'
                : 'bg-white border-gray-200 text-gray-500 hover:border-primary/30'
                }`}
              onClick={() => onCategoryChange({ category: c })}
            >
              {c}
            </button>
          ))}
        </div>
      </header>

      {/* Main Grid */}

      {/* Main Grid */}
      <main className="flex-1 overflow-y-auto p-4 bg-gray-50/50">
        <div className="flex justify-between items-center text-[12px] mb-3">
          <span className="font-bold text-gray-800">
            {addCategory === 'All' ? 'All Categories' : addCategory}
            {' '}({filteredMenus.length})
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {filteredMenus.map((m) => {
            const variantCount = m.variants?.length || 0;
            const hasAddOns = (m.addOns || []).some((row) => row && typeof row === 'object' && row.active !== false);
            const minPrice = variantCount
              ? Math.min(...m.variants.map((v) => v.price))
              : m.price;

            const itemQtyInCart = cartItemQuantities[m._id] || 0;
            const isUnavailable = m.isAvailable === false;
            const isButtonDisabled = disabled || isUnavailable;

            return (
              <div
                key={m._id}
                aria-disabled={isUnavailable || undefined}
                className={`relative bg-white border rounded-lg p-2 flex flex-col justify-between min-w-0 transition-all duration-200 ${
                  isUnavailable
                    ? 'border-gray-200 opacity-60 grayscale-[35%] cursor-not-allowed'
                    : itemQtyInCart > 0
                      ? 'border-primary/50 bg-primary/[0.02] hover:shadow-md'
                      : 'border-gray-200 hover:shadow-md'
                }`}
              >
                {/* Image and Diet Indicator */}
                <div className="relative flex items-center justify-between mb-1.5">
                  <div className="w-11 h-11 rounded-md overflow-hidden flex items-center justify-center bg-gray-50 shrink-0">
                    {m.imageUrl ? (
                      <img
                        src={m.imageUrl}
                        alt={m.name}
                        className="w-full h-full object-contain"
                        loading="lazy"
                      />
                    ) : (
                      <span className="text-primary font-bold text-lg">
                        {m.name.charAt(0)}
                      </span>
                    )}
                  </div>

                  {/* Veg / Non-Veg Indicator */}
                  <div
                    className={`w-[18px] h-[18px] rounded-sm border flex items-center justify-center ${m.isVeg
                        ? 'border-green-600'
                        : 'border-red-600'
                      }`}
                  >
                    <div
                      className={`w-2 h-2 rounded-full ${m.isVeg ? 'bg-green-600' : 'bg-red-600'
                        }`}
                    />
                  </div>

                  {/* Cart Quantity or Unavailable Badge */}
                  {isUnavailable ? (
                    <span className="absolute -top-1 -left-1 bg-slate-800 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                      Unavailable
                    </span>
                  ) : itemQtyInCart > 0 ? (
                    <span className="absolute -top-1 -left-1 bg-primary text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                      {itemQtyInCart}
                    </span>
                  ) : null}
                </div>

                {/* Menu Details */}
                <div className="min-w-0 flex-1">
                  <h4 className={`text-[12px] font-semibold leading-snug line-clamp-2 min-h-[30px] ${isUnavailable ? 'text-gray-500' : 'text-gray-800'}`}>
                    {m.name}
                  </h4>

                  <p className={`text-[13px] font-bold mt-0.5 mb-2 ${isUnavailable ? 'text-gray-400' : 'text-red-600'}`}>
                    Rs {minPrice}
                    {variantCount > 0 &&
                      ` - Rs ${Math.max(...m.variants.map(v => v.price))}`}
                  </p>
                </div>

                {/* Add Button */}
                <div className="relative mt-auto">
                  <button
                    disabled={isButtonDisabled}
                    className="w-full h-9 rounded-md border border-gray-300 bg-gray-50 text-gray-900 text-[12px] font-semibold hover:bg-primary hover:text-white hover:border-primary active:scale-[0.98] transition-all disabled:opacity-50 disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed disabled:hover:bg-slate-100 disabled:hover:text-slate-500 disabled:hover:border-gray-300"
                    onClick={() => {
                      if (isButtonDisabled) return;
                      if (variantCount > 0 || hasAddOns) {
                        onCustomize(m);
                      } else {
                        onAdd({
                          menuItem: m,
                          quantity: 1,
                          priceAtOrderTime: m.price || 0
                        });
                      }
                    }}
                  >
                    {isUnavailable ? 'Unavailable' : 'Add'}
                  </button>

                  {variantCount > 0 && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 translate-y-1/2 bg-gray-100 border border-gray-200 rounded px-2 text-[9px] text-gray-600 whitespace-nowrap">
                      {variantCount} {variantCount === 1 ? 'option' : 'options'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

    </div>
  );
};

export default MenuSection;
