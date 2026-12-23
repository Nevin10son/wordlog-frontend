import clsx from 'clsx';

export const cn = (...args) => clsx(...args);

export const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Matches the word and simple inflections inside a sentence:
// "meticulous" → "meticulously", "abate" → "abated", "carry" → "carried".
export function wordRegex(word, flags = 'gi') {
  const w = (word || '').trim();
  if (!w) return null;
  let stem = w;
  if (!/\s/.test(w) && w.length > 4 && /[ey]$/i.test(w)) stem = w.slice(0, -1);
  const pattern = escapeRegExp(stem).replace(/\s+/g, '\\s+');
  return new RegExp(`(\\b${pattern}[\\w'-]*)`, flags);
}

export const containsWord = (text, word) => {
  const rx = wordRegex(word, 'i');
  return rx ? rx.test(text) : false;
};

export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// Small stable hash, used to pick the same "word of the day" all day long.
export function hashString(s) {
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
