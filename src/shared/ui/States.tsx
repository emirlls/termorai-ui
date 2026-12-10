import { AlertTriangle, ArrowLeft, RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { getErrorMessage } from '@/shared/api/errors';
import { cn } from '@/shared/lib/cn';
import { Button } from './Button';

export const EmptyState = ({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      'relative isolate flex flex-col items-center justify-center overflow-hidden rounded-[1.25rem] border border-dashed border-border-strong bg-surface/50 px-6 py-14 text-center',
      className,
    )}
  >
    <div
      className="chart-grid absolute inset-0 -z-10 [mask-image:radial-gradient(50%_60%_at_50%_40%,black,transparent)]"
      aria-hidden="true"
    />
    {icon && (
      <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-primary-soft text-primary [&_svg]:size-7">
        {icon}
      </div>
    )}
    <h3 className="font-display text-xl font-semibold">{title}</h3>
    {description && <p className="mt-1.5 max-w-md text-sm text-muted">{description}</p>}
    {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
  </div>
);

export const ErrorState = ({
  error,
  onRetry,
  className,
}: {
  error: unknown;
  onRetry?: () => void;
  className?: string;
}) => {
  const { t } = useTranslation();
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center gap-3 rounded-2xl border border-danger/25 bg-danger-soft px-6 py-10 text-center',
        className,
      )}
    >
      <AlertTriangle className="size-7 text-danger" />
      <p className="max-w-md text-sm text-foreground">{getErrorMessage(error)}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RotateCcw /> {t('common.retry')}
        </Button>
      )}
    </div>
  );
};

export const Skeleton = ({ className }: { className?: string }) => (
  <div
    className={cn(
      'animate-shimmer rounded-xl bg-[linear-gradient(90deg,var(--surface-2)_25%,var(--surface-3)_50%,var(--surface-2)_75%)] bg-[length:200%_100%]',
      className,
    )}
  />
);

/** The way back from a detail page to its list, as a small pill above the page title. */
export const BackLink = ({ to, label, className }: PageHeaderBack & { className?: string }) => (
  <Link
    to={to}
    className={cn(
      'group inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-sm text-muted shadow-card transition hover:border-border-strong hover:text-foreground',
      className,
    )}
  >
    <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" /> {label}
  </Link>
);

export interface PageHeaderBack {
  to: string;
  label: string;
}

/**
 * Top of every page: an optional way back (detail pages), the page's icon, title and one line of context, the
 * page's actions, and optional details under the title (`children`). Detail pages pass `back` instead of placing
 * their own link, so the way back always sits in the same spot. `hero` sets the header on its own band, for pages
 * that are about one thing (a document, a review task, the workspace's overview).
 */
export const PageHeader = ({
  title,
  description,
  actions,
  eyebrow,
  icon,
  back,
  hero,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  eyebrow?: ReactNode;
  icon?: ReactNode;
  back?: PageHeaderBack;
  hero?: boolean;
  children?: ReactNode;
}) => (
  <div className="mb-6 sm:mb-8">
    {back && <BackLink {...back} className="mb-4" />}
    <div
      className={cn(
        hero &&
          'relative isolate overflow-hidden rounded-[1.5rem] border border-border bg-surface px-5 py-6 shadow-card sm:px-8 sm:py-8',
      )}
    >
      {hero && (
        <>
          <div className="landing-horizon absolute inset-0 -z-10" aria-hidden="true" />
          <div
            className="chart-grid absolute inset-0 -z-10 [mask-image:radial-gradient(70%_90%_at_85%_10%,black,transparent)]"
            aria-hidden="true"
          />
        </>
      )}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          {icon && (
            <span
              className="mt-1 hidden size-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary sm:grid [&_svg]:size-6"
              aria-hidden="true"
            >
              {icon}
            </span>
          )}
          <div className="min-w-0">
            {eyebrow && <div className="mb-1 text-sm font-medium text-muted">{eyebrow}</div>}
            <h1 className="font-display text-[1.85rem] leading-tight font-semibold break-words sm:text-[2.5rem]">
              {title}
            </h1>
            {description && (
              <p className="mt-1.5 max-w-2xl text-sm text-muted sm:text-[0.95rem]">{description}</p>
            )}
          </div>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children && <div className="mt-5">{children}</div>}
    </div>
  </div>
);

export const SectionTitle = ({ children, action }: { children: ReactNode; action?: ReactNode }) => (
  <div className="mb-3 flex items-center justify-between gap-3">
    <h2 className="font-display text-lg font-semibold text-foreground">{children}</h2>
    {action}
  </div>
);
