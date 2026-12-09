import React, { useEffect, useMemo, useState } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  RefreshCw, 
  Wheat, 
  Soup, 
  History, 
  LayoutDashboard,
  Edit2,
  Trash2,
  AlertTriangle,
  ArrowUpRight,
  Package,
  CheckCircle2,
  Users,
  X,
  Warehouse
} from 'lucide-react';
import api from '../../../api/client.js';
import IngredientModal from './IngredientModal.jsx';
import RecipeModal from './RecipeModal.jsx';
import SuppliersTab from './SuppliersTab.jsx';
import '../../../common/css/admin/inventory/inventory.css';

const AdminInventory = ({ menus, ingredients, transactions, reload, externalView }) => {
  const [view, setView] = useState(externalView || 'dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, healthy, low, out
  const [logDate, setLogDate] = useState('');
  const [logType, setLogType] = useState('all'); // all, in, out

  const [restockTarget, setRestockTarget] = useState(null);
  const [restockAmount, setRestockAmount] = useState('');
  const [restocking, setRestocking] = useState(false);
  const [restockError, setRestockError] = useState('');
  const [unitError, setUnitError] = useState('');
  
  const [showIngredientModal, setShowIngredientModal] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState(null);
  const [ingredientForm, setIngredientForm] = useState({ name: '', unit: '', currentStock: '', reorderLevel: '' });

  const [ingredientUnits, setIngredientUnits] = useState([]);
  const [unitForm, setUnitForm] = useState({ name: '', label: '', symbol: '' });
  const [editingUnit, setEditingUnit] = useState(null);

  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState(null);

  const [recipes, setRecipes] = useState([]);
  const [loadingRecipes, setLoadingRecipes] = useState(false);

  useEffect(() => {
    if (externalView) setView(externalView);
  }, [externalView]);

  useEffect(() => {
    if (view === 'units') {
      loadUnits();
    }
  }, [view]);

  useEffect(() => {
    if (view === 'recipes') {
      fetchRecipes();
    }
  }, [view]);

  const fetchRecipes = async () => {
    setLoadingRecipes(true);
    try {
      const res = await api.get('/api/inventory/recipes');
      setRecipes(res.data);
    } catch (err) {
      console.error('Failed to fetch recipes:', err);
    } finally {
      setLoadingRecipes(false);
    }
  };

  const loadUnits = async () => {
    try {
      const res = await api.get('/api/inventory/ingredient-units');
      setIngredientUnits(res.data || []);
    } catch (err) {
      console.error('Failed to fetch units:', err);
      setIngredientUnits([]);
    }
  };

  const filteredIngredients = useMemo(() => {
    let result = ingredients || [];
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      result = result.filter(i => i.name.toLowerCase().includes(q));
    }
    if (filterType === 'healthy') {
      result = result.filter(i => i.currentStock > i.reorderLevel);
    } else if (filterType === 'low') {
      result = result.filter(i => i.currentStock <= i.reorderLevel && i.currentStock > 0);
    } else if (filterType === 'out') {
      result = result.filter(i => i.currentStock <= 0);
    }
    return result;
  }, [ingredients, searchTerm, filterType]);

  const filteredTransactions = useMemo(() => {
    let rows = transactions || [];
    if (logType === 'in') rows = rows.filter(t => t.delta > 0);
    if (logType === 'out') rows = rows.filter(t => t.delta < 0);
    if (logDate) {
      rows = rows.filter(t => {
        const d = new Date(t.createdAt);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}` === logDate;
      });
    }
    return rows;
  }, [transactions, logType, logDate]);

  const stats = useMemo(() => {
    const ings = ingredients || [];
    return {
      total: ings.length,
      lowStock: ings.filter(i => i.currentStock <= i.reorderLevel && i.currentStock > 0).length,
      outOfStock: ings.filter(i => i.currentStock <= 0).length,
      healthy: ings.filter(i => i.currentStock > i.reorderLevel).length
    };
  }, [ingredients]);

  // Ingredient Handlers
  const openAddIngredient = () => {
    setEditingIngredient(null);
    setIngredientForm({ name: '', unit: '', currentStock: '', reorderLevel: '' });
    if (!ingredientUnits.length) {
      loadUnits();
    }
    setShowIngredientModal(true);
  };

  const openEditIngredient = (ing) => {
    setEditingIngredient(ing);
    setIngredientForm({ 
      name: ing.name, 
      unit: ing.unit, 
      currentStock: ing.currentStock, 
      reorderLevel: ing.reorderLevel 
    });
    if (!ingredientUnits.length) {
      loadUnits();
    }
    setShowIngredientModal(true);
  };

  const handleSaveIngredient = async () => {
    if (!ingredientForm.name || !ingredientForm.unit) return alert('Name and unit are required');
    try {
      if (editingIngredient) {
        await api.put(`/api/inventory/ingredients/${editingIngredient._id}`, ingredientForm);
      } else {
        await api.post('/api/inventory/ingredients', ingredientForm);
      }
      reload();
      setShowIngredientModal(false);
    } catch (error) {
      alert(error.response?.data?.message || 'Action failed');
    }
  };

  const resetUnitForm = () => {
    setUnitForm({ name: '', label: '', symbol: '' });
    setEditingUnit(null);
  };

  const handleSaveUnit = async () => {
    if (!unitForm.name.trim()) {
      setUnitError('Unit name is required.');
      return;
    }
    setUnitError('');
    try {
      const payload = {
        name: unitForm.name.trim(),
        label: (unitForm.label || unitForm.name).trim(),
        symbol: unitForm.symbol.trim()
      };
      if (editingUnit) {
        await api.put(`/api/inventory/ingredient-units/${editingUnit._id}`, payload);
      } else {
        await api.post('/api/inventory/ingredient-units', payload);
      }
      resetUnitForm();
      loadUnits();
    } catch (error) {
      setUnitError(error.response?.data?.message || 'Action failed');
    }
  };

  const handleEditUnit = (unit) => {
    setEditingUnit(unit);
    setUnitForm({
      name: unit.name,
      label: unit.label || unit.name,
      symbol: unit.symbol || ''
    });
  };

  const handleDeleteUnit = async (unitId) => {
    if (!window.confirm('Delete this unit?')) return;
    try {
      await api.delete(`/api/inventory/ingredient-units/${unitId}`);
      loadUnits();
    } catch (error) {
      alert(error.response?.data?.message || 'Delete failed');
    }
  };

  const handleDeleteIngredient = async (id) => {
    if (!window.confirm('Are you sure you want to delete this ingredient?')) return;
    try {
      await api.delete(`/api/inventory/ingredients/${id}`);
      reload();
    } catch (err) {
      alert('Failed to delete ingredient');
    }
  };

  const openRestockModal = (ing) => {
    setRestockTarget(ing);
    setRestockAmount('');
    setRestockError('');
  };

  const submitRestock = async () => {
    if (!restockTarget) return;
    const amount = Number(restockAmount);
    if (!restockAmount || Number.isNaN(amount) || amount <= 0) {
      setRestockError('Please enter a positive restock amount.');
      return;
    }
    setRestocking(true);
    setRestockError('');
    try {
      await api.post(`/api/inventory/ingredients/${restockTarget._id}/restock`, { amount });
      setRestockTarget(null);
      reload();
    } catch (error) {
      setRestockError(error.response?.data?.message || 'Restock failed');
    } finally {
      setRestocking(false);
    }
  };

  // Recipe Handlers
  const openAddRecipe = () => {
    setEditingRecipe(null);
    setShowRecipeModal(true);
  };

  const openEditRecipe = (recipe) => {
    setEditingRecipe(recipe);
    setShowRecipeModal(true);
  };

  const handleSaveRecipe = async (payload) => {
    try {
      await api.post('/api/inventory/recipes', payload);
      setShowRecipeModal(false);
      fetchRecipes();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save recipe');
    }
  };

  const handleDeleteRecipe = async (id) => {
    if (!window.confirm('Delete this recipe mapping?')) return;
    try {
      await api.delete(`/api/inventory/recipes/${id}`);
      fetchRecipes();
    } catch (err) {
      alert('Failed to delete recipe');
    }
  };

  const alertCount = stats.lowStock + stats.outOfStock;

  return (
    <div className="inventory-screen">
      {/* Header Card */}
      <div className="inv-header-card">
        <div className="inv-header-left">
          <div className="inv-header-icon">
            <Warehouse size={21} />
          </div>
          <div>
            <h4 className="inv-header-title">Inventory Control</h4>
            <p className="inv-header-sub">Manage kitchen stock levels, dish recipes, units, and suppliers</p>
          </div>
        </div>

        <div className="inv-header-actions">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors"
            onClick={reload}
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-4 h-9 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-sm transition-all"
            onClick={openAddIngredient}
          >
            <Plus size={14} /> Add Ingredient
          </button>
        </div>
      </div>

      {/* Scrollable Tab Bar */}
      <div className="inv-tabs-bar" role="tablist">
        <button type="button" className={`inv-tab-btn ${view === 'dashboard' ? 'active' : ''}`} onClick={() => setView('dashboard')}>
          <LayoutDashboard size={15} /> Dashboard
        </button>
        <button type="button" className={`inv-tab-btn ${view === 'ingredients' ? 'active' : ''}`} onClick={() => setView('ingredients')}>
          <Wheat size={15} /> Ingredients
          {alertCount > 0 && <span className="inv-tab-badge">{alertCount}</span>}
        </button>
        <button type="button" className={`inv-tab-btn ${view === 'recipes' ? 'active' : ''}`} onClick={() => setView('recipes')}>
          <Soup size={15} /> Recipes
        </button>
        <button type="button" className={`inv-tab-btn ${view === 'transactions' ? 'active' : ''}`} onClick={() => setView('transactions')}>
          <History size={15} /> Stock History
        </button>
        <button type="button" className={`inv-tab-btn ${view === 'units' ? 'active' : ''}`} onClick={() => setView('units')}>
          <Package size={15} /> Units
        </button>
        <button type="button" className={`inv-tab-btn ${view === 'suppliers' ? 'active' : ''}`} onClick={() => setView('suppliers')}>
          <Users size={15} /> Suppliers
        </button>
      </div>

      {view === 'dashboard' && (
        <div className="animate-in">
          <div className="stats-grid mb-4">
            <div className="stat-card">
              <div className="stat-icon bg-blue-soft"><Package /></div>
              <div className="stat-info">
                <div className="label">Total Ingredients</div>
                <div className="value">{stats.total}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon bg-amber-soft"><AlertTriangle /></div>
              <div className="stat-info">
                <div className="label">Low Stock Items</div>
                <div className="value">{stats.lowStock}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon bg-red-soft"><AlertTriangle /></div>
              <div className="stat-info">
                <div className="label">Out of Stock</div>
                <div className="value">{stats.outOfStock}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon bg-emerald-soft"><CheckCircle2 /></div>
              <div className="stat-info">
                <div className="label">Healthy Stock</div>
                <div className="value">{stats.healthy}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7">
              <div className="table-glass overflow-x-auto">
                <div className="inv-panel-head">
                  <span className="font-bold text-xs uppercase tracking-wider text-slate-700">Critical Attention Required</span>
                  <button type="button" className="text-xs font-bold text-orange-600 hover:underline bg-transparent border-0 cursor-pointer" onClick={() => setView('ingredients')}>View All</button>
                </div>
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Current</th>
                      <th>Level</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ingredients?.filter(i => i.currentStock <= i.reorderLevel).slice(0, 5).map(ing => (
                      <tr key={ing._id}>
                        <td className="font-bold">{ing.name}</td>
                        <td><span className={ing.currentStock <= 0 ? 'text-rose-600 font-bold' : 'text-amber-600 font-bold'}>{ing.currentStock} {ing.unit}</span></td>
                        <td className="text-slate-500 text-xs">{ing.reorderLevel} {ing.unit}</td>
                        <td style={{ textAlign: 'right' }}>
                          <button type="button" className="px-2.5 py-1 rounded-lg text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 transition-colors" onClick={() => openRestockModal(ing)}>Restock</button>
                        </td>
                      </tr>
                    ))}
                    {(!ingredients || ingredients.filter(i => i.currentStock <= i.reorderLevel).length === 0) && (
                      <tr><td colSpan="4" className="text-center py-6 text-slate-400 text-sm">All stock levels are healthy!</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="table-glass">
                <div className="inv-panel-head">
                  <span className="font-bold text-xs uppercase tracking-wider text-slate-700">Recent Activity</span>
                </div>
                <div className="p-4 overflow-y-auto" style={{ maxHeight: '300px' }}>
                  {transactions?.slice(0, 8).map(t => (
                    <div key={t._id} className="flex items-center gap-3 mb-3 pb-2.5 border-b border-slate-100 last:border-0 last:mb-0 last:pb-0">
                      <div className={`p-2 rounded-full shrink-0 ${t.delta > 0 ? 'bg-emerald-soft' : 'bg-red-soft'}`}>
                        <ArrowUpRight size={14} style={{ transform: t.delta > 0 ? 'none' : 'rotate(90deg)' }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-xs text-slate-800 truncate">{t.ingredient?.name || 'Unknown'}</div>
                        <div className="text-[11px] text-slate-400 truncate">{t.reason} • {new Date(t.createdAt).toLocaleDateString()}</div>
                      </div>
                      <div className={`font-bold text-xs shrink-0 ${t.delta > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {t.delta > 0 ? '+' : ''}{t.delta}
                      </div>
                    </div>
                  ))}
                  {(!transactions || transactions.length === 0) && (
                    <div className="text-center py-6 text-slate-400 text-sm">No stock movements recorded yet.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {view === 'ingredients' && (
        <div className="animate-in">
          <div className="search-filter-bar mb-3">
            <div className="search-input-wrapper">
              <i><Search size={16} /></i>
              <input
                type="text"
                className="search-input"
                placeholder="Search ingredients..."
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
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-sm transition-all"
                onClick={openAddIngredient}
              >
                <Plus size={14} /> Add Ingredient
              </button>
            </div>
          </div>

          <div className="table-glass">
            <table>
              <thead>
                <tr>
                  <th>Ingredient</th>
                  <th>Current Stock</th>
                  <th>Status</th>
                  <th>Reorder Level</th>
                  <th>SKU / ID</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredIngredients.map(ing => (
                  <tr key={ing._id}>
                    <td>
                      <div className="fw-bold">{ing.name}</div>
                      <div className="tiny-text text-muted">Base unit: {ing.unit}</div>
                    </td>
                    <td className="fw-bold">{ing.currentStock} {ing.unit}</td>
                    <td>
                      {ing.currentStock <= 0 ? (
                        <span className="badge badge-danger">Out of Stock</span>
                      ) : ing.currentStock <= ing.reorderLevel ? (
                        <span className="badge badge-warning">Low Stock</span>
                      ) : (
                        <span className="badge badge-success">Healthy</span>
                      )}
                    </td>
                    <td>{ing.reorderLevel} {ing.unit}</td>
                    <td className="text-muted tiny-text">{ing.sku || ing._id.slice(-6)}</td>
                    <td className="text-end">
                      <div className="d-flex justify-content-end gap-2 text-primary">
                         <button type="button" className="btn btn-primary btn-sm px-3 py-1 fw-bold tiny-text" onClick={() => openRestockModal(ing)}>Restock</button>
                         <button className="btn-icon" onClick={() => openEditIngredient(ing)}><Edit2 size={14}/></button>
                         <button className="btn-icon delete" onClick={() => handleDeleteIngredient(ing._id)}><Trash2 size={14}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredIngredients.length === 0 && (
                  <tr><td colSpan="6" className="text-center py-5 text-muted">No ingredients found matching your criteria.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === 'units' && (
        <div className="animate-in">
          <div className="inventory-panel">
            <div className="panel-header">
              <div>
                <h5 className="fw-bold mb-1">Ingredient Units</h5>
                <p className="text-muted small mb-0">Create custom units for ingredient stock tracking.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end mb-4">
              <div className="md:col-span-4">
                <label className="block text-xs font-bold text-slate-600 mb-1">Unit Name</label>
                <input
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
                  placeholder="kg"
                  value={unitForm.name}
                  onChange={(e) => setUnitForm({ ...unitForm, name: e.target.value })}
                />
              </div>
              <div className="md:col-span-4">
                <label className="block text-xs font-bold text-slate-600 mb-1">Label</label>
                <input
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
                  placeholder="Kilogram"
                  value={unitForm.label}
                  onChange={(e) => setUnitForm({ ...unitForm, label: e.target.value })}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1">Symbol</label>
                <input
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
                  placeholder="kg"
                  value={unitForm.symbol}
                  onChange={(e) => setUnitForm({ ...unitForm, symbol: e.target.value })}
                />
              </div>
              <div className="md:col-span-2 flex gap-2">
                <button
                  type="button"
                  className="flex-1 h-10 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold hover:bg-slate-50"
                  onClick={() => { resetUnitForm(); setUnitError(''); }}
                >
                  Reset
                </button>
                <button
                  type="button"
                  className="flex-1 h-10 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold"
                  onClick={handleSaveUnit}
                >
                  {editingUnit ? 'Update' : 'Save'}
                </button>
              </div>
            </div>
            {unitError && <div className="text-rose-600 text-xs font-semibold mb-3">{unitError}</div>}

            <div className="table-glass overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>Unit</th>
                    <th>Label</th>
                    <th>Symbol</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {ingredientUnits.length === 0 && (
                    <tr>
                      <td colSpan="4" className="text-center py-4 text-muted">
                        No custom units yet.
                      </td>
                    </tr>
                  )}
                  {ingredientUnits.map((unit) => (
                    <tr key={unit._id}>
                      <td className="fw-semibold">{unit.name}</td>
                      <td>{unit.label || '-'}</td>
                      <td>{unit.symbol || '-'}</td>
                      <td className="text-end">
                        <button className="btn btn-link btn-sm" onClick={() => handleEditUnit(unit)}>
                          Edit
                        </button>
                        <button className="btn btn-link btn-sm text-danger" onClick={() => handleDeleteUnit(unit._id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {view === 'recipes' && (
        <div className="animate-in">
          <div className="search-filter-bar mb-3">
             <div className="search-input-wrapper" style={{ width: 'min(100%, 300px)' }}>
                <i><Search size={16} /></i>
                <input 
                  type="text" 
                  className="search-input" 
                  placeholder="Search recipes..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-4 h-9 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-sm transition-all"
                onClick={openAddRecipe}
              >
                <Plus size={14} /> Add Recipe
              </button>
          </div>

          {loadingRecipes ? (
            <div className="text-center py-5"><RefreshCw size={24} className="animate-spin" /></div>
          ) : (
            <div className="recipe-grid">
              {recipes.filter(r => r.menuItem?.name.toLowerCase().includes(searchTerm.toLowerCase())).map(recipe => (
                <div key={recipe._id} className="recipe-card">
                  <div className="recipe-card-header">
                    <div>
                      <div className="recipe-menu-name">{recipe.menuItem?.name}</div>
                      <div className="recipe-category">{recipe.menuItem?.category?.name || recipe.menuItem?.category || 'Uncategorized'}</div>
                    </div>
                    <div className="fw-bold text-primary">NPR {recipe.menuItem?.price}</div>
                  </div>
                  
                  <div className="recipe-ingredients-list">
                    {recipe.ingredients.slice(0, 4).map((i, idx) => (
                      <span key={idx} className="ingredient-pill">
                        {i.ingredient?.name} ({i.quantity}{i.ingredient?.unit})
                      </span>
                    ))}
                    {recipe.ingredients.length > 4 && (
                      <span className="ingredient-pill">+{recipe.ingredients.length - 4} more</span>
                    )}
                  </div>

                  <div className="recipe-actions">
                    <button className="btn btn-outline-primary btn-sm flex-grow-1" onClick={() => openEditRecipe(recipe)}>
                      <Edit2 size={14} className="me-2" /> Edit Details
                    </button>
                    <button className="btn-icon delete" onClick={() => handleDeleteRecipe(recipe._id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
              {recipes.length === 0 && (
                <div className="col-12 text-center py-5 text-muted">No recipes found. Start by mapping menu items to ingredients.</div>
              )}
            </div>
          )}
        </div>
      )}

      {view === 'transactions' && (
        <div className="animate-in">
          <div className="table-glass">
            <div className="inv-panel-head flex-wrap gap-2">
              <span className="fw-bold small">Audit Log ({filteredTransactions.length})</span>
              <div className="d-flex align-items-center gap-2 flex-wrap">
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
                  className="form-control form-control-sm"
                  style={{ width: 'auto' }}
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                />
                {logDate && (
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setLogDate('')}>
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
                  <th>Resulting Stock</th>
                  <th>Context / Reason</th>
                  <th>Recorded By</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map(t => (
                  <tr key={t._id}>
                    <td className="fw-bold">{t.ingredient?.name}</td>
                    <td className={t.delta > 0 ? 'text-success fw-bold' : 'text-danger fw-bold'}>
                      {t.delta > 0 ? '+' : ''}{t.delta} {t.ingredient?.unit}
                    </td>
                    <td>{ingredients.find(i => i._id === (t.ingredient?._id || t.ingredient))?.currentStock ?? '-'}</td>
                    <td>
                      <div className="tiny-text">{t.reason}</div>
                      {t.referenceOrder && <div className="text-muted" style={{ fontSize: '10px' }}>Ref: #{t.referenceOrder._id.slice(-6)}</div>}
                    </td>
                    <td>
                       <div className="small fw-semibold">{t.createdBy?.name || 'System'}</div>
                       <div className="text-muted tiny-text">{t.createdBy?.email || ''}</div>
                    </td>
                    <td className="text-muted tiny-text">
                       {new Date(t.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                    </td>
                  </tr>
                ))}
                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-5 text-muted">No stock history records match your filter.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === 'suppliers' && <SuppliersTab />}

      <IngredientModal 
        open={showIngredientModal} 
        onClose={() => setShowIngredientModal(false)}
        form={ingredientForm}
        setForm={setIngredientForm}
        onSave={handleSaveIngredient}
        isEdit={!!editingIngredient}
        units={ingredientUnits}
      />

      <RecipeModal 
        open={showRecipeModal}
        onClose={() => setShowRecipeModal(false)}
        menus={menus}
        ingredients={ingredients}
        onSave={handleSaveRecipe}
        initialData={editingRecipe}
      />

      {restockTarget && (
        <div className="modal-overlay" onClick={() => setRestockTarget(null)}>
          <div className="modal-panel" style={{ width: 'min(420px, 100%)' }} onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start gap-3 mb-4">
              <div>
                <h5 className="font-bold text-lg text-slate-900 m-0">Restock {restockTarget.name}</h5>
                <div className="text-slate-500 text-xs mt-1">
                  Current: <strong>{restockTarget.currentStock} {restockTarget.unit}</strong> • Reorder at {restockTarget.reorderLevel} {restockTarget.unit}
                </div>
              </div>
              <button
                type="button"
                className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100"
                onClick={() => setRestockTarget(null)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mb-3">
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Add Quantity ({restockTarget.unit})</label>
              <input
                type="number"
                min="0"
                step="any"
                autoFocus
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
                placeholder={`Enter amount in ${restockTarget.unit}`}
                value={restockAmount}
                onChange={(e) => {
                  setRestockAmount(e.target.value);
                  if (restockError) setRestockError('');
                }}
              />
            </div>

            <div className="inv-quick-chips mb-3">
              {[5, 10, 25, 50].map((val) => (
                <button
                  key={val}
                  type="button"
                  className="inv-quick-chip"
                  onClick={() => setRestockAmount(String((Number(restockAmount) || 0) + val))}
                >
                  +{val} {restockTarget.unit}
                </button>
              ))}
            </div>

            {restockError && <div className="text-rose-600 text-xs font-semibold mb-3">{restockError}</div>}

            <div className="flex justify-end gap-2 mt-4">
              <button
                type="button"
                className="px-4 h-10 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold hover:bg-slate-50"
                onClick={() => setRestockTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="px-4 h-10 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold disabled:opacity-50"
                onClick={submitRestock}
                disabled={restocking}
              >
                {restocking ? 'Updating...' : 'Confirm Restock'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInventory;
