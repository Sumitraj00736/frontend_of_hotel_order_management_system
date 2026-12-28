export const getAddOnIds = (item) => [...new Set(
  (item?.addOnIds || item?.addOns || []).map((row) => String(row?.addOnId || row?._id || row || '')).filter(Boolean)
)].sort();

export const getAddOnLabel = (item) => (item?.addOns || [])
  .map((row) => row?.name).filter(Boolean).join(', ');

export const getOrderItemKey = (item) => {
  const ids = getAddOnIds(item);
  const menu = item?.menuItem?._id || item?.menuItem || '';
  return `${String(menu)}::${item?.variantId || item?.variant?._id || ''}${ids.length ? '::' + ids.join(',') : ''}`;
};
