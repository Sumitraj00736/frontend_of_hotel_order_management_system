import React, { useEffect, useMemo, useState } from 'react';
import {
  UtensilsCrossed,
  Plus,
  Search,
  X,
  Upload,
  Pencil,
  CheckCircle2,
  XCircle,
  Layers,
  Image as ImageIcon
} from 'lucide-react';
import { uploadToCloudinary } from '../../../api/upload.js';

const AdminMenus = ({ menus = [], categories = [], menuForm, setMenuForm, onCreateMenu, onEditMenu, onQueryChange }) => {
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showForm, setShowForm] = useState(true);
  const [formError, setFormError] = useState('');
  useEffect(() => { onQueryChange?.({ search, category: categoryFilter }); }, [search, categoryFilter, onQueryChange]);

  const handleImage = async (file) => {
    try {
      setUploading(true);
      const url = await uploadToCloudinary(file);
      setMenuForm({ ...menuForm, imageUrl: url });
    } catch (error) {
      setFormError(error.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const filteredMenus = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menus.filter((m) => {
      if (categoryFilter !== 'all') {
        const cid = m.category?._id || m.category || '';
        if (String(cid) !== String(categoryFilter)) return false;
      }
      if (!q) return true;
      return String(m.name || '').toLowerCase().includes(q);
    });
  }, [menus, search, categoryFilter]);

  const stats = useMemo(() => {
    const total = menus.length;
    const available = menus.filter((m) => m.isAvailable !== false).length;
    const usedCats = new Set(menus.map((m) => m.category?._id || m.category).filter(Boolean)).size;
    return { total, available, usedCats };
  }, [menus]);

  const handleCreate = async () => {
    if (saving || uploading) return;
    if (!menuForm.name?.trim() || !menuForm.category || !menuForm.price) {
      setFormError('Please enter name, category, and price.');
      return;
    }
    setFormError('');
    setSaving(true);
    try {
      await onCreateMenu();
    } catch (err) {
      setFormError(err?.message || 'Failed to add menu item');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 md:p-6 flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
            <UtensilsCrossed size={21} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h4 className="text-xl font-extrabold text-slate-900 m-0">Menus</h4>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-50 text-orange-600 border border-orange-200/70">
                {stats.total} Items
              </span>
            </div>
            <p className="text-xs font-medium text-slate-500 mt-0.5 mb-0">
              Create, categorize, and showcase menu items with images and pricing
            </p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          <div className="relative flex items-center min-w-[210px]">
            <Search size={15} className="absolute left-3 text-slate-400 pointer-events-none" />
            <input
              type="text"
              className="w-full h-10 bg-slate-50 text-slate-800 text-xs font-semibold pl-9 pr-8 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 focus:bg-white transition-all"
              placeholder="Search menu items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="absolute right-2 text-slate-400 hover:text-slate-600 p-1"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <select
            className="h-10 px-3 text-xs font-semibold bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:border-orange-500"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="h-10 inline-flex items-center gap-1.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-sm shadow-orange-500/20 transition-all"
          >
            <Plus size={15} />
            {showForm ? 'Hide Form' : 'Add Menu'}
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <UtensilsCrossed size={18} />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Menu Items</div>
            <div className="text-lg font-extrabold text-slate-900">{stats.total}</div>
          </div>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 size={18} />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Available Now</div>
            <div className="text-lg font-extrabold text-slate-900">{stats.available}</div>
          </div>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Layers size={18} />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Active Categories</div>
            <div className="text-lg font-extrabold text-slate-900">{stats.usedCats}</div>
          </div>
        </div>
      </div>

      {/* Add Menu Form Card */}
      {showForm && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
            <div>
              <h6 className="text-sm font-extrabold text-slate-900 m-0">Add New Menu Item</h6>
              <p className="text-xs text-slate-500 m-0 mt-0.5">Fill in item details and upload a dish photo</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
            <div className="md:col-span-4">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Item Name *
              </label>
              <input
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-medium text-slate-800 focus:outline-none focus:border-orange-500 focus:bg-white transition-all"
                placeholder="e.g. Chicken Momo"
                value={menuForm.name}
                onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Category *
              </label>
              <select
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-medium text-slate-800 focus:outline-none focus:border-orange-500 focus:bg-white transition-all"
                value={menuForm.category}
                onChange={(e) => setMenuForm({ ...menuForm, category: e.target.value })}
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Price (Rs) *
              </label>
              <input
                type="number"
                min="0"
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-medium text-slate-800 focus:outline-none focus:border-orange-500 focus:bg-white transition-all"
                placeholder="0"
                value={menuForm.price}
                onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })}
              />
            </div>

            <div className="md:col-span-3 flex items-center gap-2">
              <label className="flex-1 h-10 inline-flex items-center justify-center gap-2 px-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:border-orange-400 hover:bg-orange-50/40 text-xs font-bold text-slate-700 cursor-pointer transition-all mb-0">
                <Upload size={14} className="text-orange-500" />
                {uploading ? 'Uploading...' : menuForm.imageUrl ? 'Change Photo' : 'Upload Photo'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleImage(e.target.files[0])}
                />
              </label>

              <button
                type="button"
                disabled={uploading || saving}
                onClick={handleCreate}
                className="h-10 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-sm disabled:opacity-50 transition-all shrink-0"
              >
                {saving ? 'Saving...' : 'Save Item'}
              </button>
            </div>
          </div>

          {(menuForm.imageUrl || formError) && (
            <div className="flex items-center justify-between gap-3 mt-3 pt-3 border-t border-slate-100">
              {menuForm.imageUrl ? (
                <div className="flex items-center gap-3">
                  <img
                    src={menuForm.imageUrl}
                    alt="Menu preview"
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                  />
                  <span className="text-xs font-semibold text-slate-600">Image ready</span>
                  <button
                    type="button"
                    className="text-xs font-bold text-rose-600 hover:underline"
                    onClick={() => setMenuForm({ ...menuForm, imageUrl: '' })}
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div />
              )}
              {formError && <div className="text-xs font-semibold text-rose-600">{formError}</div>}
            </div>
          )}
        </div>
      )}

      {/* Menu Cards Grid */}
      {filteredMenus.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredMenus.map((menu) => {
            const catName = menu.category?.name || menu.category || 'Uncategorized';
            const isAvailable = menu.isAvailable !== false;
            return (
              <div
                key={menu._id}
                className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-orange-200 transition-all flex flex-col group"
              >
                <div className="relative h-40 bg-slate-100 overflow-hidden">
                  {menu.imageUrl ? (
                    <img
                      src={menu.imageUrl}
                      alt={menu.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50 text-orange-400 gap-1">
                      <ImageIcon size={28} />
                      <span className="text-[11px] font-bold text-orange-400/80">No Image</span>
                    </div>
                  )}
                  <span
                    className={`absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold shadow-sm backdrop-blur-sm ${
                      isAvailable
                        ? 'bg-emerald-50/95 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100/95 text-slate-600 border border-slate-200'
                    }`}
                  >
                    {isAvailable ? <CheckCircle2 size={11} /> : <XCircle size={11} />}
                    {isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>

                <div className="p-4 flex flex-col flex-1 gap-3">
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <h6 className="text-sm font-extrabold text-slate-900 truncate m-0" title={menu.name}>
                        {menu.name}
                      </h6>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold">
                        {catName}
                      </span>
                    </div>
                    <div className="text-sm font-black text-orange-600 shrink-0">
                      Rs {Number(menu.price || 0).toLocaleString()}
                    </div>
                  </div>

                  <div className="mt-auto pt-2.5 border-t border-slate-100 flex justify-end">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50/50 text-xs font-bold text-slate-700 transition-colors"
                      onClick={() => onEditMenu(menu)}
                    >
                      <Pencil size={13} />
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-2xl py-14 px-4 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mx-auto mb-3">
            <UtensilsCrossed size={22} />
          </div>
          <h6 className="text-sm font-extrabold text-slate-800 m-0">No menu items found</h6>
          <p className="text-xs text-slate-400 mt-1 mb-0">
            Try adjusting your search or category filter, or add a new menu item above.
          </p>
        </div>
      )}
    </div>
  );
};

export default AdminMenus;
