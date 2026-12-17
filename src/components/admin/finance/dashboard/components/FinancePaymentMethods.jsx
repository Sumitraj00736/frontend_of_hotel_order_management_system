import React from 'react';

function fmt(n) { return `Rs ${Number(n || 0).toLocaleString('en-IN')}`; }

// Color mapping for payment methods
const PAYMENT_METHOD_COLORS = {
  'Cash': '#f5a524',
  'Card': '#3b82f6',
  'Bank Transfer': '#8b5cf6',
  'Online': '#10b981',
  'Wallet': '#ec4899',
  'Cheque': '#64748b'
};

/**
 * Payment Methods Component
 * Displays distribution of payments by method with visual bars
 */
const FinancePaymentMethods = ({ payMethods }) => {
  const totalAmount = payMethods.reduce((sum, m) => sum + (m.amount || 0), 0);

  return (
    <div className="fd-card fd-pay-methods-card flex flex-col h-full">
      <div className="fd-card-head">
        <div>
          <div className="fd-card-title">Payment Methods</div>
          <div className="fd-card-sub">Distribution of funds by method</div>
        </div>
      </div>

      {payMethods.length === 0 ? (
        <div className="fd-add-method flex-1 flex flex-col items-center justify-center">
          <div className="fd-add-method-icon text-3xl mb-2">📊</div>
          <div className="font-semibold text-slate-700 mb-1">No Data</div>
          <div className="text-xs text-slate-500 text-center">
            Methods will appear as transactions occur
          </div>
        </div>
      ) : (
        <div className="fd-method-list flex-1">
          {payMethods.map((m, i) => {
            const color = PAYMENT_METHOD_COLORS[m.method] || '#64748b';
            const percentage = totalAmount > 0 ? ((m.amount || 0) / totalAmount) * 100 : 0;

            return (
              <div key={i} className="fd-method-row">
                <div className="method-info flex-1 min-w-0">
                  <span className="method-name block text-sm font-medium text-slate-700">
                    {m.method}
                  </span>
                  <div className="progress mini-progress mt-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="progress-bar h-full transition-all duration-300"
                      style={{ width: `${percentage}%`, background: color }}
                    />
                  </div>
                </div>
                <strong className="method-amount text-sm font-semibold text-slate-800 ml-3">
                  {fmt(m.amount)}
                </strong>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FinancePaymentMethods;