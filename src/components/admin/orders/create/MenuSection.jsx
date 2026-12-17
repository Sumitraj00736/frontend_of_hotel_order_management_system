import React from 'react';
import { LayoutGrid, Search, Star, Plus, X, Camera, SlidersHorizontal } from 'lucide-react';
import MobileChoiceDropdown from '../../../waiter/MobileChoiceDropdown.jsx';

const MenuSection = ({
  orderTableNumber,
  orderTargetName,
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
  allowViewToggle = false,
  cartItemQuantities = {}
}) => {
  return (
    <div
      className={`bg-white h-full min-h-0 flex flex-col overflow-hidden ${allowViewToggle ? 'waiter-menu-view' : ''}`}
    >
      {/* Header Section */}
      <header className="px-3 py-2 sm:px-4 sm:py-2.5 z-30 bg-white border-b border-gray-100 shrink-0">
        <div className="flex justify-between items-center gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <h1 className="text-sm sm:text-base font-extrabold text-gray-900 tracking-tight truncate m-0">
              Select Dishes
            </h1>
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-50 text-orange-600 text-[10px] sm:text-[11px] font-bold border border-orange-200 shrink-0">
              <LayoutGrid size={10} />
              <span>{orderTargetName || orderTableNumber || 'Walk-in'}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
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
            <div className="relative flex items-center bg-gray-50 border border-gray-200 rounded-lg px-2 h-8 w-32 sm:w-44 focus-within:border-orange-400 focus-within:bg-white transition-colors">
              <Search size={13} className="text-gray-400 shrink-0 mr-1.5" />
              <input
                type="text"
                className="w-full min-w-0 bg-transparent border-none outline-none text-xs text-gray-800 placeholder:text-gray-400"
                placeholder="Search..."
                value={addSearch}
                onChange={(e) => onSearchChange(e.target.value)}
              />
              {addSearch && (
                <button
                  type="button"
                  aria-label="Clear search"
                  className="text-gray-400 hover:text-gray-600 ml-1 shrink-0"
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
                className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-red-600 transition shrink-0"
                onClick={onClose}
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Sub-menu & Menu filter row */}
        <div className="mt-2 grid grid-cols-2 sm:flex items-center gap-2">
          <select
            className="w-full sm:w-auto border border-gray-200 rounded-lg px-2.5 h-8 text-xs bg-gray-50 text-gray-500 outline-none"
            disabled
          >
            <option>Default Menu</option>
          </select>
          <select
            className="w-full sm:w-auto border border-gray-200 rounded-lg px-2.5 h-8 text-xs bg-white text-gray-700 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none"
            onChange={(e) => onCategoryChange({ subMenu: e.target.value })}
          >
            <option value="all">All Sub Menus</option>
            {menuSubMenus.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* Category Tabs */}
        <div className="mt-2 flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
          <button
            type="button"
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-full border transition shrink-0 whitespace-nowrap ${
              addCategory === 'recommended'
                ? 'bg-orange-500 border-orange-500 text-white shadow-sm'
                : 'bg-white border-gray-200 text-gray-600 hover:border-orange-300 hover:text-gray-900'
            }`}
            onClick={() => onCategoryChange({ category: 'recommended' })}
          >
            <Star size={11} fill={addCategory === 'recommended' ? 'white' : 'none'} />
            <span>Recommended</span>
          </button>
          <button
            type="button"
            className={`inline-flex items-center px-2.5 py-1 text-[11px] font-bold rounded-full border transition shrink-0 whitespace-nowrap ${
              addCategory === 'all'
                ? 'bg-orange-500 border-orange-500 text-white shadow-sm'
                : 'bg-white border-gray-200 text-gray-600 hover:border-orange-300 hover:text-gray-900'
            }`}
            onClick={() => onCategoryChange({ category: 'all' })}
          >
            All
          </button>
          {menuCategories.map((c) => (
            <button
              type="button"
              key={c}
              className={`inline-flex items-center px-2.5 py-1 text-[11px] font-bold rounded-full border transition shrink-0 whitespace-nowrap ${
                addCategory === c
                  ? 'bg-orange-500 border-orange-500 text-white shadow-sm'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-orange-300 hover:text-gray-900'
              }`}
              onClick={() => onCategoryChange({ category: c })}
            >
              {c}
            </button>
          ))}
        </div>
      </header>

      {/* Main Grid */}
      <main className="pos-menu-scroll flex-1 min-h-0 overflow-y-auto p-2.5 sm:p-3.5 bg-gray-50/70">
        <div className="flex justify-between items-center mb-2">
          <span className="text-[11px] font-extrabold text-gray-500 uppercase tracking-wider">
            {addCategory === 'all' ? 'All Items' : addCategory}
          </span>
          <span className="text-[11px] font-semibold text-gray-400">
            {filteredMenus.length} {filteredMenus.length === 1 ? 'item' : 'items'} available
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3">
          {filteredMenus.map((m) => {
            const variantCount = m.variants?.length || 0;
            const minPrice = variantCount
              ? Math.min(...m.variants.map((v) => v.price))
              : m.price;
            const qtyInCart = cartItemQuantities[m._id] || 0;
            const categoryLabel =
              typeof m.category === 'object' ? m.category?.name : m.category;

            const handleQuickAdd = () => {
              if (variantCount > 0) onCustomize(m);
              else onAdd({ menuItem: m, quantity: 1, priceAtOrderTime: m.price || 0 });
            };

            return (
              <div
                key={m._id}
                onClick={handleQuickAdd}
                className="bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-all duration-150 flex flex-col overflow-hidden cursor-pointer group"
              >
                <div className="relative h-20 sm:h-24 w-full bg-gray-100 shrink-0 overflow-hidden">
                  <div className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-red-600/90 flex items-center justify-center text-white shadow-sm z-10">
                    <Camera size={11} strokeWidth={2.5} />
                  </div>

                  {qtyInCart > 0 && (
                    <span className="absolute top-1.5 right-1.5 z-10 min-w-[20px] h-5 px-1.5 rounded-full bg-orange-600 text-white text-[10px] font-extrabold flex items-center justify-center shadow">
                      {qtyInCart}
                    </span>
                  )}

                  {m.imageUrl ? (
                    <img
                      src={m.imageUrl}
                      alt={m.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-orange-50 text-orange-400 font-extrabold text-base">
                      {m.name?.charAt(0) || 'M'}
                    </div>
                  )}
                </div>

                <div className="p-2 sm:p-2.5 flex-1 flex flex-col gap-1">
                  <div className="min-w-0">
                    <h4 className="font-bold text-gray-900 text-xs sm:text-[13px] leading-tight truncate m-0 group-hover:text-orange-600 transition-colors">
                      {m.name}
                    </h4>
                    <div className="text-[10px] text-gray-400 truncate mt-0.5">
                      {categoryLabel || 'Menu Item'}
                    </div>
                  </div>

                  <div className="flex justify-between items-center gap-1.5 mt-auto pt-1">
                    <span className="font-extrabold text-xs sm:text-[13px] text-gray-900">
                      Rs {minPrice}
                    </span>
                    <button
                      type="button"
                      aria-label={`Add ${m.name}`}
                      className="inline-flex items-center gap-0.5 px-2.5 h-6 rounded-full bg-orange-500 hover:bg-orange-600 text-white text-[11px] font-bold shadow-sm active:scale-95 transition-all shrink-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleQuickAdd();
                      }}
                    >
                      <Plus size={12} strokeWidth={2.75} />
                      <span>Add</span>
                    </button>
                  </div>

                  {variantCount > 0 && (
                    <button
                      type="button"
                      className="mt-1 w-full inline-flex items-center justify-center gap-1 py-1 rounded-lg bg-orange-50/80 hover:bg-orange-100 text-orange-700 border border-orange-100 text-[10px] font-bold transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCustomize(m);
                      }}
                    >
                      <SlidersHorizontal size={10} />
                      <span>Customize</span>
                    </button>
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
