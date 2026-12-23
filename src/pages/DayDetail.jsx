import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight, Plus, Trash2, X } from 'lucide-react';
import { useDay, useDeleteDay, useDeleteWord, useUpdateDay } from '../hooks/queries';
import { formatLong, relativeLabel, stampLong, todayISO } from '../lib/dates';
import { plural } from '../lib/utils';
import WordCard from '../components/words/WordCard';
import WordForm from '../components/words/WordForm';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import { Skeleton, WordCardSkeleton } from '../components/ui/Skeleton';
import NotFound from './NotFound';

function NoteEditor({ day }) {
  const updateDay = useUpdateDay();
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(day.note);

  useEffect(() => setNote(day.note), [day.note]);

  const save = async () => {
    setEditing(false);
    if (note.trim() === day.note) return;
    try {
      await updateDay.mutateAsync({ id: day._id, note: note.trim() });
      toast.success('Note saved');
    } catch (err) {
      toast.error(err.message);
      setNote(day.note);
    }
  };

  if (editing) {
    return (
      <textarea
        autoFocus
        value={note}
        onChange={(e) => setNote(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            save();
          } else if (e.key === 'Escape') {
            setNote(day.note);
            setEditing(false);
          }
        }}
        rows={2}
        maxLength={1000}
        placeholder="What were you reading, watching or doing?"
        className="field mt-4 max-w-2xl resize-none"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      className="mt-4 max-w-2xl rounded-lg text-left text-[17px] font-medium text-soft transition hover:text-ink"
      title="Click to edit"
    >
      {day.note || <span className="text-faint">+ a note about this day</span>}
    </button>
  );
}

export default function DayDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, error } = useDay(id);
  const deleteDay = useDeleteDay();
  const deleteWord = useDeleteWord();

  const [formOpen, setFormOpen] = useState(null); // null = decide from the data
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [removingDay, setRemovingDay] = useState(false);

  // Moving to the previous/next day re-decides whether the add form starts open.
  useEffect(() => setFormOpen(null), [id]);

  if (error?.status === 404 || error?.status === 400) return <NotFound what="day" />;

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-14 w-80" />
        <Skeleton className="h-5 w-96" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((k) => (
            <WordCardSkeleton key={k} />
          ))}
        </div>
      </div>
    );
  }

  const { day, words, prev, next } = data;
  const isToday = day.date === todayISO();
  // The form starts open on today's page and on an empty one.
  const showForm = formOpen ?? (isToday || words.length === 0);

  const confirmDeleteWord = async () => {
    try {
      await deleteWord.mutateAsync(removing._id);
      toast.success(`“${removing.word}” is out of the log`);
      setRemoving(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const confirmDeleteDay = async () => {
    try {
      await deleteDay.mutateAsync(day._id);
      toast.success('Page removed');
      navigate('/days', { replace: true });
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="mb-7 flex items-center justify-between gap-3">
        <Link to="/days" className="btn-quiet -ml-2">
          <ChevronLeft className="size-4" /> All days
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="icon-btn-hard"
            disabled={!prev}
            onClick={() => prev && navigate(`/days/${prev._id}`)}
            title={prev ? `Earlier: ${formatLong(prev.date)}` : 'Nothing earlier'}
            aria-label="The day before"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            className="icon-btn-hard"
            disabled={!next}
            onClick={() => next && navigate(`/days/${next._id}`)}
            title={next ? `Later: ${formatLong(next.date)}` : 'Nothing later'}
            aria-label="The day after"
          >
            <ChevronRight className="size-4" />
          </button>
          <button
            type="button"
            className="icon-btn-hard hover:bg-pop-red"
            onClick={() => setRemovingDay(true)}
            title="Remove this page"
            aria-label="Remove this page"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>

      <header className="mb-8 border-b-2 border-edge pb-7">
        <p className="stamp mb-3 text-soft">
          {relativeLabel(day.date)} · {plural(words.length, 'word')}
        </p>
        <h1 className="display text-4xl sm:text-6xl">{formatLong(day.date)}</h1>
        <NoteEditor day={day} />
      </header>

      {words.length === 0 ? (
        !showForm && <EmptyState title="This page is blank" message="Words you add to this day will show up here." />
      ) : (
        <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {words.map((w, i) => (
              <WordCard
                key={w._id}
                word={w}
                index={i}
                showDate={false}
                onEdit={setEditing}
                onDelete={setRemoving}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence mode="wait" initial={false}>
        {showForm ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="hard rounded-3xl bg-sheet p-5 sm:p-7"
          >
            <div className="mb-6 flex items-center justify-between gap-3">
              <h2 className="display text-2xl">Another word for this day</h2>
              <button type="button" className="icon-btn" onClick={() => setFormOpen(false)} aria-label="Hide the form">
                <X className="size-5" />
              </button>
            </div>
            <WordForm key={day._id} dayId={day._id} compact submitLabel="Add to this page" />
          </motion.div>
        ) : (
          <motion.button
            key="button"
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFormOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-edge/45 py-6 text-[15px] font-extrabold text-soft transition hover:border-edge hover:bg-ink/5 hover:text-ink"
          >
            <Plus className="size-4" /> Add a word to {stampLong(day.date).split(' ')[0].toLowerCase()}
          </motion.button>
        )}
      </AnimatePresence>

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
        onConfirm={confirmDeleteWord}
        loading={deleteWord.isPending}
        title="Take this word out?"
        message={removing ? `“${removing.word}” will be removed from this page. This can't be undone.` : ''}
      />

      <ConfirmDialog
        open={removingDay}
        onClose={() => setRemovingDay(false)}
        onConfirm={confirmDeleteDay}
        loading={deleteDay.isPending}
        title="Remove the whole page?"
        message={`${formatLong(day.date)}${words.length ? ` and its ${plural(words.length, 'word')}` : ''} will go. This can't be undone.`}
        confirmLabel="Remove the page"
      />
    </div>
  );
}
