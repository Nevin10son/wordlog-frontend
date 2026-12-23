import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';
import { Check, ChevronDown, Plus, Search } from 'lucide-react';
import { useCreateSource, useSources } from '../../hooks/queries';
import { SOURCE_TYPES } from '../../lib/constants';
import { cn } from '../../lib/utils';
import SourceBadge, { SourceIcon } from '../sources/SourceBadge';
import SourceForm from '../sources/SourceForm';

export default function SourcePicker({ value, onChange, invalid }) {
  const { data: sources = [] } = useSources();
  const createSource = useCreateSource();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef(null);

  const selected = sources.find((s) => s._id === value);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? sources.filter((s) => s.title.toLowerCase().includes(q)) : sources;
  }, [sources, query]);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) close();
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  useEffect(() => setActive(0), [query]);

  function close() {
    setOpen(false);
    setCreating(false);
    setQuery('');
  }

  const pick = (id) => {
    onChange(id);
    close();
  };

  const onKeyDown = (e) => {
    const total = filtered.length + 1; // + "create new"
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => (a + 1) % total);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (a - 1 + total) % total);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (active < filtered.length) pick(filtered[active]._id);
      else setCreating(true);
    } else if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    }
  };

  const handleCreate = async (body) => {
    try {
      const { source } = await createSource.mutateAsync(body);
      toast.success(`Added source “${source.title}”`);
      pick(source._id);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn('field flex items-center justify-between gap-2 text-left', invalid && 'border-pop-red')}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {selected ? <SourceBadge source={selected} /> : <span className="font-normal text-faint">Where did you meet it?</span>}
        <ChevronDown className={cn('size-4 shrink-0 transition', open && 'rotate-180')} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.14 }}
            className="hard-lg absolute z-30 mt-2.5 w-full overflow-hidden rounded-2xl bg-sheet"
          >
            {creating ? (
              <div className="p-4">
                <p className="stamp mb-3 text-soft">A new source</p>
                <SourceForm
                  compact
                  initial={{ title: query }}
                  onSubmit={handleCreate}
                  onCancel={() => setCreating(false)}
                  submitting={createSource.isPending}
                  submitLabel="Add & pick"
                />
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2.5 border-b-2 border-edge px-3.5">
                  <Search className="size-4 text-soft" />
                  <input
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={onKeyDown}
                    placeholder="Search your sources…"
                    className="w-full bg-transparent py-3 text-[15px] font-medium outline-none placeholder:font-normal placeholder:text-faint"
                  />
                </div>
                <ul className="max-h-64 overflow-y-auto p-2" role="listbox">
                  {filtered.map((s, i) => (
                    <li key={s._id}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={s._id === value}
                        onMouseEnter={() => setActive(i)}
                        onClick={() => pick(s._id)}
                        className={cn(
                          'flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left',
                          active === i && 'bg-pop-yellow text-[#17171b]'
                        )}
                      >
                        <SourceIcon type={s.type} className="size-9" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-bold">{s.title}</span>
                          <span className="stamp block text-[10px] opacity-65">
                            {SOURCE_TYPES[s.type]?.label} · {s.wordCount} words
                          </span>
                        </span>
                        {s._id === value && <Check className="size-4 shrink-0" />}
                      </button>
                    </li>
                  ))}
                  {!filtered.length && sources.length > 0 && (
                    <li className="px-3 py-2.5 text-sm font-medium text-soft">No source matches “{query}”.</li>
                  )}
                  <li>
                    <button
                      type="button"
                      onMouseEnter={() => setActive(filtered.length)}
                      onClick={() => setCreating(true)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left text-[15px] font-bold',
                        active === filtered.length && 'bg-pop-yellow text-[#17171b]'
                      )}
                    >
                      <span className="flex size-9 items-center justify-center rounded-xl border-2 border-edge bg-pop-red text-[#17171b]">
                        <Plus className="size-4" />
                      </span>
                      {query.trim() ? `Create “${query.trim()}”` : 'Create a new source'}
                    </button>
                  </li>
                </ul>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
