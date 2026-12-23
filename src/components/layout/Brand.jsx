import { Link } from 'react-router';
import { cn } from '../../lib/utils';

// The wordmark: a black tile with a yellow "w/" in it, then the name.
// The slash is the point — a word, then the line you file it on.
export default function Brand({ to = '/', className, size = 'md', showName = true }) {
  const tile = size === 'sm' ? 'size-8 text-base' : 'size-11 text-xl';
  const name = size === 'sm' ? 'text-xl' : 'text-[26px]';
  const Root = to ? Link : 'div';
  const linkProps = to ? { to } : {};

  return (
    <Root {...linkProps} className={cn('inline-flex items-center gap-3', className)} aria-label="Wordlog">
      <span className={cn('logo-mark', tile)} aria-hidden="true">
        w/
      </span>
      {showName && <span className={cn('display font-extrabold', name)}>wordlog</span>}
    </Root>
  );
}
