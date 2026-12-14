import React, { useState } from 'react';
import { LayoutGrid, Search, Star, Plus, X, List, Grid2X2, Camera } from 'lucide-react';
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
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [menuView, setMenuView] = useState('grid');

  return (
    <div
      className={`bg-white h-[calc(100vh-48px)] flex flex-col ${allowViewToggle ? `waiter-menu-view waiter-menu-view-${menuView}` : ''}`}
    >
      {/* Header Section */}
      <header className="px-4 py-2.5 z-30 bg-white border-b border-gray-100 shadow-sm sticky top-0">
        <div className="flex justify-between items-start gap-4">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-extrabold text-gray-900 tracking-tight">Select Dishes</h1>
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-light text-primary text-xs font-bold border border-primary border-opacity-40">
              <LayoutGrid size={11} />
              <span>{orderTargetName || orderTableNumber || 'Walk-in'}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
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
            <button
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition shrink-0"
              onClick={() => setIsSearchExpanded(true)}
            >
              <Search size={20} />
            </button>
            <button
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-red-600 transition shrink-0"
              onClick={() => onClose()}
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Search Overlay */}
        {isSearchExpanded && (
          <div className="mt-3 flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-xl border border-gray-100 animate-[slide-down_0.15s_ease-out]">
            <Search size={18} className="text-gray-400 shrink-0" />
            <input
              autoFocus
              type="text"
              className="flex-1 min-w-0 bg-transparent border-none outline-none text-sm"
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
              <X size={20} />
            </button>
          </div>
        )}

        {/* Desktop Action Controls */}
        <div className="mt-3 flex items-center gap-3">
          <div className="flex items-center gap-2">
            <select
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-xs bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
              disabled
            >
              <option>Default Menu</option>
            </select>
            <select
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-xs bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
              onChange={(e) => onCategoryChange({ subMenu: e.target.value })}
            >
              <option value="all">Sub Menu</option>
              {menuSubMenus.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2 -mb-2 scrollbar-hide sm:scrollbar-default">
          <button
            className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition shrink-0 whitespace-nowrap ${
              addCategory === 'recommended'
                ? 'bg-red-600 border-red-600 text-white shadow-sm'
                : 'bg-white border-gray-200 text-gray-500 hover:border-primary/30 hover:text-gray-900'
            }`}
            onClick={() => onCategoryChange({ category: 'recommended' })}
          >
            <Star size={13} fill={addCategory === 'recommended' ? 'white' : 'none'} />
            <span>Recommended</span>
          </button>
          <button
            className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition shrink-0 whitespace-nowrap ${
              addCategory === 'all'
                ? 'bg-red-600 border-red-600 text-white shadow-sm'
                : 'bg-white border-gray-200 text-gray-500 hover:border-primary/30 hover:text-gray-900'
            }`}
            onClick={() => onCategoryChange({ category: 'all' })}
          >
            All
          </button>
          {menuCategories.map((c) => (
            <button
              key={c}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition shrink-0 whitespace-nowrap ${
                addCategory === c
                  ? 'bg-red-600 border-red-600 text-white shadow-sm'
                  : 'bg-white border-gray-200 text-gray-500 hover:border-primary/30 hover:text-gray-900'
              }`}
              onClick={() => onCategoryChange({ category: c })}
            >
              {c}
            </button>
          ))}
        </div>
      </header>

      {/* Main Grid */}
      <main className="flex-1 overflow-y-auto p-4 bg-gray-50/50">
        <div className="flex justify-between items-center mb-3">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">
            {addCategory === 'all' ? 'All Items' : addCategory}
          </span>
          <span className="text-xs text-gray-400">{filteredMenus.length} items</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredMenus.map((m) => {
            const variantCount = m.variants?.length || 0;
            const minPrice = variantCount
              ? Math.min(...m.variants.map((v) => v.price))
              : m.price;

            return (
              <div
                key={m._id}
                className="bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 flex flex-col h-full"
              >
                <div className="relative aspect-[4/3] w-full bg-gray-100 shrink-0 overflow-hidden group">
                  {/* Camera icon top-left */}
                  <div className="absolute top-2 left-2 w-6 h-6 rounded-full bg-red-600 flex items-center justify-center text-white shadow-sm z-10">
                    <Camera size={14} strokeWidth={2.5} />
                  </div>

                  {m.imageUrl ? (
                    <img
                      src={m.imageUrl}
                      alt={m.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-400 font-bold text-lg">
                      {m.name.charAt(0)}
                    </div>
                  )}

                  {/* Floating orange add button */}
                  <button
                    className="absolute bottom-4 right-4 z-20 w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white shadow-lg hover:bg-orange-600 active:scale-90 transition-all"
                    onClick={() => {
                      if (variantCount > 0) onCustomize(m);
                      else onAdd({ menuItem: m, quantity: 1, priceAtOrderTime: m.price || 0 });
                    }}
                  >
                    <Plus size={20} strokeWidth={2.5} />
                  </button>
                </div>

                <div className="p-3 flex-1 flex flex-col gap-1.5">
                  <h4 className="font-bold text-gray-800 text-sm leading-tight group-hover:text-primary transition-colors">
                    {m.name}
                  </h4>
                  <div className="flex justify-between items-end gap-2 mt-auto">
                    <span className="font-bold text-sm text-gray-700">Rs {minPrice}</span>
                    {variantCount > 0 && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold text-orange-600 bg-orange-50 border border-orange-100 uppercase tracking-tighter">
                        Custom
                      </span>
                    )}
                  </div>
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
