import React, { useEffect, useMemo, useState } from 'react';
import api from '../../../../api/client.js';
import InvoicePreviewCard from '../../settings/order/InvoicePreviewCard.jsx';
import { buildInvoicePreviewData, mergeInvoiceSettings } from '../../settings/order/invoicePreviewUtils.js';

const OrderInvoicePanel = ({ order, total, previewState = {}, staff = [], panelRef }) => {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .get('/api/settings/invoice', { params: { _ts: Date.now() } })
      .then((res) => {
        if (active) setSettings(mergeInvoiceSettings(res.data || {}));
      })
      .catch(() => {
        if (active) setSettings(mergeInvoiceSettings({}));
      });
    return () => { active = false; };
  }, []);

  const assignedStaffName = useMemo(() => {
    if (!previewState.assignedStaffId) return '';
    return staff.find((m) => m._id === previewState.assignedStaffId)?.name || '';
  }, [previewState.assignedStaffId, staff]);

  const preview = useMemo(
    () =>
      buildInvoicePreviewData({
        order,
        summary: { ...previewState, total },
        invoiceSettings: settings || {},
        assignedStaffName,
      }),
    [order, previewState, settings, total, assignedStaffName]
  );

  return (
    <div ref={panelRef} className="rounded-xl border border-gray-100 bg-white shadow-sm overflow-hidden">
      <InvoicePreviewCard preview={preview} settings={settings || {}} />
    </div>
  );
};

export default OrderInvoicePanel;
