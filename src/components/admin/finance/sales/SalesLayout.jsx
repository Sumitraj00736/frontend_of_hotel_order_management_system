import React, { useState } from 'react';
import { Plus, FileText, RotateCcw } from 'lucide-react';
import SalesInvoiceTab from './SalesInvoiceTab.jsx';
import SalesReturnsTab from './SalesReturnsTab.jsx';
import SalesReturnFormModal from './SalesReturnFormModal.jsx';

const TABS = [
  { id: 'invoices', label: 'Sales Invoices', icon: FileText, color: 'blue' },
  { id: 'returns', label: 'Sales Returns', icon: RotateCcw, color: 'rose' }
];

const TAB_COLORS = {
  blue: 'text-blue-600 bg-blue-50 hover:bg-blue-100',
  rose: 'text-rose-600 bg-rose-50 hover:bg-rose-100'
};

export default function SalesLayout({ activeTab, onTabChange }) {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(false);

  // Modal states
  const [showAddReturn, setShowAddReturn] = useState(false);
  const [showAddInvoice, setShowAddInvoice] = useState(false);

  const currentTab = activeTab || 'invoices';

  const handleRefresh = () => setRefreshKey(prev => prev + 1);

  const renderHeaderAction = () => {
    if (currentTab === 'invoices') {
      return (
        <button
          onClick={() => setShowAddInvoice(true)}
          className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New Invoice</span>
        </button>
      );
    }
    if (currentTab === 'returns') {
      return (
        <button
          onClick={() => setShowAddReturn(true)}
          className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-rose-600 border border-rose-600 rounded-lg hover:bg-rose-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Sales Return</span>
        </button>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Sales Management</h1>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              <div className="flex items-center gap-3">
                {renderHeaderAction()}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-slate-200">
        <div className="container mx-auto px-4">
          <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg mb-4">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const isActive = currentTab === tab.id;
              const baseClasses = 'flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all';

              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`${baseClasses} ${isActive ? 'bg-white shadow' : 'bg-transparent text-slate-600 hover:text-slate-900'}`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 md:p-8">
        {currentTab === 'invoices' && (
          <SalesInvoiceTab dateFrom={dateFrom} dateTo={dateTo} refreshKey={refreshKey} setLoading={setLoading} />
        )}
        {currentTab === 'returns' && (
          <SalesReturnsTab
            dateFrom={dateFrom}
            dateTo={dateTo}
            refreshKey={refreshKey}
            setLoading={setLoading}
            showAddExternal={showAddReturn}
            setShowAddExternal={setShowAddReturn}
          />
        )}
      </main>

      {/* Modals */}
      <SalesReturnFormModal open={showAddReturn} onClose={() => setShowAddReturn(false)} onSaved={handleRefresh} />
    </div>
  );
}