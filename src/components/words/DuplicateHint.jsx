import { AnimatePresence, motion } from 'motion/react';
import { Link } from 'react-router';
import { History } from 'lucide-react';
import { useWordCheck } from '../../hooks/queries';
import useDebounce from '../../hooks/useDebounce';
import { formatShort } from '../../lib/dates';

// "You already met this word" — shown while typing a word.
export default function DuplicateHint({ word, excludeId, onNavigate }) {
  const debounced = useDebounce(word.trim(), 400);
  const { data: matches = [] } = useWordCheck(debounced, excludeId);
  const show = debounced && matches.length > 0 && debounced.toLowerCase() === word.trim().toLowerCase();

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden"
        >
          <div className="hard-sm mt-3 rounded-2xl bg-pop-yellow p-3.5 text-[#17171b]">
            <p className="flex items-center gap-1.5 text-[13px] font-extrabold">
              <History className="size-4" />
              You&apos;ve met “{matches[0].word}” before
            </p>
            <ul className="mt-2 space-y-1.5">
              {matches.map((m) => (
                <li key={m._id} className="text-[13px] leading-snug">
                  <Link to={`/words/${m._id}`} onClick={onNavigate} className="font-bold underline underline-offset-2">
                    {m.meaning}
                  </Link>
                  <span className="opacity-65">
                    {' '}· {m.day?.date ? formatShort(m.day.date) : ''}
                    {m.source ? ` · ${m.source.title}` : ''}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2.5 text-[12px] font-medium opacity-75">
              Logging it again is right if this is a new sense, or a new place you met it.
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
