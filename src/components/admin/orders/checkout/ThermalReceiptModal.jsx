import React, { useRef } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Printer, X } from 'lucide-react';
import OrderInvoicePanel from './OrderInvoicePanel.jsx';
import { printInvoiceElement } from '../../../../utils/orders/printInvoice.js';

const ThermalReceiptModal = ({
  order,
  isOpen,
  onClose,
  previewState = {},
  staff = [],
  total,
}) => {
  const invoiceRef = useRef(null);

  if (!isOpen || !order) return null;

  const invoiceNo = order.invoiceNo || order.kotNo || order._id?.slice(-6) || 'Estimate';
  const resolvedTotal =
    total ?? previewState.total ?? order.finalAmount ?? order.totalAmount ?? 0;

  const handlePrint = () => {
    printInvoiceElement(invoiceRef.current, `Invoice ${invoiceNo}`);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/50 backdrop-blur-[4px] p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md max-h-[90vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close receipt"
          className="absolute top-3.5 right-3.5 w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 transition cursor-pointer"
        >
          <X size={16} />
        </button>

        <div className="pt-6 pb-4 px-6 text-center shrink-0">
          <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-2.5">
            <CheckCircle2 size={32} className="text-emerald-500" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 m-0">Successful Checkout</h3>
          <p className="text-xs text-slate-500 mt-0.5">Ready to print customer receipt</p>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-4 bg-slate-50/70 pt-4 border-y border-slate-100">
          <OrderInvoicePanel
            panelRef={invoiceRef}
            order={order}
            total={resolvedTotal}
            staff={staff}
            previewState={previewState}
          />
        </div>

        <div className="p-4 flex items-center gap-2.5 bg-white shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-10 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-sm font-semibold text-gray-700 transition cursor-pointer"
          >
            Done
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="flex-1 h-10 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
          >
            <Printer size={16} />
            Print Receipt
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ThermalReceiptModal;
