import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { ChevronLeft, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { useDeleteWord, useWord, useWordIndex, useWordLinkMap } from '../hooks/queries';
import { SOURCE_TYPES, hueOf } from '../lib/constants';
import { formatLong, formatTime, stampDate, stampLong } from '../lib/dates';
import { cn } from '../lib/utils';
import HighlightedText from '../components/words/HighlightedText';
import SpeakButton from '../components/words/SpeakButton';
import WordForm from '../components/words/WordForm';
import { WordTile } from '../components/words/WordCard';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { Skeleton } from '../components/ui/Skeleton';
import NotFound from './NotFound';

/** A bordered panel with a mono caption, used for everything beside the hero card. */
function Panel({ caption, children, className }) {
  return (
    <div className={cn('hard rounded-2xl p-5', className)}>
      {caption && <p className="stamp mb-2.5 opacity-70">{caption}</p>}
      {children}
    </div>
  );
}

export default function WordDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, error } = useWord(id);
  const { data: index = [] } = useWordIndex();
  const linkMap = useWordLinkMap();
  const deleteWord = useDeleteWord();
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);

  // The index is in logging order, so a word's neighbours in it are literally
  // the words logged around the same time.
  const { number, nearby } = useMemo(() => {
    const pos = index.findIndex((w) => w._id === id);
    if (pos === -1) return { number: null, nearby: [] };
    return {
      number: index.length - pos,
      nearby: [index[pos + 2], index[pos + 1], index[pos - 1], index[pos - 2]].filter(Boolean),
    };
  }, [index, id]);

  if (error?.status === 404 || error?.status === 400) return <NotFound what="word" />;

  if (isLoading || !data) {
    return (
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <Skeleton className="h-80 rounded-3xl" />
        <div className="space-y-4">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      </div>
    );
  }

  const { word: w, related } = data;
  const hue = hueOf(w.partOfSpeech);
  const context = w.sentences.filter((s) => s.kind === 'context');
  const own = w.sentences.filter((s) => s.kind === 'own');
  const sourceMeta = SOURCE_TYPES[w.source?.type] || SOURCE_TYPES.other;

  const confirmDelete = async () => {
    try {
      await deleteWord.mutateAsync(w._id);
      toast.success(`“${w.word}” is out of the log`);
      navigate(w.day ? `/days/${w.day._id}` : '/words', { replace: true });
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="mb-7 flex justify-end">
        <Link to="/words" className="btn-plain">
          <ChevronLeft className="size-4" /> Back to the archive
        </Link>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-8">
        {/* ---- the entry itself ---- */}
        <motion.article
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn('hard-xl rounded-[26px] p-6 sm:p-8', hue.fill)}
        >
          <div className="stamp flex items-start justify-between gap-3 opacity-70">
            <span>{number ? `No. ${String(number).padStart(2, '0')}` : 'Entry'}</span>
            <span>{w.day?.date ? stampLong(w.day.date) : ''}</span>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <h1 className="display text-6xl break-words sm:text-7xl">{w.word}</h1>
            <SpeakButton text={w.word} bare className="mt-3 size-10" />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {w.pronunciation && <span className="font-mono text-lg opacity-75">{w.pronunciation}</span>}
            <span className="rounded-full border-2 border-current/40 px-3 py-0.5 text-sm font-bold">
              {w.partOfSpeech}
            </span>
          </div>

          <hr className="my-6 border-0 border-t-2 border-current/20" />

          <p className="text-2xl leading-tight font-extrabold sm:text-[32px]">{w.meaning}</p>

          {w.synonyms.length > 0 && (
            <div className="mt-7 flex flex-wrap items-center gap-2">
              <span className="stamp mr-1 opacity-60">Also</span>
              {w.synonyms.map((syn) => {
                const linkId = linkMap.get(syn.toLowerCase());
                return linkId ? (
                  <Link
                    key={syn}
                    to={`/words/${linkId}`}
                    className="rounded-full border-2 border-current/45 px-3 py-1 text-sm font-bold underline decoration-2 underline-offset-2 transition hover:bg-current/15"
                    title="You have this one too"
                  >
                    {syn}
                  </Link>
                ) : (
                  <span key={syn} className="rounded-full border-2 border-current/25 px-3 py-1 text-sm font-bold opacity-80">
                    {syn}
                  </span>
                );
              })}
            </div>
          )}
        </motion.article>

        {/* ---- everything around it ---- */}
        <div className="space-y-4">
          {context.map((s, i) => (
            <Panel key={`c${i}`} caption="Where I found it" className="bg-pop-yellow text-[#17171b]">
              <p className="text-xl leading-tight font-extrabold">
                “<HighlightedText text={s.text} word={w.word} markClass="bg-black/15 text-current" />”
              </p>
            </Panel>
          ))}

          {own.map((s, i) => (
            <Panel key={`o${i}`} caption="In my own sentence" className="bg-pop-mint text-[#17171b]">
              <p className="text-xl leading-tight font-extrabold">
                “<HighlightedText text={s.text} word={w.word} markClass="bg-black/15 text-current" />”
              </p>
            </Panel>
          ))}

          {!w.sentences.length && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="w-full rounded-2xl border-2 border-dashed border-edge/45 p-5 text-left text-[15px] font-medium text-soft transition hover:border-edge hover:bg-ink/5"
            >
              No sentence yet. Writing one of your own is the surest way to keep a word — add one?
            </button>
          )}

          <Panel className="bg-sheet">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="min-w-0">
                <p className="stamp mb-2 text-soft">Where I met it</p>
                <p className="leading-snug font-bold">{w.source?.title}</p>
                <p className="text-[13px] font-medium text-soft">
                  {sourceMeta.label}
                  {w.sourceDetail ? ` · ${w.sourceDetail}` : ''}
                </p>
                {w.source?.link && (
                  <a
                    href={w.source.link}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-[13px] font-bold underline decoration-2 underline-offset-2"
                  >
                    Open it <ExternalLink className="size-3.5" />
                  </a>
                )}
              </div>
              <div className="min-w-0">
                <p className="stamp mb-2 text-soft">Logged</p>
                {w.day?.date ? (
                  <Link to={`/days/${w.day._id}`} className="leading-snug font-bold underline decoration-2 underline-offset-2">
                    {formatLong(w.day.date)}
                  </Link>
                ) : (
                  <p className="font-bold">—</p>
                )}
                <p className="text-[13px] font-medium text-soft">{formatTime(w.createdAt)}</p>
              </div>
            </div>
            <Link
              to={`/words?source=${w.source?._id}`}
              className="mt-5 inline-block text-[13px] font-extrabold underline decoration-2 underline-offset-4 hover:text-pop-red"
            >
              Everything else from this source →
            </Link>
          </Panel>

          <div className="flex flex-wrap gap-2.5">
            <button type="button" className="btn-ink" onClick={() => setEditing(true)}>
              <Pencil className="size-4" /> Edit entry
            </button>
            <button type="button" className="btn-plain" onClick={() => setRemoving(true)}>
              <Trash2 className="size-4" /> Delete
            </button>
          </div>

          {related.length > 0 && (
            <Panel caption={`Other times you met “${w.word}”`} className="bg-panel">
              <ul className="space-y-3">
                {related.map((r) => (
                  <li key={r._id}>
                    <Link to={`/words/${r._id}`} className="group block">
                      <p className="leading-snug font-bold group-hover:underline">{r.meaning}</p>
                      <p className="stamp mt-1 text-[10px] text-soft">
                        {r.day?.date ? stampDate(r.day.date) : ''} · {r.source?.title}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>

      {nearby.length > 0 && (
        <section className="mt-14 border-t-2 border-edge pt-8">
          <h2 className="display mb-5 text-3xl">Logged around the same time</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {nearby.map((n) => (
              <WordTile key={n._id} word={n} label={n.date ? stampDate(n.date) : ''} className="min-h-[104px]" />
            ))}
          </div>
        </section>
      )}

      <Modal open={editing} onClose={() => setEditing(false)} title="Edit this entry" size="lg">
        {editing && (
          <WordForm
            mode="edit"
            compact
            initial={w}
            onDone={() => setEditing(false)}
            onCancel={() => setEditing(false)}
            onNavigate={() => setEditing(false)}
          />
        )}
      </Modal>
      <ConfirmDialog
        open={removing}
        onClose={() => setRemoving(false)}
        onConfirm={confirmDelete}
        loading={deleteWord.isPending}
        title="Take this word out?"
        message={`“${w.word}” and everything you wrote about it will go. This can't be undone.`}
      />
    </div>
  );
}
