import React from 'react';
import { Plus, Minus, Utensils, Clock } from 'lucide-react';

const getDietDot = (type) => {
  const t = String(type || '').toLowerCase();
  if (t === 'veg') return 'border-emerald-600 text-emerald-600';
  if (t === 'non-veg') return 'border-rose-600 text-rose-600';
  if (t === 'vegan') return 'border-teal-600 text-teal-600';
  return null;
};

const isObjectId = (val) => typeof val === 'string' && /^[a-f\d]{24}$/i.test(val.trim());

const getCategoryName = (item) => {
  if (item?.category?.name) return item.category.name;
  if (item?.categoryName) return item.categoryName;
  if (typeof item?.category === 'string' && item.category.trim() && !isObjectId(item.category)) {
    return item.category.trim();
  }
  if (item?.subMenu?.name) return item.subMenu.name;
  return 'Menu';
};

const GuestMenuCard = ({ item, qty = 0, onAdd, onRemove }) => {
  const catName = getCategoryName(item);
  const dietClass = getDietDot(item.type);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-orange-200 transition-all overflow-hidden flex flex-col">
      {/* Image Header */}
      <div className="relative h-28 sm:h-36 bg-slate-100 overflow-hidden">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50 text-orange-400">
            <Utensils size={22} />
          </div>
        )}

        {dietClass && (
          <span
            className={`absolute top-2 left-2 w-4 h-4 sm:w-5 sm:h-5 rounded bg-white/95 border-2 flex items-center justify-center shadow-sm ${dietClass}`}
            title={item.type}
          >
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-current" />
          </span>
        )}

        <span className="absolute bottom-2 left-2 px-1.5 sm:px-2 py-0.5 rounded-md bg-slate-900/70 backdrop-blur-sm text-white text-[9px] sm:text-[10px] font-bold max-w-[85%] truncate">
          {catName}
        </span>
      </div>

      {/* Content */}
      <div className="p-2.5 sm:p-4 flex flex-col flex-1 gap-1.5">
        <div className="flex items-start justify-between gap-1.5">
          <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug m-0 line-clamp-2">{item.name}</h3>
          {item.preparationTimeMinutes > 0 && (
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400 shrink-0 mt-0.5">
              <Clock size={10} /> {item.preparationTimeMinutes}m
            </span>
          )}
        </div>

        {item.description && (
          <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-2 m-0 leading-snug">{item.description}</p>
        )}

        <div className="mt-auto pt-2 border-t border-slate-100 flex items-center justify-between gap-1.5">
          <div className="text-xs sm:text-sm font-black text-slate-900 whitespace-nowrap">
            Rs {Number(item.price || 0).toLocaleString()}
          </div>

          {qty > 0 ? (
            <div className="inline-flex items-center gap-1 sm:gap-2 bg-orange-50 border border-orange-200 rounded-xl p-0.5 sm:p-1">
              <button
                type="button"
                onClick={() => onRemove(item._id)}
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-white text-orange-600 hover:bg-orange-100 flex items-center justify-center shadow-sm transition-colors"
                aria-label={`Remove ${item.name}`}
              >
                <Minus size={12} />
              </button>
              <span className="min-w-[14px] text-center text-[11px] sm:text-xs font-extrabold text-orange-700">{qty}</span>
              <button
                type="button"
                onClick={() => onAdd(item._id)}
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-orange-500 text-white hover:bg-orange-600 flex items-center justify-center shadow-sm transition-colors"
                aria-label={`Add ${item.name}`}
              >
                <Plus size={12} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onAdd(item._id)}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-[11px] sm:text-xs font-bold shadow-sm transition-all"
            >
              <Plus size={12} /> Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default GuestMenuCard;
