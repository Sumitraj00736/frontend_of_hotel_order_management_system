import React, { useState } from 'react';
import {
  Plus,
  Search,
  RefreshCw,
  Edit2,
  Trash2,
  Layers,
  Soup,
  Package,
  LayoutGrid,
  List
} from 'lucide-react';
import UnitForm from './forms/UnitForm.jsx';

const isObjectId = (val) => /^[a-f0-9]{24}$/i.test(String(val || '').trim());
const shortCode = (prefix, doc) => {
  if (doc?.code && !isObjectId(doc.code)) return doc.code;
  if (doc?.sku && !isObjectId(doc.sku)) return doc.sku;
  if (doc?.txnCode && !isObjectId(doc.txnCode)) return doc.txnCode;
  const suffix = doc?._id ? String(doc._id).slice(-4).toUpperCase() : '0000';
  return `${prefix}-${suffix}`;
};

export const ViewModeToggle = ({ viewMode, onChange }) => (
  <div
    role="group"
    aria-label="View mode"
    className="inline-flex h-9 items-center rounded-xl border border-slate-200 bg-slate-50/90 p-0.5 shrink-0"
  >
    <button
      type="button"
      onClick={() => onChange('list')}
      aria-pressed={viewMode === 'list'}
      title="List view"
      className={`inline-flex h-7.5 items-center gap-1 rounded-lg px-2.5 text-xs font-bold transition ${
        viewMode === 'list'
          ? 'bg-white text-orange-600 shadow-sm ring-1 ring-orange-200/70'
          : 'text-slate-500 hover:text-slate-800'
      }`}
    >
      <List size={14} />
      <span className="hidden sm:inline">List</span>
    </button>
    <button
      type="button"
      onClick={() => onChange('grid')}
      aria-pressed={viewMode === 'grid'}
      title="Grid view"
      className={`inline-flex h-7.5 items-center gap-1 rounded-lg px-2.5 text-xs font-bold transition ${
        viewMode === 'grid'
          ? 'bg-white text-orange-600 shadow-sm ring-1 ring-orange-200/70'
          : 'text-slate-500 hover:text-slate-800'
      }`}
    >
      <LayoutGrid size={14} />
      <span className="hidden sm:inline">Grid</span>
    </button>
  </div>
);

export const IngredientsTab = ({
  stats,
  searchTerm,
  setSearchTerm,
  filterType,
  setFilterType,
  filteredIngredients,
  onAdd,
  onRestock,
  onEdit,
  onDelete
}) => {
  const [viewMode, setViewMode] = useState('list');

  return (
  <div className="animate-in flex flex-col gap-3">
    <div className="search-filter-bar flex-wrap gap-2.5">
      <div className="search-input-wrapper">
        <i><Search size={16} /></i>
        <input
          type="text"
          className="search-input"
          placeholder="Search ingredients by name, group, or ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <div className="inv-filter-pills">
          {[
            { key: 'all', label: `All (${stats.total})` },
            { key: 'healthy', label: `Healthy (${stats.healthy})` },
            { key: 'low', label: `Low (${stats.lowStock})` },
            { key: 'out', label: `Out (${stats.outOfStock})` }
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              className={`inv-filter-pill ${filterType === item.key ? 'active' : ''}`}
              onClick={() => setFilterType(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
        <button type="button" className="inv-btn-primary" onClick={onAdd}>
          <Plus size={14} /> Add Ingredient
        </button>
      </div>
    </div>

    {viewMode === 'list' ? (
    <div className="table-glass overflow-x-auto">
      <table>
        <thead>
          <tr>
            <th>Ingredient</th>
            <th>Group</th>
            <th>Stock Level</th>
            <th>Status</th>
            <th>Unit Price</th>
            <th>SKU</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredIngredients.map((ing) => {
            const isOut = ing.currentStock <= 0;
            const isLow = !isOut && ing.currentStock <= ing.reorderLevel;
            const pct = ing.reorderLevel > 0
              ? Math.min(100, Math.round((ing.currentStock / (ing.reorderLevel * 2)) * 100))
              : isOut ? 0 : 100;

            return (
              <tr key={ing._id}>
                <td>
                  <div className="font-bold text-slate-800">{ing.name}</div>
                  <div className="text-[11px] text-slate-400">
                    Unit: {ing.unit} • Reorder at {ing.reorderLevel} {ing.unit}
                  </div>
                </td>
                <td>
                  {ing.group ? (
                    <span className="inv-group-pill">
                      <Layers size={11} /> {ing.group}
                    </span>
                  ) : (
                    <span className="text-slate-300 text-xs">—</span>
                  )}
                </td>
                <td>
                  <div className="font-extrabold text-slate-800 text-xs">
                    {ing.currentStock} {ing.unit}
                  </div>
                  <div className="inv-mini-bar mt-1">
                    <div
                      className={`inv-mini-bar-fill ${isOut ? 'out' : isLow ? 'low' : 'healthy'}`}
                      style={{ width: `${Math.max(isOut ? 0 : 8, pct)}%` }}
                    />
                  </div>
                </td>
                <td>
                  {isOut ? (
                    <span className="badge badge-danger">Out of Stock</span>
                  ) : isLow ? (
                    <span className="badge badge-warning">Low Stock</span>
                  ) : (
                    <span className="badge badge-success">Healthy</span>
                  )}
                </td>
                <td className="text-xs font-semibold text-slate-700">
                  {ing.defaultPrice ? `Rs ${Number(ing.defaultPrice).toLocaleString()}` : '—'}
                </td>
                <td className="text-slate-500 text-xs font-mono font-bold">
                  {shortCode('ING', ing)}
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      className="px-2.5 py-1 rounded-lg text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 transition-colors"
                      onClick={() => onRestock(ing)}
                    >
                      Restock
                    </button>
                    <button type="button" className="btn-icon" onClick={() => onEdit(ing)} title="Edit">
                      <Edit2 size={14} />
                    </button>
                    <button type="button" className="btn-icon delete" onClick={() => onDelete(ing._id)} title="Delete">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
          {filteredIngredients.length === 0 && (
            <tr>
              <td colSpan="7" className="text-center py-10">
                <div className="flex flex-col items-center gap-2 text-slate-400">
                  <Package size={24} className="text-slate-300" />
                  <div className="text-sm font-semibold">No ingredients found matching your criteria.</div>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
    ) : (
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredIngredients.map((ing) => {
          const isOut = ing.currentStock <= 0;
          const isLow = !isOut && ing.currentStock <= ing.reorderLevel;
          const pct = ing.reorderLevel > 0
            ? Math.min(100, Math.round((ing.currentStock / (ing.reorderLevel * 2)) * 100))
            : isOut ? 0 : 100;
          return (
            <div
              key={ing._id}
              className="group flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="inline-block rounded-md bg-orange-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-orange-600 border border-orange-100">
                    {shortCode('ING', ing)}
                  </span>
                  <h4 className="mt-1.5 truncate text-sm font-extrabold text-slate-900">{ing.name}</h4>
                  <p className="m-0 text-[11px] text-slate-400">
                    {ing.group || 'General'} • Reorder {ing.reorderLevel} {ing.unit}
                  </p>
                </div>
                {isOut ? (
                  <span className="badge badge-danger shrink-0">Out</span>
                ) : isLow ? (
                  <span className="badge badge-warning shrink-0">Low</span>
                ) : (
                  <span className="badge badge-success shrink-0">Healthy</span>
                )}
              </div>

              <div className="rounded-xl bg-slate-50/80 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-500">Current Stock</span>
                  <span className="font-extrabold text-slate-900 tabular-nums">
                    {ing.currentStock} {ing.unit}
                  </span>
                </div>
                <div className="inv-mini-bar w-full">
                  <div
                    className={`inv-mini-bar-fill ${isOut ? 'out' : isLow ? 'low' : 'healthy'}`}
                    style={{ width: `${Math.max(isOut ? 0 : 8, pct)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
                  <span>Unit Price</span>
                  <span className="font-bold text-slate-700">
                    {ing.defaultPrice ? `Rs ${Number(ing.defaultPrice).toLocaleString()}` : '—'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-0.5 mt-auto">
                <button
                  type="button"
                  className="flex-1 h-8 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-sm transition"
                  onClick={() => onRestock(ing)}
                >
                  Restock
                </button>
                <button type="button" className="btn-icon" onClick={() => onEdit(ing)} title="Edit">
                  <Edit2 size={14} />
                </button>
                <button type="button" className="btn-icon delete" onClick={() => onDelete(ing._id)} title="Delete">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
        {filteredIngredients.length === 0 && (
          <div className="col-span-full table-glass flex flex-col items-center gap-2 py-12 text-slate-400">
            <Package size={24} className="text-slate-300" />
            <div className="text-sm font-semibold">No ingredients found matching your criteria.</div>
          </div>
        )}
      </div>
    )}
  </div>
  );
};

export const UnitsTab = ({
  unitForm,
  setUnitForm,
  editingUnit,
  unitError,
  setUnitError,
  ingredientUnits,
  onReset,
  onSave,
  onEdit,
  onDelete
}) => {
  const [viewMode, setViewMode] = useState('list');

  return (
  <div className="animate-in flex flex-col gap-4">
    <UnitForm
      unitForm={unitForm}
      setUnitForm={setUnitForm}
      editingUnit={editingUnit}
      unitError={unitError}
      setUnitError={setUnitError}
      onReset={onReset}
      onSave={onSave}
    />

    <div className="table-glass overflow-x-auto">
      <div className="inv-panel-head flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold text-xs uppercase tracking-wider text-slate-700">
          Configured Units ({ingredientUnits.length})
        </span>
        <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
      </div>

      {viewMode === 'list' ? (
      <table>
        <thead>
          <tr>
            <th>Unit ID</th>
            <th>Unit Key</th>
            <th>Display Label</th>
            <th>Symbol</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {ingredientUnits.length === 0 && (
            <tr>
              <td colSpan="5" className="text-center py-8 text-slate-400">No custom units yet.</td>
            </tr>
          )}
          {ingredientUnits.map((unit) => (
            <tr key={unit._id}>
              <td className="font-mono text-xs font-bold text-orange-600">{shortCode('UNT', unit)}</td>
              <td className="font-bold text-slate-800">{unit.name}</td>
              <td>{unit.label || '—'}</td>
              <td>
                {unit.symbol ? (
                  <span className="inv-group-pill">{unit.symbol}</span>
                ) : (
                  '—'
                )}
              </td>
              <td style={{ textAlign: 'right' }}>
                <div className="flex justify-end gap-2">
                  <button type="button" className="btn-icon" onClick={() => onEdit(unit)} title="Edit unit">
                    <Edit2 size={14} />
                  </button>
                  <button type="button" className="btn-icon delete" onClick={() => onDelete(unit._id)} title="Delete unit">
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      ) : (
        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {ingredientUnits.length === 0 && (
            <div className="col-span-full py-8 text-center text-xs font-semibold text-slate-400">
              No custom units yet.
            </div>
          )}
          {ingredientUnits.map((unit) => (
            <div
              key={unit._id}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-orange-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="inline-block rounded-md bg-orange-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-orange-600 border border-orange-100">
                    {shortCode('UNT', unit)}
                  </span>
                  <h4 className="mt-1.5 truncate text-sm font-extrabold text-slate-900">
                    {unit.label || unit.name}
                  </h4>
                  <p className="m-0 text-xs text-slate-500">Key: {unit.name}</p>
                </div>
                {unit.symbol && (
                  <span className="rounded-xl bg-slate-100 px-2.5 py-1 text-xs font-extrabold text-slate-700">
                    {unit.symbol}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" className="btn-icon" onClick={() => onEdit(unit)} title="Edit unit">
                  <Edit2 size={14} />
                </button>
                <button type="button" className="btn-icon delete" onClick={() => onDelete(unit._id)} title="Delete unit">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
  );
};

export const RecipesTab = ({
  searchTerm,
  setSearchTerm,
  loadingRecipes,
  recipes,
  onAdd,
  onEdit,
  onDelete
}) => {
  const [viewMode, setViewMode] = useState('grid');
  const filteredRecipes = recipes.filter((r) =>
    (r.menuItem?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    shortCode('RCP', r).toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-in flex flex-col gap-3">
      <div className="search-filter-bar flex-wrap gap-2.5">
        <div className="search-input-wrapper" style={{ width: 'min(100%, 340px)' }}>
          <i><Search size={16} /></i>
          <input
            type="text"
            className="search-input"
            placeholder="Search recipes by dish name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
          <button type="button" className="inv-btn-primary" onClick={onAdd}>
            <Plus size={14} /> Compose Recipe
          </button>
        </div>
      </div>

      {loadingRecipes ? (
        <div className="text-center py-12">
          <RefreshCw size={24} className="animate-spin mx-auto text-orange-500" />
        </div>
      ) : viewMode === 'list' ? (
        <div className="table-glass overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Recipe ID</th>
                <th>Dish Name</th>
                <th>Category</th>
                <th>Ingredients</th>
                <th>Menu Price</th>
                <th>Est. Cost</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecipes.map((recipe) => {
                const estCost = (recipe.ingredients || []).reduce((sum, item) => {
                  const price = Number(item.ingredient?.defaultPrice || item.ingredient?.openingRate || 0);
                  return sum + price * Number(item.quantity || 0);
                }, 0);
                const catName =
                  recipe.menuItem?.category?.name ||
                  (!isObjectId(recipe.menuItem?.category) && recipe.menuItem?.category) ||
                  'Uncategorized';
                return (
                  <tr key={recipe._id}>
                    <td className="font-mono text-xs font-bold text-orange-600 whitespace-nowrap">
                      {shortCode('RCP', recipe)}
                    </td>
                    <td className="font-bold text-slate-900">{recipe.menuItem?.name || 'Unnamed Dish'}</td>
                    <td className="text-xs text-slate-500">{catName}</td>
                    <td>
                      <span className="inv-group-pill">
                        {(recipe.ingredients || []).length} ingredient{(recipe.ingredients || []).length === 1 ? '' : 's'}
                      </span>
                    </td>
                    <td className="text-xs font-extrabold text-orange-600">Rs {recipe.menuItem?.price ?? 0}</td>
                    <td className="text-xs font-semibold text-slate-600">
                      {estCost > 0 ? `Rs ${Math.round(estCost * 100) / 100}` : '—'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="flex justify-end gap-2">
                        <button type="button" className="btn-icon" onClick={() => onEdit(recipe)} title="Edit recipe">
                          <Edit2 size={14} />
                        </button>
                        <button type="button" className="btn-icon delete" onClick={() => onDelete(recipe._id)} title="Delete recipe">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredRecipes.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-400">
                    No recipes mapped yet. Click "Compose Recipe" to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="recipe-grid">
          {filteredRecipes.map((recipe) => {
            const estCost = (recipe.ingredients || []).reduce((sum, item) => {
              const price = Number(item.ingredient?.defaultPrice || item.ingredient?.openingRate || 0);
              return sum + price * Number(item.quantity || 0);
            }, 0);

            return (
              <div key={recipe._id} className="recipe-card">
                <div className="recipe-card-header">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="recipe-menu-name truncate">{recipe.menuItem?.name || 'Unnamed Dish'}</div>
                      <span className="shrink-0 rounded-md bg-orange-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-orange-600 border border-orange-100">
                        {shortCode('RCP', recipe)}
                      </span>
                    </div>
                    <div className="recipe-category">
                      {recipe.menuItem?.category?.name ||
                        (!isObjectId(recipe.menuItem?.category) && recipe.menuItem?.category) ||
                        'Uncategorized'}{' '}
                      • {(recipe.ingredients || []).length} ingredient{(recipe.ingredients || []).length === 1 ? '' : 's'}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-extrabold text-sm text-orange-600">Rs {recipe.menuItem?.price ?? 0}</div>
                    {estCost > 0 && (
                      <div className="text-[10px] font-semibold text-slate-400">
                        Cost: Rs {Math.round(estCost * 100) / 100}
                      </div>
                    )}
                  </div>
                </div>

                <div className="recipe-ingredients-list">
                  {(recipe.ingredients || []).slice(0, 5).map((i, idx) => {
                    const stock = i.ingredient?.currentStock ?? null;
                    const isOut = stock !== null && stock <= 0;
                    const isLow = stock !== null && !isOut && stock <= (i.ingredient?.reorderLevel ?? 0);
                    return (
                      <span key={idx} className="ingredient-pill">
                        <span
                          className={`inv-dot ${isOut ? 'out' : isLow ? 'low' : 'healthy'}`}
                          title={stock !== null ? `${stock} ${i.ingredient?.unit} in stock` : ''}
                        />
                        {i.ingredient?.name || 'Unknown'} ({i.quantity}{i.ingredient?.unit})
                      </span>
                    );
                  })}
                  {(recipe.ingredients || []).length > 5 && (
                    <span className="ingredient-pill">+{recipe.ingredients.length - 5} more</span>
                  )}
                </div>

                <div className="recipe-actions">
                  <button
                    type="button"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 h-8 rounded-lg border border-orange-200 text-orange-600 text-xs font-bold hover:bg-orange-50 transition-colors"
                    onClick={() => onEdit(recipe)}
                  >
                    <Edit2 size={13} /> Edit Recipe
                  </button>
                  <button type="button" className="btn-icon delete" onClick={() => onDelete(recipe._id)} title="Delete recipe">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}

          {filteredRecipes.length === 0 && (
            <div className="col-span-full table-glass text-center py-12 px-4">
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
                  <Soup size={22} />
                </div>
                <div className="font-bold text-slate-800">No recipes mapped yet</div>
                <p className="text-xs text-slate-400 m-0 max-w-sm">
                  Link menu dishes to kitchen ingredients so stock is deducted automatically on orders.
                </p>
                <button type="button" className="inv-btn-primary mt-2" onClick={onAdd}>
                  <Plus size={14} /> Compose First Recipe
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const TransactionsTab = ({
  filteredTransactions,
  ingredients,
  logType,
  setLogType,
  logDate,
  setLogDate
}) => (
  <div className="animate-in">
    <div className="table-glass overflow-x-auto">
      <div className="inv-panel-head flex-wrap gap-2">
        <span className="font-bold text-xs uppercase tracking-wider text-slate-700">
          Audit Log ({filteredTransactions.length})
        </span>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inv-filter-pills">
            {[
              { key: 'all', label: 'All' },
              { key: 'in', label: 'Restock (+)' },
              { key: 'out', label: 'Used (-)' }
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                className={`inv-filter-pill ${logType === item.key ? 'active' : ''}`}
                onClick={() => setLogType(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <input
            type="date"
            className="h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white"
            value={logDate}
            onChange={(e) => setLogDate(e.target.value)}
          />
          {logDate && (
            <button
              type="button"
              className="px-2.5 h-8 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              onClick={() => setLogDate('')}
            >
              Clear
            </button>
          )}
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th>Resource</th>
            <th>Change</th>
            <th>Current Stock</th>
            <th>Context / Reason</th>
            <th>Recorded By</th>
            <th>Timestamp</th>
          </tr>
        </thead>
        <tbody>
          {filteredTransactions.map((t) => (
            <tr key={t._id}>
              <td className="font-bold text-slate-800">{t.ingredient?.name || 'Unknown'}</td>
              <td>
                <span className={`font-extrabold text-xs px-2 py-0.5 rounded-md ${t.delta > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                  {t.delta > 0 ? '+' : ''}{t.delta} {t.ingredient?.unit}
                </span>
              </td>
              <td className="text-xs font-semibold text-slate-600">
                {ingredients.find((i) => i._id === (t.ingredient?._id || t.ingredient))?.currentStock ?? '—'}{' '}
                {t.ingredient?.unit || ''}
              </td>
              <td>
                <div className="text-xs font-medium text-slate-700">{t.reason}</div>
                {t.referenceOrder && (
                  <div className="text-slate-400 text-[10px]">Ref: #{t.referenceOrder._id.slice(-6)}</div>
                )}
              </td>
              <td>
                <div className="text-xs font-semibold text-slate-700">{t.createdBy?.name || 'System'}</div>
                <div className="text-slate-400 text-[11px]">{t.createdBy?.email || ''}</div>
              </td>
              <td className="text-slate-400 text-xs">
                {new Date(t.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
              </td>
            </tr>
          ))}
          {filteredTransactions.length === 0 && (
            <tr>
              <td colSpan="6" className="text-center py-10 text-slate-400">
                No stock history records match your filter.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
);
