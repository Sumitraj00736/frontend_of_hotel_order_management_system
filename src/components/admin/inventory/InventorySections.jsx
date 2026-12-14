import React from 'react';
import { Plus, Search, RefreshCw, Edit2, Trash2, Layers, Soup, Package } from 'lucide-react';
import UnitForm from './forms/UnitForm.jsx';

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
}) => (
  <div className="animate-in flex flex-col gap-3">
    <div className="search-filter-bar">
      <div className="search-input-wrapper">
        <i><Search size={16} /></i>
        <input
          type="text"
          className="search-input"
          placeholder="Search ingredients by name or group..."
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
        <button type="button" className="inv-btn-primary" onClick={onAdd}>
          <Plus size={14} /> Add Ingredient
        </button>
      </div>
    </div>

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
                <td className="text-slate-400 text-xs font-mono">
                  {ing.sku || ing._id.slice(-6).toUpperCase()}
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
  </div>
);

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
}) => (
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
      <div className="inv-panel-head">
        <span className="font-bold text-xs uppercase tracking-wider text-slate-700">
          Configured Units ({ingredientUnits.length})
        </span>
      </div>
      <table>
        <thead>
          <tr>
            <th>Unit Key</th>
            <th>Display Label</th>
            <th>Symbol</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {ingredientUnits.length === 0 && (
            <tr>
              <td colSpan="4" className="text-center py-8 text-slate-400">No custom units yet.</td>
            </tr>
          )}
          {ingredientUnits.map((unit) => (
            <tr key={unit._id}>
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
    </div>
  </div>
);

export const RecipesTab = ({
  searchTerm,
  setSearchTerm,
  loadingRecipes,
  recipes,
  onAdd,
  onEdit,
  onDelete
}) => {
  const filteredRecipes = recipes.filter((r) =>
    (r.menuItem?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-in flex flex-col gap-3">
      <div className="search-filter-bar">
        <div className="search-input-wrapper" style={{ width: 'min(100%, 340px)' }}>
          <i><Search size={16} /></i>
          <input
            type="text"
            className="search-input"
            placeholder="Search recipes by dish name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button type="button" className="inv-btn-primary" onClick={onAdd}>
          <Plus size={14} /> Compose Recipe
        </button>
      </div>

      {loadingRecipes ? (
        <div className="text-center py-12">
          <RefreshCw size={24} className="animate-spin mx-auto text-orange-500" />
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
                    <div className="recipe-menu-name truncate">{recipe.menuItem?.name || 'Unnamed Dish'}</div>
                    <div className="recipe-category">
                      {recipe.menuItem?.category?.name || recipe.menuItem?.category || 'Uncategorized'} •{' '}
                      {(recipe.ingredients || []).length} ingredients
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
