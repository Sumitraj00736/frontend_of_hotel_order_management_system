import React from 'react';
import { X, Printer, Zap, Download } from 'lucide-react';

const OrderHeader = ({ title, onClose, onPrint }) => {
  return (
    <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-5 sm:py-3 border-b border-gray-100 bg-white shrink-0">
      <h2 className="text-sm sm:text-base font-bold text-gray-800 tracking-tight truncate m-0">
        {title}
      </h2>
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        <button
          type="button"
          title="Quick Mode"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-500 rounded-lg hover:bg-gray-100 transition"
        >
          <Zap size={13} /> <span>Quick Mode</span>
        </button>
        <button
          type="button"
          title="Download"
          className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-medium text-gray-500 rounded-lg hover:bg-gray-100 transition"
        >
          <Download size={14} /> <span className="hidden md:inline">Download</span>
        </button>
        <button
          type="button"
          title="Print Estimate"
          onClick={onPrint}
          className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-50 sm:bg-transparent rounded-lg hover:bg-gray-100 transition"
        >
          <Printer size={14} /> <span className="hidden sm:inline">Print Estimate</span>
        </button>
        <button
          type="button"
          aria-label="Close checkout"
          onClick={onClose}
          className="ml-0.5 flex items-center justify-center w-8 h-8 rounded-full text-gray-500 bg-gray-100 sm:bg-transparent hover:bg-red-50 hover:text-red-500 transition"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default OrderHeader;
