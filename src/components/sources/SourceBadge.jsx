import { SOURCE_TYPES, sourceHue } from '../../lib/constants';
import { cn } from '../../lib/utils';

export function SourceIcon({ type, className }) {
  const meta = SOURCE_TYPES[type] || SOURCE_TYPES.other;
  const Icon = meta.icon;
  return (
    <span
      className={cn(
        'inline-flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-edge',
        sourceHue(type).fill,
        className
      )}
    >
      <Icon className="size-[18px]" />
    </span>
  );
}

/** Where a word came from, as a bordered pill. Never filled with colour — on a
 *  word card that space belongs to the part of speech. */
export default function SourceBadge({ source, detail, className, tone = 'default' }) {
  if (!source) return null;
  const meta = SOURCE_TYPES[source.type] || SOURCE_TYPES.other;
  const Icon = meta.icon;

  return (
    <span className={cn('inline-flex min-w-0 flex-wrap items-center gap-2 text-[13px]', className)}>
      <span
        className={cn(
          'inline-flex min-w-0 max-w-[16rem] items-center gap-1.5 rounded-full border-2 px-2.5 py-1 font-bold',
          tone === 'onColor' ? 'border-current/35' : 'border-edge bg-sheet text-ink'
        )}
        title={`${meta.label}: ${source.title}`}
      >
        <Icon className="size-3.5 shrink-0" />
        <span className="truncate">{source.title}</span>
      </span>
      {detail && <span className="truncate font-medium text-soft">{detail}</span>}
    </span>
  );
}
