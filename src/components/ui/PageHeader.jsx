import { cn } from '../../lib/utils';

export default function PageHeader({ eyebrow, title, subtitle, actions, className }) {
  return (
    <div className={cn('mb-8 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between', className)}>
      <div className="min-w-0">
        {eyebrow && <p className="stamp mb-3 text-soft">{eyebrow}</p>}
        <h1 className="display text-5xl sm:text-6xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-md text-[17px] leading-snug font-medium text-soft">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2.5">{actions}</div>}
    </div>
  );
}
