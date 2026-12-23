import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { BookMarked, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { useUI } from '../context/UIContext';
import { useDeleteWord, useSources, useWordIndex, useWordList } from '../hooks/queries';
import useDebounce from '../hooks/useDebounce';
import { HUES, PARTS_OF_SPEECH, POS_HUE, SOURCE_TYPES, SOURCE_TYPE_KEYS } from '../lib/constants';
import { formatLong, stampDate, todayISO } from '../lib/dates';
import { cn, plural } from '../lib/utils';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Spinner from '../components/ui/Spinner';
import { WordCardSkeleton } from '../components/ui/Skeleton';
import MiniCalendar from '../components/ui/MiniCalendar';
import WordCard from '../components/words/WordCard';
import WordForm from '../components/words/WordForm';

const FILTER_KEYS = ['q', 'partOfSpeech', 'sourceType', 'source', 'from', 'to'];

export default function Words() {
  const { setQuickAddOpen } = useUI();
  const [params, setParams] = useSearchParams();
  const { data: sources = [] } = useSources();
  const { data: index = [] } = useWordIndex();
  const deleteWord = useDeleteWord();
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [showMore, setShowMore] = useState(false);

  // Filters live in the URL, so a filtered view can be bookmarked or linked to.
  const get = (k) => params.get(k) || '';
  const setParam = (k, v) =>
    setParams(
      (p) => {
        const next = new URLSearchParams(p);
        if (v) next.set(k, v);
        else next.delete(k);
        if (k === 'sourceType') next.delete('source');
        return next;
      },
      { replace: true }
    );

  const [search, setSearch] = useState(get('q'));
  const debounced = useDebounce(search, 300);
  useEffect(() => {
    if (debounced !== get('q')) setParam('q', debounced.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const filters = Object.fromEntries(FILTER_KEYS.map((k) => [k, get(k)]).filter(([, v]) => v));
  const hasFilters = Object.keys(filters).length > 0;
  const list = useWordList({ ...filters, limit: 24 });
  const items = list.data?.pages.flatMap((p) => p.items) || [];
  const total = list.data?.pages[0]?.total ?? 0;

  // Counts for the filter chips come from the index — the whole log, not the page.
  const counts = useMemo(() => {
    const tally = {};
    index.forEach((w) => {
      tally[w.partOfSpeech] = (tally[w.partOfSpeech] || 0) + 1;
    });
    return tally;
  }, [index]);

  const usedPos = PARTS_OF_SPEECH.filter((p) => counts[p]);
  const since = index.length ? index[index.length - 1].date : null;
  const sourceOptions = get('sourceType') ? sources.filter((s) => s.type === get('sourceType')) : sources;

  // One date selected in the calendar = from and to pinned to that day.
  const pinnedDate = get('from') && get('from') === get('to') ? get('from') : '';
  const pickDate = (iso) =>
    setParams(
      (p) => {
        const next = new URLSearchParams(p);
        if (iso) {
          next.set('from', iso);
          next.set('to', iso);
        } else {
          next.delete('from');
          next.delete('to');
        }
        return next;
      },
      { replace: true }
    );

  const clearAll = () => {
    setSearch('');
    setParams({}, { replace: true });
  };

  const confirmDelete = async () => {
    try {
      await deleteWord.mutateAsync(removing._id);
      toast.success(`“${removing.word}” is out of the log`);
      setRemoving(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-12">
        <div className="min-w-0">
          <h1 className="display text-6xl sm:text-7xl">The archive</h1>
          <p className="mt-5 max-w-md text-[17px] leading-snug font-medium text-soft">
            {index.length ? (
              <>
                {plural(index.length, 'word')}
                {since ? ` since ${formatLong(since)}` : ''}. Search any word, meaning or synonym you wrote.
              </>
            ) : (
              'Every word you log lands here, filed by the day you met it.'
            )}
          </p>

          <div className="mt-8">
            <label className="stamp mb-2.5 block text-soft" htmlFor="archive-search">
              Search the log
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2" />
              <input
                id="archive-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Try “rain”, “quiet”, or a half-remembered word"
                className="field py-4 pl-12 text-[17px]"
              />
              {list.isFetching && !list.isLoading && (
                <Spinner className="absolute top-1/2 right-4 -translate-y-1/2" />
              )}
            </div>
          </div>

          {/* part of speech — the archive's own colour code, used as its filter */}
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setParam('partOfSpeech', '')}
              className={cn('chip', !get('partOfSpeech') ? 'bg-[#17171b] text-[#fbf9f3] raised' : 'hover:bg-ink/5')}
            >
              {!get('partOfSpeech') && <span className="size-3 rounded-full bg-[#fbf9f3]" aria-hidden="true" />}
              all <span className="num font-mono text-[12px] opacity-70">{index.length}</span>
            </button>
            {usedPos.map((pos) => {
              const hue = HUES[POS_HUE[pos] || 'chalk'];
              const active = get('partOfSpeech') === pos;
              return (
                <button
                  key={pos}
                  type="button"
                  onClick={() => setParam('partOfSpeech', active ? '' : pos)}
                  className={cn('chip', active ? cn(hue.fill, 'raised') : 'hover:bg-ink/5')}
                >
                  {!active && <span className={cn('size-3 rounded-full border-2 border-edge', hue.dot)} aria-hidden="true" />}
                  {pos} <span className="num font-mono text-[12px] opacity-70">{counts[pos]}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setShowMore((v) => !v)}
              className={cn('chip border-dashed', showMore ? 'bg-ink/5' : 'text-soft hover:bg-ink/5')}
              aria-expanded={showMore}
            >
              <SlidersHorizontal className="size-3.5" /> source & dates
            </button>
            {hasFilters && (
              <button type="button" onClick={clearAll} className="btn-quiet">
                <X className="size-4" /> Clear
              </button>
            )}
          </div>

          {showMore && (
            <div className="flat mt-4 grid gap-4 rounded-2xl bg-panel p-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <span className="stamp mb-2 block text-soft">Kind of source</span>
                <div className="flex flex-wrap gap-2">
                  {SOURCE_TYPE_KEYS.map((key) => {
                    const meta = SOURCE_TYPES[key];
                    const active = get('sourceType') === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setParam('sourceType', active ? '' : key)}
                        className={cn('chip py-1 text-[13px]', active ? 'bg-[#17171b] text-[#fbf9f3]' : 'hover:bg-ink/5')}
                      >
                        <meta.icon className="size-3.5" /> {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="stamp mb-2 block text-soft" htmlFor="f-source">
                  A particular source
                </label>
                <select
                  id="f-source"
                  className="field"
                  value={get('source')}
                  onChange={(e) => setParam('source', e.target.value)}
                >
                  <option value="">Any source</option>
                  {sourceOptions.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.title} ({s.wordCount})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="stamp mb-2 block text-soft" htmlFor="f-from">
                    From
                  </label>
                  <input
                    id="f-from"
                    type="date"
                    className="field font-mono text-[13px]"
                    value={get('from')}
                    max={get('to') || todayISO()}
                    onChange={(e) => setParam('from', e.target.value)}
                  />
                </div>
                <div>
                  <label className="stamp mb-2 block text-soft" htmlFor="f-to">
                    To
                  </label>
                  <input
                    id="f-to"
                    type="date"
                    className="field font-mono text-[13px]"
                    value={get('to')}
                    min={get('from') || undefined}
                    max={todayISO()}
                    onChange={(e) => setParam('to', e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-6">
          <MiniCalendar entries={index} selected={pinnedDate} onSelect={pickDate} />
        </aside>
      </div>

      {/* ---- the cards ---- */}
      <section className="mt-10">
        <p className="stamp mb-4 text-soft">
          {list.isLoading
            ? 'Fetching…'
            : `${hasFilters ? plural(total, 'match', 'matches') : `All ${plural(total, 'word')}`} · newest first`}
          {pinnedDate && ` · ${stampDate(pinnedDate)}`}
        </p>

        {list.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
              <WordCardSkeleton key={k} />
            ))}
          </div>
        ) : items.length === 0 ? (
          hasFilters ? (
            <EmptyState
              icon={Search}
              title="Nothing matches"
              message="Try another word, or loosen a filter."
              action={
                <button type="button" className="btn-plain" onClick={clearAll}>
                  Clear the filters
                </button>
              }
            />
          ) : (
            <EmptyState
              icon={BookMarked}
              title="The archive is empty"
              message="Log one word today and it will be waiting here tomorrow."
              action={
                <button type="button" className="btn-primary" onClick={() => setQuickAddOpen(true)}>
                  <Plus className="size-4" /> Log your first word
                </button>
              }
            />
          )
        ) : (
          <>
            <div className="masonry columns-1 sm:columns-2 lg:columns-3 xl:columns-4">
              <AnimatePresence>
                {items.map((w, i) => (
                  <WordCard key={w._id} word={w} index={i % 24} onEdit={setEditing} onDelete={setRemoving} />
                ))}
              </AnimatePresence>
            </div>
            {list.hasNextPage && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  className="btn-plain"
                  onClick={() => list.fetchNextPage()}
                  disabled={list.isFetchingNextPage}
                >
                  {list.isFetchingNextPage && <Spinner />}
                  Older words
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit this entry" size="lg">
        {editing && (
          <WordForm
            key={editing._id}
            mode="edit"
            compact
            initial={editing}
            onDone={() => setEditing(null)}
            onCancel={() => setEditing(null)}
            onNavigate={() => setEditing(null)}
          />
        )}
      </Modal>
      <ConfirmDialog
        open={!!removing}
        onClose={() => setRemoving(null)}
        onConfirm={confirmDelete}
        loading={deleteWord.isPending}
        title="Take this word out?"
        message={removing ? `“${removing.word}” and everything you wrote about it will go. This can't be undone.` : ''}
      />
    </div>
  );
}
