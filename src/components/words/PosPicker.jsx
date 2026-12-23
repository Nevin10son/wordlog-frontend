import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { HUES, PARTS_OF_SPEECH, POS_HUE, PRIMARY_POS } from '../../lib/constants';
import { cn } from '../../lib/utils';

// A row of pills, each carrying its own colour as a dot. Picking one fills the
// pill with that colour — the same colour the saved card will be, so the choice
// is visible before you commit to it.
export default function PosPicker({ value, onChange, invalid, id }) {
  const [showAll, setShowAll] = useState(() => !!value && !PRIMARY_POS.includes(value));
  const visible = showAll ? PARTS_OF_SPEECH : PRIMARY_POS;

  return (
    <div id={id}>
      <div className="flex flex-wrap gap-2">
        {visible.map((pos) => {
          const hue = HUES[POS_HUE[pos] || 'chalk'];
          const active = value === pos;
          return (
            <button
              key={pos}
              type="button"
              onClick={() => onChange(pos)}
              aria-pressed={active}
              className={cn(
                'chip',
                active ? cn(hue.fill, 'raised') : 'hover:bg-ink/5',
                invalid && !value && 'border-pop-red'
              )}
            >
              {!active && <span className={cn('size-3 rounded-full border-2 border-edge', hue.dot)} aria-hidden="true" />}
              {pos}
            </button>
          );
        })}

        {!showAll && (
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="chip border-dashed text-soft hover:bg-ink/5"
          >
            more <ChevronDown className="size-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
