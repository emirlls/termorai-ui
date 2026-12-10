import type { ReactNode } from 'react';
import { useCountUp } from '@/shared/hooks/useCountUp';
import { cn } from '@/shared/lib/cn';

const CountUp = ({ value }: { value: number }) => <>{useCountUp(value)}</>;

export const StatTile = ({
  label,
  value,
  hint,
  icon,
  tone = 'default',
  className,
}: {
  label: ReactNode;
  /** Numbers count up when they appear; anything else is shown as given. */
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  tone?: 'default' | 'success' | 'warning' | 'danger';
  className?: string;
}) => (
  <div
    className={cn(
      'relative overflow-hidden rounded-[1.25rem] border border-border bg-surface p-4 shadow-card sm:p-5',
      className,
    )}
  >
    <div className="flex items-center justify-between gap-2 text-sm text-muted">
      <span className="truncate">{label}</span>
      {icon && (
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary [&_svg]:size-4">
          {icon}
        </span>
      )}
    </div>
    <div
      className={cn(
        'mt-3 font-display text-3xl leading-none font-semibold tabular',
        tone === 'success' && 'text-success',
        tone === 'warning' && 'text-warning',
        tone === 'danger' && 'text-danger',
      )}
    >
      {typeof value === 'number' ? <CountUp value={value} /> : value}
    </div>
    {hint && <div className="mt-2 text-xs text-muted">{hint}</div>}
  </div>
);
