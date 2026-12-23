import { AnimatePresence, motion } from 'motion/react';
import { PenLine, Plus, Quote, TriangleAlert, X } from 'lucide-react';
import HighlightedText from './HighlightedText';
import { cn, containsWord } from '../../lib/utils';

let keySeed = 0;
// Stable keys so add/remove animations target the right row (stripped before saving).
export const withKey = (s) => ({ ...s, _key: s._key ?? `s${(keySeed += 1)}` });

const KINDS = [
  { value: 'context', label: 'Where I found it', icon: Quote },
  { value: 'own', label: 'My own sentence', icon: PenLine },
];

export default function SentenceEditor({ value, onChange, word, max = 10 }) {
  const update = (i, patch) => onChange(value.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  const remove = (i) => onChange(value.filter((_, idx) => idx !== i));
  const add = (kind) => value.length < max && onChange([...value, withKey({ text: '', kind })]);

  return (
    <div className="space-y-3">
      <AnimatePresence initial={false}>
        {value.map((s, i) => {
          const hasText = s.text.trim().length > 0;
          const uses = hasText && word.trim() && containsWord(s.text, word);
          return (
            <motion.div
              key={s._key ?? i}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="flat rounded-2xl bg-panel p-3">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <div className="flex gap-1.5" role="radiogroup" aria-label="Sentence type">
                    {KINDS.map((k) => (
                      <button
                        key={k.value}
                        type="button"
                        role="radio"
                        aria-checked={s.kind === k.value}
                        onClick={() => update(i, { kind: k.value })}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full border-2 border-edge px-2.5 py-1 text-[11px] font-bold transition',
                          s.kind === k.value ? 'bg-pop-blue text-[#fbf9f3]' : 'bg-sheet text-soft hover:text-ink'
                        )}
                      >
                        <k.icon className="size-3" />
                        {k.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="icon-btn size-7"
                    onClick={() => remove(i)}
                    aria-label="Remove this sentence"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>

                <textarea
                  value={s.text}
                  onChange={(e) => update(i, { text: e.target.value })}
                  rows={2}
                  maxLength={500}
                  placeholder={
                    s.kind === 'context'
                      ? 'Paste the line where you met the word…'
                      : 'Write your own sentence using the word…'
                  }
                  className="field resize-y"
                />

                {hasText && word.trim() && (
                  <p className={cn('mt-2.5 flex items-start gap-1.5 text-[13px] font-medium', uses ? 'text-soft' : 'text-pop-red')}>
                    {uses ? (
                      <HighlightedText text={s.text} word={word} className="leading-snug" />
                    ) : (
                      <>
                        <TriangleAlert className="mt-px size-3.5 shrink-0" />
                        <span className="font-bold">This sentence doesn&apos;t use “{word.trim()}” yet.</span>
                      </>
                    )}
                  </p>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {value.length < max && (
        <div className="flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <button
              key={k.value}
              type="button"
              className="chip border-dashed text-soft hover:bg-ink/5 hover:text-ink"
              onClick={() => add(k.value)}
            >
              <Plus className="size-3.5" />
              {k.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
