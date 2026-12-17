import React from 'react';
import { UtensilsCrossed, Bike, ShoppingBag, ShoppingCart } from 'lucide-react';
import MenuSection from '../../../components/admin/orders/create/MenuSection.jsx';
import WaiterCart from '../../../components/waiter/Cart/WaiterCart.jsx';
import MobileChoiceDropdown from '../MobileChoiceDropdown.jsx';
import '../../../common/css/waiter/dashboard/waiterposdashboard.css';

const WaiterPOSDashboard = ({
  menus = [],
  canViewMenu,
  canViewOrders,
  canViewCustomers,
  orderType,
  setOrderType,
  addSubMenu,
  menuSubMenus,
  search,
  setSearch,
  addCategory,
  menuCategories,
  setAddCategory,
  setAddSubMenu,
  filteredMenu,
  addToCart,
  setCustomizeItem,
  tables,
  selectedTable,
  setSelectedTable,
  cart,
  cartTotal,
  updateQty,
  handleInitCheckout,
  editingOrderId,
  spiceLevel,
  setSpiceLevel,
  instructions,
  setInstructions,
  freeTable,
  customers,
  selectedCustomer,
  setSelectedCustomer,
  setMobileCartOpen
}) => {
  const orderTypes = [
    { id: 'dine_in', label: 'Dine-in', icon: <UtensilsCrossed size={16} /> },
    { id: 'delivery', label: 'Delivery', icon: <Bike size={16} /> },
    { id: 'takeaway', label: 'Takeaway', icon: <ShoppingBag size={16} /> },
    { id: 'pickup', label: 'Pick up', icon: <ShoppingCart size={16} /> },
  ];
  const cartItemCount = cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  const selectedTableDetails = tables.find((table) => table._id === selectedTable);
  const orderTargetName = orderType === 'dine_in' && selectedTableDetails
    ? `Table ${selectedTableDetails.tableNumber}`
    : orderType === 'delivery'
      ? 'Delivery'
      : orderType === 'takeaway'
        ? 'Takeaway'
        : orderType === 'pickup'
          ? 'Pick up'
          : 'Walk-in';

  return (
    <div className={`pos-dashboard-container ${cartItemCount > 0 ? 'has-cart-items' : ''}`}>
      {/* Main Menu Section */}
      <main className="pos-main-content">
        <header className="pos-top-bar">
          <div className="pos-workspace-heading">
            <div className="pos-workspace-icon"><ShoppingCart size={19} /></div>
            <div className="pos-workspace-copy">
              <span className="pos-workspace-eyebrow">CURRENT WORKSPACE</span>
              <h1>Build an Order</h1>
              <p>Tap to start adding items</p>
            </div>
          </div>
          <div className="order-type-nav">
            {orderTypes.map((type) => (
              <button
                key={type.id}
                type="button"
                className={`nav-type-btn ${orderType === type.id ? 'active' : ''}`}
                aria-pressed={orderType === type.id}
                onClick={() => setOrderType(type.id)}
              >
                {type.icon}
                <span>{type.label}</span>
              </button>
            ))}
          </div>
          <MobileChoiceDropdown
            className="mobile-order-type-picker"
            label="Order type"
            value={orderType}
            options={orderTypes.map((type) => ({ value: type.id, label: type.label, icon: type.icon }))}
            onChange={setOrderType}
          />
          <div className="pos-cart-count" role="status" aria-live="polite" aria-atomic="true">
            <ShoppingCart size={15} />
            <span>{cartItemCount} {cartItemCount === 1 ? 'item' : 'items'}</span>
          </div>
        </header>

        <div className="pos-menu-wrapper">
          {canViewMenu ? (
            <MenuSection
              allowViewToggle
              orderTargetName={orderTargetName}
              addSubMenu={addSubMenu}
              menuSubMenus={menuSubMenus}
              addSearch={search}
              onSearchChange={setSearch}
              addCategory={addCategory}
              menuCategories={menuCategories}
              onCategoryChange={({ category, subMenu }) => {
                if (category) setAddCategory(category);
                if (subMenu !== undefined) setAddSubMenu(subMenu);
              }}
              filteredMenus={filteredMenu}
              onAdd={addToCart}
              onCustomize={setCustomizeItem}
              tableOptions={tables}
              selectedTableId={selectedTable}
              onTableChange={setSelectedTable}
              cartItemQuantities={cart.reduce((acc, item) => {
                const id = item.menuItem?._id || item.menuItem;
                if (id) acc[id] = (acc[id] || 0) + (Number(item.quantity) || 0);
                return acc;
              }, {})}
            />
          ) : (
            <div className="pos-empty-state">No menu permissions</div>
          )}
        </div>
      </main>

      {/* Sidebar Cart Section */}
      <aside className="pos-sidebar-section">
        {canViewOrders ? (
          <WaiterCart
            cart={cart}
            menuItems={menus}
            cartTotal={cartTotal}
            onUpdateQty={updateQty}
            onPlaceOrder={handleInitCheckout}
            editing={Boolean(editingOrderId)}
            spiceLevel={spiceLevel}
            onSpiceChange={setSpiceLevel}
            instructions={instructions}
            onInstructionsChange={setInstructions}
            tables={tables}
            selectedTable={selectedTable}
            onSelectTable={setSelectedTable}
            onFreeTable={freeTable}
            customers={customers}
            selectedCustomer={selectedCustomer}
            onSelectCustomer={setSelectedCustomer}
            showCustomer={canViewCustomers || orderType === 'takeaway'}
            orderType={orderType}
            onOrderTypeChange={setOrderType}
            onClose={() => setMobileCartOpen(false)}
          />
        ) : null}
      </aside>
    </div>
  );
};

export default WaiterPOSDashboard;
