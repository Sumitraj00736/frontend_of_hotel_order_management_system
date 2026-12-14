import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  RefreshCw,
  Wheat,
  Soup,
  History,
  LayoutDashboard,
  Package,
  Users,
  Warehouse
} from 'lucide-react';
import api from '../../../api/client.js';
import IngredientForm from './forms/IngredientForm.jsx';
import RecipeForm from './forms/RecipeForm.jsx';
import RestockForm from './forms/RestockForm.jsx';
import SuppliersTab from './SuppliersTab.jsx';
import InventoryDashboard from './InventoryDashboard.jsx';
import {
  IngredientsTab,
  UnitsTab,
  RecipesTab,
  TransactionsTab
} from './InventorySections.jsx';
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
  const [savingIngredient, setSavingIngredient] = useState(false);
  const [ingredientForm, setIngredientForm] = useState({
    name: '',
    unit: '',
    currentStock: '',
    reorderLevel: '10',
    defaultPrice: '',
    group: '',
    sku: '',
    openingQty: '',
    openingRate: '',
    openingValue: ''
  });

  const [ingredientUnits, setIngredientUnits] = useState([]);
  const [unitForm, setUnitForm] = useState({ name: '', label: '', symbol: '' });
  const [editingUnit, setEditingUnit] = useState(null);

  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [savingRecipe, setSavingRecipe] = useState(false);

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
      result = result.filter(
        (i) =>
          (i.name || '').toLowerCase().includes(q) ||
          (i.group || '').toLowerCase().includes(q) ||
          (i.sku || '').toLowerCase().includes(q)
      );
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
    setIngredientForm({
      name: '',
      unit: '',
      currentStock: '',
      reorderLevel: '10',
      defaultPrice: '',
      group: '',
      sku: '',
      openingQty: '',
      openingRate: '',
      openingValue: ''
    });
    if (!ingredientUnits.length) {
      loadUnits();
    }
    setShowIngredientModal(true);
  };

  const openEditIngredient = (ing) => {
    setEditingIngredient(ing);
    setIngredientForm({
      name: ing.name || '',
      unit: ing.unit || '',
      currentStock: ing.currentStock ?? '',
      reorderLevel: ing.reorderLevel ?? '',
      defaultPrice: ing.defaultPrice ?? '',
      group: ing.group || '',
      sku: ing.sku || '',
      openingQty: ing.openingQty ?? '',
      openingRate: ing.openingRate ?? '',
      openingValue: ing.openingValue ?? ''
    });
    if (!ingredientUnits.length) {
      loadUnits();
    }
    setShowIngredientModal(true);
  };

  const handleSaveIngredient = async () => {
    if (!ingredientForm.name || !ingredientForm.unit) return;
    setSavingIngredient(true);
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
    } finally {
      setSavingIngredient(false);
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
    setSavingRecipe(true);
    try {
      await api.post('/api/inventory/recipes', payload);
      setShowRecipeModal(false);
      fetchRecipes();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save recipe');
    } finally {
      setSavingRecipe(false);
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
        <InventoryDashboard
          stats={stats}
          ingredients={ingredients}
          transactions={transactions}
          onViewIngredients={() => setView('ingredients')}
          onViewHistory={() => setView('transactions')}
          onAddIngredient={openAddIngredient}
          onAddRecipe={() => {
            setView('recipes');
            openAddRecipe();
          }}
          onRestock={openRestockModal}
        />
      )}

      {view === 'ingredients' && (
        <IngredientsTab
          stats={stats}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filterType={filterType}
          setFilterType={setFilterType}
          filteredIngredients={filteredIngredients}
          onAdd={openAddIngredient}
          onRestock={openRestockModal}
          onEdit={openEditIngredient}
          onDelete={handleDeleteIngredient}
        />
      )}

      {view === 'units' && (
        <UnitsTab
          unitForm={unitForm}
          setUnitForm={setUnitForm}
          editingUnit={editingUnit}
          unitError={unitError}
          setUnitError={setUnitError}
          ingredientUnits={ingredientUnits}
          onReset={resetUnitForm}
          onSave={handleSaveUnit}
          onEdit={handleEditUnit}
          onDelete={handleDeleteUnit}
        />
      )}

      {view === 'recipes' && (
        <RecipesTab
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          loadingRecipes={loadingRecipes}
          recipes={recipes}
          onAdd={openAddRecipe}
          onEdit={openEditRecipe}
          onDelete={handleDeleteRecipe}
        />
      )}

      {view === 'transactions' && (
        <TransactionsTab
          filteredTransactions={filteredTransactions}
          ingredients={ingredients}
          logType={logType}
          setLogType={setLogType}
          logDate={logDate}
          setLogDate={setLogDate}
        />
      )}

      {view === 'suppliers' && <SuppliersTab />}

      <IngredientForm
        open={showIngredientModal}
        onClose={() => setShowIngredientModal(false)}
        form={ingredientForm}
        setForm={setIngredientForm}
        onSave={handleSaveIngredient}
        isEdit={!!editingIngredient}
        units={ingredientUnits}
        saving={savingIngredient}
      />

      <RecipeForm
        open={showRecipeModal}
        onClose={() => setShowRecipeModal(false)}
        menus={menus}
        ingredients={ingredients}
        onSave={handleSaveRecipe}
        initialData={editingRecipe}
        saving={savingRecipe}
      />

      <RestockForm
        restockTarget={restockTarget}
        restockAmount={restockAmount}
        setRestockAmount={setRestockAmount}
        restockError={restockError}
        setRestockError={setRestockError}
        restocking={restocking}
        onClose={() => setRestockTarget(null)}
        onSubmit={submitRestock}
      />
    </div>
  );
};

export default AdminInventory;
