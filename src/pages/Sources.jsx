import { useState } from 'react';
import { Link } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';
import { ExternalLink, Library, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCreateSource, useDeleteSource, useSources, useUpdateSource } from '../hooks/queries';
import { SOURCE_TYPES, SOURCE_TYPE_KEYS } from '../lib/constants';
import { cn, plural } from '../lib/utils';
import PageHeader from '../components/ui/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { Skeleton } from '../components/ui/Skeleton';
import SourceForm from '../components/sources/SourceForm';
import { SourceIcon } from '../components/sources/SourceBadge';

export default function Sources() {
  const { data: sources = [], isLoading } = useSources();
  const createSource = useCreateSource();
  const updateSource = useUpdateSource();
  const deleteSource = useDeleteSource();
  const [type, setType] = useState('');
  const [formFor, setFormFor] = useState(null); // 'new' | a source
  const [removing, setRemoving] = useState(null);

  const counts = sources.reduce((acc, s) => ({ ...acc, [s.type]: (acc[s.type] || 0) + 1 }), {});
  const visible = type ? sources.filter((s) => s.type === type) : sources;
  const totalWords = sources.reduce((n, s) => n + s.wordCount, 0);

  const save = async (body) => {
    try {
      if (formFor === 'new') {
        await createSource.mutateAsync(body);
        toast.success(`“${body.title}” is on the shelf`);
      } else {
        await updateSource.mutateAsync({ id: formFor._id, ...body });
        toast.success('Source updated');
      }
      setFormFor(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const confirmDelete = async () => {
    try {
      await deleteSource.mutateAsync(removing._id);
      toast.success(`“${removing.title}” removed`);
      setRemoving(null);
    } catch (err) {
      toast.error(err.message);
      setRemoving(null);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow={sources.length ? `${plural(sources.length, 'source')} · ${plural(totalWords, 'word')}` : 'The shelf'}
        title="Where words come from"
        subtitle="The books, shows, people and places behind every word in your log."
        actions={
          <button type="button" className="btn-ink" onClick={() => setFormFor('new')}>
            <Plus className="size-4" /> Add a source
          </button>
        }
      />

      {sources.length > 0 && (
        <div className="mb-7 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setType('')}
            className={cn('chip', !type ? 'bg-[#17171b] text-[#fbf9f3] raised' : 'hover:bg-ink/5')}
          >
            all <span className="num font-mono text-[12px] opacity-70">{sources.length}</span>
          </button>
          {SOURCE_TYPE_KEYS.filter((k) => counts[k]).map((k) => {
            const meta = SOURCE_TYPES[k];
            const active = type === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setType(active ? '' : k)}
                className={cn('chip', active ? 'bg-[#17171b] text-[#fbf9f3] raised' : 'hover:bg-ink/5')}
              >
                <meta.icon className="size-3.5" /> {meta.label}
                <span className="num font-mono text-[12px] opacity-70">{counts[k]}</span>
              </button>
            );
          })}
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((k) => (
            <Skeleton key={k} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : sources.length === 0 ? (
        <EmptyState
          icon={Library}
          title="Nothing on the shelf"
          message="Add the book you're reading or the show you're watching. You can also make one while logging a word."
          action={
            <button type="button" className="btn-primary" onClick={() => setFormFor('new')}>
              <Plus className="size-4" /> Add a source
            </button>
          }
        />
      ) : (
        <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((s, i) => (
              <motion.div
                key={s._id}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ delay: Math.min(i, 9) * 0.03 }}
                className="hard group flex flex-col rounded-2xl bg-sheet p-5"
              >
                <div className="flex items-start gap-3">
                  <SourceIcon type={s.type} className="size-11" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[17px] leading-tight font-extrabold" title={s.title}>
                      {s.title}
                    </p>
                    <p className="stamp mt-1 text-[10px] text-soft">{SOURCE_TYPES[s.type]?.label}</p>
                  </div>
                  <div className="flex gap-1 opacity-100 transition sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                    <button
                      type="button"
                      className="flex size-7 items-center justify-center rounded-lg border-2 border-edge transition hover:bg-pop-yellow"
                      onClick={() => setFormFor(s)}
                      aria-label={`Edit ${s.title}`}
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      className="flex size-7 items-center justify-center rounded-lg border-2 border-edge transition hover:bg-pop-red"
                      onClick={() => setRemoving(s)}
                      aria-label={`Delete ${s.title}`}
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                  {s.wordCount > 0 ? (
                    <Link
                      to={`/words?source=${s._id}`}
                      className="text-[13px] font-extrabold underline decoration-2 underline-offset-4 hover:text-pop-red"
                    >
                      {plural(s.wordCount, 'word')} →
                    </Link>
                  ) : (
                    <span className="text-[13px] font-bold text-faint">No words yet</span>
                  )}
                  {s.link && (
                    <a
                      href={s.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[13px] font-bold text-soft hover:text-ink"
                    >
                      Link <ExternalLink className="size-3.5" />
                    </a>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <Modal
        open={!!formFor}
        onClose={() => setFormFor(null)}
        title={formFor === 'new' ? 'A new source' : 'Edit this source'}
      >
        {formFor && (
          <SourceForm
            key={formFor === 'new' ? 'new' : formFor._id}
            initial={formFor === 'new' ? undefined : formFor}
            onSubmit={save}
            onCancel={() => setFormFor(null)}
            submitting={createSource.isPending || updateSource.isPending}
            submitLabel={formFor === 'new' ? 'Add it' : 'Save changes'}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={!!removing}
        onClose={() => setRemoving(null)}
        onConfirm={removing?.wordCount ? () => setRemoving(null) : confirmDelete}
        confirmLabel={removing?.wordCount ? 'Got it' : 'Delete'}
        loading={deleteSource.isPending}
        title={removing?.wordCount ? 'This one is still in use' : 'Delete this source?'}
        message={
          removing?.wordCount
            ? `“${removing.title}” is behind ${plural(removing.wordCount, 'word')}. Move those words to another source first.`
            : `“${removing?.title}” will be removed from the shelf.`
        }
      />
    </div>
  );
}
