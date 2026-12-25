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
    { id: 'dine_in', label: 'Dine-in', icon: <UtensilsCrossed size={15} /> },
    { id: 'delivery', label: 'Delivery', icon: <Bike size={15} /> },
    { id: 'takeaway', label: 'Takeaway', icon: <ShoppingBag size={15} /> },
    { id: 'pickup', label: 'Pick up', icon: <ShoppingCart size={15} /> },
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
      <main className="pos-main-content gap-3">
        <header className="bg-white border border-slate-200/80 rounded-2xl px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center shadow-sm shadow-orange-200 shrink-0">
              <ShoppingCart size={18} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight m-0 leading-tight">
                  Build an Order
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-50 text-orange-600 border border-orange-200/70 text-[10px] font-bold">
                  {orderTargetName}
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 m-0 mt-0.5 truncate">
                Choose order type and tap dishes to add to cart
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="hidden md:inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200/80">
              {orderTypes.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  aria-pressed={orderType === type.id}
                  onClick={() => setOrderType(type.id)}
                  className={`inline-flex items-center gap-1.5 px-3 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    orderType === type.id
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                  }`}
                >
                  {type.icon}
                  <span>{type.label}</span>
                </button>
              ))}
            </div>

            <MobileChoiceDropdown
              className="md:hidden"
              label="Order type"
              value={orderType}
              options={orderTypes.map((type) => ({ value: type.id, label: type.label, icon: type.icon }))}
              onChange={setOrderType}
            />

            <button
              type="button"
              onClick={() => setMobileCartOpen?.(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-orange-50 border border-orange-200/80 text-orange-700 text-xs font-bold tabular-nums whitespace-nowrap shrink-0 cursor-pointer hover:bg-orange-100 transition"
              role="status"
              aria-live="polite"
            >
              <ShoppingCart size={14} />
              <span>{cartItemCount} {cartItemCount === 1 ? 'item' : 'items'}</span>
              {cartTotal > 0 && (
                <span className="pl-1.5 ml-0.5 border-l border-orange-200 font-extrabold">
                  Rs {Number(cartTotal).toLocaleString()}
                </span>
              )}
            </button>
          </div>
        </header>

        <div className="pos-menu-wrapper flex-1 min-h-0">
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
