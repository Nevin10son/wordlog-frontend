// Days are "YYYY-MM-DD" strings in the learner's local calendar.
const pad = (n) => String(n).padStart(2, '0');

export const toISODate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => toISODate(new Date());

export const parseISODate = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (iso, n) => {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + n);
  return toISODate(d);
};

const LOCALE = 'en-IN';

export const formatLong = (iso) =>
  parseISODate(iso).toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export const formatShort = (iso) =>
  parseISODate(iso).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' });

export const formatMonth = (iso) => parseISODate(iso).toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' });

export const weekdayShort = (iso) => parseISODate(iso).toLocaleDateString(LOCALE, { weekday: 'short' });

// "14 DEC" — the stamp in the corner of a word card.
export const stampDate = (iso) =>
  parseISODate(iso).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' }).toUpperCase();

// "MONDAY 14 DECEMBER 2026" — the stamp across the top of the Today page.
export const stampLong = (iso) => formatLong(iso).toUpperCase().replace(/,/g, '');

// "14 · 12 · 26" — the filing number on a card.
export const stampNumeric = (iso) => {
  const [y, m, d] = iso.split('-');
  return `${d} · ${m} · ${y.slice(2)}`;
};

export function relativeLabel(iso) {
  const today = todayISO();
  if (iso === today) return 'Today';
  if (iso === addDays(today, -1)) return 'Yesterday';
  return parseISODate(iso).toLocaleDateString(LOCALE, { weekday: 'long' });
}

// The seven days ending today, oldest first — the strip at the foot of Today.
export function lastSevenDays(today = todayISO()) {
  return Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
}

// Every cell of a month grid, Monday-first, padded so weeks line up.
export function monthGrid(iso) {
  const d = parseISODate(iso);
  const year = d.getFullYear();
  const month = d.getMonth();
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7; // Monday = 0
  const days = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: lead }, () => null);
  for (let i = 1; i <= days; i += 1) cells.push(toISODate(new Date(year, month, i)));
  while (cells.length % 7) cells.push(null);
  return cells;
}

export function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

// "9:12 pm"
export const formatTime = (value) =>
  new Date(value).toLocaleTimeString(LOCALE, { hour: 'numeric', minute: '2-digit' }).toLowerCase();
