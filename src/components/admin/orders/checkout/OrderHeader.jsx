import React from 'react';
import { X, Printer } from 'lucide-react';

const OrderHeader = ({ title, onClose, onPrint, printLabel = 'Print Estimate', printDisabled = false }) => {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 border-b border-gray-200 bg-white shrink-0">
      <h2 className="text-sm sm:text-base font-bold text-gray-900 tracking-tight truncate m-0">
        {title}
      </h2>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          title={printLabel}
          disabled={printDisabled}
          onClick={onPrint}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <Printer size={14} />
          <span>{printLabel}</span>
        </button>
        <button
          type="button"
          aria-label="Close checkout"
          onClick={onClose}
          className="flex items-center justify-center w-8 h-8 rounded-lg text-gray-500 bg-gray-100 hover:bg-red-50 hover:text-red-500 transition cursor-pointer"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default OrderHeader;
