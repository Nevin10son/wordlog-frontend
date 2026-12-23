import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HUES, POS_HUE } from '../../lib/constants';
import { formatMonth, monthGrid, parseISODate, todayISO } from '../../lib/dates';
import { cn } from '../../lib/utils';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/**
 * The month at a glance, on a black panel so the brights carry.
 * Each date you logged a word on is filled with that word's part-of-speech
 * colour; days you missed stay empty. Clicking a date filters the archive.
 *
 * `entries` is the word index: [{ date, partOfSpeech }, …].
 */
export default function MiniCalendar({ entries = [], selected, onSelect }) {
  const today = todayISO();
  const [cursor, setCursor] = useState(() => (selected ? `${selected.slice(0, 7)}-01` : `${today.slice(0, 7)}-01`));

  // Latest word of each date decides that date's colour.
  const byDate = useMemo(() => {
    const map = new Map();
    entries.forEach((e) => {
      if (e.date && !map.has(e.date)) map.set(e.date, e.partOfSpeech);
    });
    return map;
  }, [entries]);

  const cells = monthGrid(cursor);
  const inMonth = cells.filter(Boolean);
  const logged = inMonth.filter((d) => byDate.has(d)).length;
  const shift = (n) => {
    const d = parseISODate(cursor);
    d.setMonth(d.getMonth() + n, 1);
    setCursor(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`);
  };

  return (
    <div className="hard-lg rounded-3xl bg-[#17171b] p-5 text-[#fbf9f3]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="display text-[22px]">{formatMonth(cursor).split(' ')[0]}</h3>
        <div className="flex items-center gap-2">
          <span className="stamp text-[10px] text-[#fbf9f3]/55">
            {logged} of {inMonth.length} days
          </span>
          <button
            type="button"
            onClick={() => shift(-1)}
            className="rounded-lg p-1 text-[#fbf9f3]/60 transition hover:bg-white/10 hover:text-[#fbf9f3]"
            aria-label="Previous month"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => shift(1)}
            className="rounded-lg p-1 text-[#fbf9f3]/60 transition hover:bg-white/10 hover:text-[#fbf9f3]"
            aria-label="Next month"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="stamp pb-1 text-center text-[10px] text-[#fbf9f3]/45">
            {d}
          </span>
        ))}

        {cells.map((iso, i) => {
          if (!iso) return <span key={`pad${i}`} />;
          const pos = byDate.get(iso);
          const hue = pos ? HUES[POS_HUE[pos] || 'chalk'] : null;
          const isSelected = selected === iso;
          const isToday = iso === today;
          const day = Number(iso.slice(8));

          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelect?.(isSelected ? '' : iso)}
              disabled={!hue}
              title={`${day} ${formatMonth(cursor)}${pos ? ` · ${pos}` : ' · nothing logged'}`}
              className={cn(
                'num flex aspect-square items-center justify-center rounded-lg font-mono text-[12px] font-bold transition',
                hue ? cn(hue.fill, 'hover:scale-110') : 'text-[#fbf9f3]/22 ring-1 ring-inset ring-white/10 hover:text-[#fbf9f3]/55',
                isToday && !isSelected && 'ring-2 ring-[#fbf9f3]/70',
                isSelected && 'ring-[3px] ring-[#fbf9f3]'
              )}
            >
              {day}
            </button>
          );
        })}
      </div>

      <p className="stamp mt-4 border-t border-white/12 pt-3 text-[10px] text-[#fbf9f3]/45">
        {parseISODate(cursor).getFullYear()} · tap a date to filter
      </p>
    </div>
  );
}

// The key to the colours. Shown under the preview card and the calendar.
export function PosLegend({ items, className }) {
  return (
    <ul className={cn('flex flex-wrap items-center gap-x-4 gap-y-2', className)}>
      {items.map(({ label, hue, count }) => (
        <li key={label} className="flex items-center gap-1.5 text-[13px] font-bold">
          <span className={cn('size-3.5 rounded-[4px] border-2 border-edge', HUES[hue].dot)} aria-hidden="true" />
          <span>{label}</span>
          {count != null && <span className="num font-mono text-[11px] text-soft">{count}</span>}
        </li>
      ))}
    </ul>
  );
}
