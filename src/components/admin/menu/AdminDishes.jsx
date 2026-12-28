import React, { useMemo, useState } from 'react';
import '../../../common/css/admin/menu/dishes.css';
import AdminDishesList from './AdminDishesList.jsx';
import AdminDishForm from './AdminDishForm.jsx';

const AdminDishes = ({ dishes, pagination, categories, submenus, addOns, onToggle, onRefresh, onCreate, onUpdate, onDelete, onQueryChange, onRequestOptions }) => {
  const [view, setView] = useState('list');
  const [selectedDish, setSelectedDish] = useState(null);
  const [search, setSearch] = useState('');

  const filtered = useMemo(
    () => dishes.filter((d) => d.name.toLowerCase().includes(search.toLowerCase())),
    [dishes, search]
  );

  const stats = useMemo(() => {
    const total = dishes.length;
    const active = dishes.filter((d) => d.isAvailable).length;
    const topType = dishes.reduce((acc, d) => {
      const key = d.type || 'Other';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    const topTypeEntry = Object.entries(topType).sort((a, b) => b[1] - a[1])[0] || ['-', 0];
    const avgPrice = total
      ? Math.round(dishes.reduce((sum, d) => sum + (Number(d.price) || 0), 0) / total)
      : 0;
    return {
      total: pagination?.total ?? total,
      pageTotal: total,
      active,
      inactive: total - active,
      topType: topTypeEntry[0],
      topTypeCount: topTypeEntry[1],
      avgPrice,
      categoriesCount: new Set(dishes.map((dish) => dish.category?._id || dish.category).filter(Boolean)).size
    };
  }, [dishes, pagination]);

  const handleAdd = () => {
    onRequestOptions?.();
    setSelectedDish(null);
    setView('create');
  };

  const handleEdit = (dish) => {
    onRequestOptions?.();
    setSelectedDish(dish);
    setView('edit');
  };

  const handleSave = async (payload) => {
    if (view === 'edit' && selectedDish) {
      await onUpdate(selectedDish._id, payload);
    } else {
      await onCreate(payload);
    }
    setView('list');
  };

  return (
    <div className="dishes-page">
      {view === 'list' && (
        <AdminDishesList
          stats={stats}
          dishes={filtered}
          pagination={pagination}
          search={search}
          onSearch={setSearch}
          onQueryChange={onQueryChange}
          onRequestOptions={onRequestOptions}
          categories={categories}
          submenus={submenus}
          onRefresh={onRefresh}
          onAdd={handleAdd}
          onEdit={handleEdit}
          onDelete={onDelete}
          onToggle={onToggle}
        />
      )}
      {view !== 'list' && (
        <AdminDishForm
          mode={view}
          dish={selectedDish}
          categories={categories}
          submenus={submenus}
          addOns={addOns}
          onCancel={() => setView('list')}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default AdminDishes;
