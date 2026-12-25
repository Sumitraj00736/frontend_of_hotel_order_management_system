export const getOrderVersion = (order) => {
  if (!order || order.__v === undefined || order.__v === null) return null;
  const v = Number(order.__v);
  return Number.isFinite(v) ? v : null;
};

export const getOrderTimestamp = (order) => {
  const raw = order?.updatedAt || order?.createdAt;
  if (!raw) return 0;
  const t = new Date(raw).getTime();
  return Number.isFinite(t) ? t : 0;
};

/**
 * Returns true if `incoming` is newer than or equal to `current`
 * for the same order document. Prevents stale HTTP responses or
 * delayed socket.io events from regressing local state.
 */
export const isOrderNewerOrEqual = (incoming, current) => {
  if (!incoming) return false;
  if (!current) return true;
  if (incoming._id && current._id && String(incoming._id) !== String(current._id)) {
    return true;
  }

  const incomingV = getOrderVersion(incoming);
  const currentV = getOrderVersion(current);
  if (incomingV !== null && currentV !== null && incomingV !== currentV) {
    return incomingV > currentV;
  }

  const incomingTs = getOrderTimestamp(incoming);
  const currentTs = getOrderTimestamp(current);
  if (incomingTs && currentTs && incomingTs !== currentTs) {
    return incomingTs > currentTs;
  }

  return true;
};

export const getOrderItemKey = (item) =>
  `${String(item?.menuItem?._id || item?.menuItem || '')}::${item?.variantId || item?.variant?._id || ''}`;
