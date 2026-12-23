import { cn } from '../../lib/utils';

// A square that spins — a circle would be the only soft shape in the app.
export default function Spinner({ className }) {
  return (
    <span
      className={cn('inline-block size-4 animate-spin rounded-[3px] border-2 border-current border-t-transparent', className)}
      aria-hidden="true"
    />
  );
}
