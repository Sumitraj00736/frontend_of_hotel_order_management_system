import React, { useState, useMemo } from 'react';
import { Search, X, Users, User, LayoutGrid } from 'lucide-react';
import './AdminAddOrderModal.css';

const AdminAddOrderModal = ({ 
  open, 
  onClose, 
  type = 'dine_in',
  initialTab = 'table', 
  tables = [], 
  customers = [], 
  staff = [],
  onSelect 
}) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [search, setSearch] = useState('');

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const filteredItems = useMemo(() => {
    const q = search.toLowerCase();
    if (activeTab === 'table') {
      return tables.filter(t => 
        (t.name || `Table ${t.tableNumber}`).toLowerCase().includes(q)
      );
    } else if (activeTab === 'customer') {
      return customers.filter(c => 
        (c.name || '').toLowerCase().includes(q) || 
        (c.phone || '').includes(q)
      );
    } else {
      return staff.filter(s => 
        (s.name || '').toLowerCase().includes(q) || 
        (s.email || '').toLowerCase().includes(q)
      );
    }
  }, [activeTab, search, tables, customers, staff]);

  if (!open) return null;

  const handleSelect = (item) => {
    onSelect({
      type: activeTab,
      id: item._id || item.id,
      name: item.name || (activeTab === 'table' ? `Table ${item.tableNumber}` : 'Unnamed'),
      data: item
    });
  };

  return (
    <div className="additem-overlay admin-add-order-picker">
      <div className="additem-card admin-add-order-picker__panel">
        <div className="admin-add-order-picker__header">
          <div>
            <h4 className="admin-add-order-picker__title">
              Add {type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
            </h4>
            <div className="admin-add-order-picker__subtitle">Select {activeTab === 'table' ? 'a table' : activeTab === 'customer' ? 'a customer' : 'staff member'} to proceed</div>
          </div>
          <button type="button" className="admin-add-order-picker__close" aria-label="Close table selection" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="admin-add-order-picker__body">
          <div className="admin-add-order-picker__toolbar">
            <div className="admin-add-order-picker__tabs" role="tablist" aria-label="Order target type">
              {[
                { id: 'table', label: 'Table', icon: <LayoutGrid size={16} /> },
                { id: 'customer', label: 'Customer', icon: <Users size={16} /> },
                { id: 'staff', label: 'Staff', icon: <User size={16} /> }
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`admin-add-order-picker__tab ${activeTab === tab.id ? 'active' : ''}`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            <label className="admin-add-order-picker__search">
              <Search size={17} aria-hidden="true" />
              <input
                type="text"
                aria-label={`Search ${activeTab}s`}
                placeholder={`Search ${activeTab}...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')}><X size={15} /></button>}
            </label>
          </div>

          <section className="admin-add-order-picker__results" aria-live="polite">
            <div className="admin-add-order-picker__results-head">
              <h6>{activeTab === 'table' ? 'Available tables' : activeTab === 'customer' ? 'Customers' : 'Staff members'}</h6>
              <span>{filteredItems.length} {filteredItems.length === 1 ? 'option' : 'options'}</span>
            </div>
            <div className="admin-add-order-picker__grid">
              {filteredItems.map(item => (
                <div key={item._id || item.id}>
                  <button
                    type="button"
                    className={`admin-add-order-picker__option ${activeTab === 'table' && item.status === 'occupied' ? 'is-occupied' : ''}`}
                    onClick={() => handleSelect(item)}
                  >
                    {activeTab === 'table' && <span className="admin-add-order-picker__table-icon"><LayoutGrid size={17} /></span>}
                    <span className="admin-add-order-picker__option-copy">
                      <strong>{item.name || (activeTab === 'table' ? `Table ${item.tableNumber}` : 'Unnamed')}</strong>
                      {activeTab !== 'table' && <span>{item.phone || item.email || item.role || ' '}</span>}
                    </span>
                    {activeTab === 'table' && (
                      <span className={`admin-add-order-picker__status ${item.status === 'occupied' ? 'busy' : 'free'}`}>
                        <span />{item.status === 'occupied' ? 'Busy' : 'Free'}
                      </span>
                    )}
                  </button>
                </div>
              ))}
              {filteredItems.length === 0 && (
                <div className="admin-add-order-picker__empty">
                  <span className="admin-add-order-picker__empty-icon"><Search size={19} /></span>
                  <strong>No {activeTab}s found</strong>
                  <span>{search ? `Nothing matches “${search}”.` : `There are no ${activeTab}s to show.`}</span>
                  {search && <button type="button" onClick={() => setSearch('')}>Clear search</button>}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AdminAddOrderModal;
