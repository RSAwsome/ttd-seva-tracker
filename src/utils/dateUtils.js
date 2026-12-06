/**
 * Date & Cooling-Off helpers for TTD Seva & Yatra Tracker.
 * All date strings use ISO YYYY-MM-DD format to avoid timezone drift.
 */

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(dateStr, days) {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return '';
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  dt.setUTCDate(dt.getUTCDate() + days);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function diffDaysISO(fromStr, toStr) {
  if (!fromStr || !toStr) return 0;
  const [y1, m1, d1] = fromStr.split('-').map(Number);
  const [y2, m2, d2] = toStr.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.ceil((t2 - t1) / (1000 * 60 * 60 * 24));
}

export function computeCoolingOpenDates(entry) {
  return {
    pOpen: entry.pacDate ? addDaysISO(entry.pacDate, 31) : '',
    aOpen: entry.arjithaDate ? addDaysISO(entry.arjithaDate, 120) : '',
    sOpen: entry.sdDate ? addDaysISO(entry.sdDate, 31) : ''
  };
}

export function getCoolingStatus(openDateStr) {
  if (!openDateStr) {
    return { status: 'none', label: '—', daysLeft: 0 };
  }
  const today = getTodayISO();
  const daysLeft = diffDaysISO(today, openDateStr);
  if (daysLeft <= 0) {
    return { status: 'open', label: 'OPEN', daysLeft: 0 };
  }
  return { status: 'locked', label: `${daysLeft}d left`, daysLeft };
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '—';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateStr;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function formatTime12h(timeStr) {
  if (!timeStr) return '';
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  if (isNaN(h)) return timeStr;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${mStr || '00'} ${ampm}`;
}

export function formatDateTime(dateStr, timeStr) {
  if (!dateStr) return 'Not scheduled';
  const d = formatShortDate(dateStr);
  const t = formatTime12h(timeStr);
  return t ? `${d} · ${t}` : d;
}
