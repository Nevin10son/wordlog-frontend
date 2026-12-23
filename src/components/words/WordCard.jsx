import { motion } from 'motion/react';
import { Link } from 'react-router';
import { Pencil, Trash2 } from 'lucide-react';
import { SOURCE_TYPES, hueOf } from '../../lib/constants';
import { stampDate } from '../../lib/dates';
import { cn } from '../../lib/utils';

/**
 * A word as a filed card: one flat colour decided by its part of speech, a
 * date stamp in one corner and the part of speech in the other. Everything
 * else — synonyms, sentences, the exact spot you met it — is one click away,
 * so a page of these stays readable at fifty cards.
 */
export default function WordCard({ word, onEdit, onDelete, showDate = true, index = 0, className }) {
  const hue = hueOf(word.partOfSpeech);
  const source = word.source;
  const sourceLabel = SOURCE_TYPES[source?.type]?.label;

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.22, delay: Math.min(index, 9) * 0.03 }}
      className={cn('group relative', className)}
    >
      <Link
        to={`/words/${word._id}`}
        className={cn('hard lift block h-full rounded-2xl p-4 sm:p-5', hue.fill)}
      >
        <div className="stamp flex items-start justify-between gap-3 opacity-75">
          <span>{showDate && word.day?.date ? stampDate(word.day.date) : ' '}</span>
          <span className="truncate text-right">{word.partOfSpeech}</span>
        </div>

        <h3 className="display mt-2.5 text-[26px] break-words sm:text-[30px]">{word.word}</h3>

        {word.pronunciation && (
          <p className="mt-1 font-mono text-[12px] opacity-65">{word.pronunciation}</p>
        )}

        {word.meaning && (
          <p className="mt-3 line-clamp-4 text-[15px] leading-snug font-medium opacity-90">{word.meaning}</p>
        )}

        {source && (
          <p className="stamp mt-4 truncate border-t-2 border-current/15 pt-3 text-[10px] opacity-60">
            {sourceLabel} — {source.title}
          </p>
        )}
      </Link>

      {(onEdit || onDelete) && (
        <div className="absolute top-2.5 right-2.5 flex gap-1 opacity-0 transition group-focus-within:opacity-100 group-hover:opacity-100">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(word)}
              className="flex size-7 items-center justify-center rounded-lg border-2 border-edge bg-sheet text-ink transition hover:bg-pop-yellow"
              aria-label={`Edit ${word.word}`}
            >
              <Pencil className="size-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(word)}
              className="flex size-7 items-center justify-center rounded-lg border-2 border-edge bg-sheet text-ink transition hover:bg-pop-red"
              aria-label={`Delete ${word.word}`}
            >
              <Trash2 className="size-3.5" />
            </button>
          )}
        </div>
      )}
    </motion.article>
  );
}

/** The same card, shrunk to a tile for the seven-day strip and "nearby" rows. */
export function WordTile({ word, label, className }) {
  const hue = hueOf(word.partOfSpeech);
  return (
    <Link
      to={`/words/${word._id}`}
      className={cn('hard-sm lift flex h-full flex-col justify-between rounded-2xl p-3.5', hue.fill, className)}
    >
      <span className="stamp text-[10px] opacity-70">{label}</span>
      <span className="mt-6 block">
        <span className="display block text-[19px] break-words">{word.word}</span>
        <span className="mt-0.5 block text-[12px] font-semibold opacity-70">{word.partOfSpeech}</span>
      </span>
    </Link>
  );
}

/** A dashed placeholder in the strip for a day with nothing logged. */
export function EmptyTile({ label, children, onClick, className }) {
  const Root = onClick ? 'button' : 'div';
  return (
    <Root
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'flex h-full flex-col justify-between rounded-2xl border-2 border-dashed border-edge/45 p-3.5 text-left transition',
        onClick && 'hover:border-edge hover:bg-ink/5',
        className
      )}
    >
      <span className="stamp text-[10px] text-soft">{label}</span>
      <span className="mt-6 block text-[13px] font-bold text-faint">{children}</span>
    </Root>
  );
}
