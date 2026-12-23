import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSources, useWordIndex } from '../hooks/queries';
import { PRIMARY_POS, POS_HUE } from '../lib/constants';
import { lastSevenDays, relativeLabel, stampDate, stampLong, todayISO, weekdayShort } from '../lib/dates';
import WordForm from '../components/words/WordForm';
import PreviewCard from '../components/words/PreviewCard';
import { WordTile, EmptyTile } from '../components/words/WordCard';
import { PosLegend } from '../components/ui/MiniCalendar';

const EMPTY_DRAFT = {
  word: '', pronunciation: '', partOfSpeech: '', meaning: '', synonyms: [], sentences: [], sourceDetail: '', sourceId: '',
};

/** The seven days ending today, as a row of cards — a week of vocabulary at a glance. */
function WeekStrip({ byDate, today }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
      {lastSevenDays(today).map((iso) => {
        const entry = byDate.get(iso);
        const isToday = iso === today;
        const label = isToday ? `Today · ${weekdayShort(iso)}` : `${weekdayShort(iso)} ${Number(iso.slice(8))}`;

        if (entry) return <WordTile key={iso} word={entry} label={label} className="min-h-[108px]" />;
        return (
          <EmptyTile key={iso} label={isToday ? 'Today' : label} className="min-h-[108px]">
            {isToday ? 'nothing yet' : '—'}
          </EmptyTile>
        );
      })}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const today = todayISO();
  const { data: index = [] } = useWordIndex();
  const { data: sources = [] } = useSources();
  const [draft, setDraft] = useState(EMPTY_DRAFT);

  // The index is newest first, so the first entry on a date is that day's latest word.
  const byDate = useMemo(() => {
    const map = new Map();
    index.forEach((w) => {
      if (w.date && !map.has(w.date)) map.set(w.date, w);
    });
    return map;
  }, [index]);

  const counts = useMemo(() => {
    const tally = {};
    index.forEach((w) => {
      tally[w.partOfSpeech] = (tally[w.partOfSpeech] || 0) + 1;
    });
    return tally;
  }, [index]);

  const source = sources.find((s) => s._id === draft.sourceId);
  const loggedToday = byDate.has(today);

  return (
    <div>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:gap-12">
        {/* ---- the form ---- */}
        <div>
          <p className="stamp mb-6 text-soft">
            Entry No. {String(index.length + 1).padStart(2, '0')} · {stampLong(today)}
          </p>
          <WordForm date={today} onDraftChange={setDraft} />
        </div>

        {/* ---- the live card ---- */}
        <aside className="lg:sticky lg:top-6">
          <p className="stamp mb-6 text-soft">Preview · how it lands in your archive</p>
          <PreviewCard draft={draft} number={index.length + 1} date={today} source={source} />

          <PosLegend
            className="mt-6"
            items={PRIMARY_POS.map((p) => ({ label: p, hue: POS_HUE[p], count: counts[p] || 0 }))}
          />

          {!loggedToday && index.length > 0 && (
            <p className="mt-6 text-[15px] leading-snug font-medium text-soft">
              {relativeLabel(today)} is still blank. You last logged a word on{' '}
              <span className="font-mono text-[13px] font-bold text-ink">{stampDate(index[0].date)}</span>.
            </p>
          )}
        </aside>
      </div>

      {/* ---- the week ---- */}
      <section className="mt-14 border-t-2 border-edge pt-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <h2 className="display text-3xl sm:text-4xl">
            {user?.name ? `${user.name.split(' ')[0]}'s last seven days` : 'The last seven days'}
          </h2>
          <Link
            to="/words"
            className="inline-flex items-center gap-1.5 text-[15px] font-extrabold underline decoration-2 underline-offset-4 hover:text-pop-red"
          >
            Open the archive <ArrowRight className="size-4" />
          </Link>
        </div>
        <WeekStrip byDate={byDate} today={today} />
      </section>
    </div>
  );
}
