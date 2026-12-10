import { cn } from '@/shared/lib/cn';

/** A thin progress bar; the fill grows into place when it first renders. */
export const ProgressBar = ({
  value,
  max,
  className,
}: {
  value: number;
  max: number;
  className?: string;
}) => {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      className={cn('h-1.5 overflow-hidden rounded-full bg-surface-3', className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
    >
      <div
        className="h-full origin-left animate-grow-x rounded-full bg-primary"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
};
