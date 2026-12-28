export const datePresets = [
  ['today', 'Today'], ['yesterday', 'Yesterday'], ['week', 'This week'], ['lastWeek', 'Last week'],
  ['month', 'This month'], ['lastMonth', 'Last month'], ['year', 'This year'],
  ['byMonth', 'By month'], ['byYear', 'By year'], ['fiscal', 'Fiscal year'],
  ['daybook', 'By daybook'], ['lifetime', 'Lifetime'], ['custom', 'Custom range']
];

export const localDate = (date = new Date()) => {
  const pad = (n) => String(n).padStart(2, '0');
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
};
const fromDate = (value) => {
  const [y, m, d] = String(value || '').split('-').map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
};
const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
export const localDateTime = (date = new Date()) => localDate(date) + 'T' +
  String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0');

export function paymentDateRange(preset, values = {}, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const year = today.getFullYear();
  const month = today.getMonth();
  const week = addDays(today, -((today.getDay() + 6) % 7));
  let start, end;
  switch (preset) {
    case 'today': start = today; end = addDays(today, 1); break;
    case 'yesterday': start = addDays(today, -1); end = today; break;
    case 'week': start = week; end = addDays(week, 7); break;
    case 'lastWeek': start = addDays(week, -7); end = week; break;
    case 'month': start = new Date(year, month, 1); end = new Date(year, month + 1, 1); break;
    case 'lastMonth': start = new Date(year, month - 1, 1); end = new Date(year, month, 1); break;
    case 'year': start = new Date(year, 0, 1); end = new Date(year + 1, 0, 1); break;
    case 'byMonth': {
      start = fromDate((values.month || localDate(today).slice(0, 7)) + '-01');
      if (start) end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      break;
    }
    case 'byYear': {
      const y = Number(values.year || year);
      start = new Date(y, 0, 1); end = new Date(y + 1, 0, 1); break;
    }
    case 'daybook': start = fromDate(values.daybook); if (start) end = addDays(start, 1); break;
    case 'fiscal':
    case 'custom': {
      start = fromDate(values.from);
      const last = fromDate(values.to);
      end = last ? addDays(last, 1) : null;
      break;
    }
    default: return {};
  }
  if (!start || !end || !Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || start >= end) return null;
  return { from: start.toISOString(), to: end.toISOString() };
}
