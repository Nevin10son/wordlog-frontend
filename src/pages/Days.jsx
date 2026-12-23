import { useMemo } from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { CalendarPlus, NotebookPen } from 'lucide-react';
import { useUI } from '../context/UIContext';
import { useDays, useWordIndex } from '../hooks/queries';
import { HUES, POS_HUE } from '../lib/constants';
import { formatMonth, parseISODate, relativeLabel, todayISO, weekdayShort } from '../lib/dates';
import { cn, plural } from '../lib/utils';
import PageHeader from '../components/ui/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';

function DayRow({ day, hue, index }) {
  const isToday = day.date === todayISO();
  const extra = day.wordCount - day.preview.length;

  return (
    <motion.li
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(index, 10) * 0.03 }}
    >
      <Link to={`/days/${day._id}`} className="hard lift flex gap-4 rounded-2xl bg-sheet p-4">
        {/* the date, as a stamped block in the day's colour */}
        <span
          className={cn(
            'flex size-16 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-edge',
            hue ? hue.fill : 'bg-panel text-soft'
          )}
        >
          <span className="num display text-2xl">{parseISODate(day.date).getDate()}</span>
          <span className="stamp text-[9px] opacity-75">{weekdayShort(day.date)}</span>
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-3">
            <span className={cn('text-[17px] font-extrabold', isToday && 'text-pop-red')}>
              {relativeLabel(day.date)}
            </span>
            <span className="stamp shrink-0 text-[10px] text-soft">{plural(day.wordCount, 'word')}</span>
          </span>

          {day.note && <span className="mt-1 line-clamp-1 block text-[13px] font-medium text-soft">{day.note}</span>}

          {day.preview.length > 0 ? (
            <span className="mt-2.5 flex flex-wrap gap-1.5">
              {day.preview.map((w) => (
                <span key={w._id} className="rounded-full border-2 border-edge px-2.5 py-0.5 text-[13px] font-bold">
                  {w.word}
                </span>
              ))}
              {extra > 0 && <span className="px-1 py-0.5 text-[13px] font-bold text-soft">+{extra}</span>}
            </span>
          ) : (
            <span className="mt-2 block text-[13px] font-medium text-faint">Nothing on this page yet.</span>
          )}
        </span>
      </Link>
    </motion.li>
  );
}

export default function Days() {
  const { setAddDayOpen } = useUI();
  const { data: days = [], isLoading } = useDays();
  const { data: index = [] } = useWordIndex();

  // A day takes the colour of the last word logged on it.
  const hueByDate = useMemo(() => {
    const map = new Map();
    index.forEach((w) => {
      if (w.date && !map.has(w.date)) map.set(w.date, HUES[POS_HUE[w.partOfSpeech] || 'chalk']);
    });
    return map;
  }, [index]);

  const months = useMemo(() => {
    const groups = [];
    days.forEach((d) => {
      const key = d.date.slice(0, 7);
      const last = groups[groups.length - 1];
      if (last?.key === key) last.days.push(d);
      else groups.push({ key, label: formatMonth(d.date), days: [d] });
    });
    return groups;
  }, [days]);

  return (
    <div>
      <PageHeader
        eyebrow="One page a day"
        title="Your days"
        subtitle={
          days.length
            ? `${plural(days.length, 'page')} written so far. Each one holds the words you met that day.`
            : 'Every day you learn something gets a page of its own.'
        }
        actions={
          <button type="button" className="btn-ink" onClick={() => setAddDayOpen(true)}>
            <CalendarPlus className="size-4" /> Open a page
          </button>
        }
      />

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((k) => (
            <Skeleton key={k} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : days.length === 0 ? (
        <EmptyState
          icon={NotebookPen}
          title="No pages yet"
          message="Open today's page and write down the first word you met."
          action={
            <button type="button" className="btn-primary" onClick={() => setAddDayOpen(true)}>
              <CalendarPlus className="size-4" /> Start today
            </button>
          }
        />
      ) : (
        <div className="space-y-10">
          {months.map((m) => (
            <section key={m.key}>
              <h2 className="stamp mb-4 border-b-2 border-edge pb-2.5 text-soft">
                {m.label} · {plural(m.days.length, 'page')}
              </h2>
              <ol className="grid gap-3 lg:grid-cols-2">
                {m.days.map((d, i) => (
                  <DayRow key={d._id} day={d} hue={hueByDate.get(d.date)} index={i} />
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
