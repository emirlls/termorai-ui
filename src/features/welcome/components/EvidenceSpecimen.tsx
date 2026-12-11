import { CalendarClock, Check, FileText, Quote } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';

/**
 * The hero's one orchestrated moment: a sentence of a contract is marked, the end date rises out of it with its
 * source, a route draws to the obligation it becomes, and a person's confirmation replaces "unverified".
 * Purely illustrative (static sample content); the timing lives in index.css under "Welcome page specimen".
 */
export function EvidenceSpecimen() {
  const { t } = useTranslation();

  return (
    <figure className="relative mx-auto w-full max-w-xl" aria-label={t('welcome.specimen.label')}>
      <div className="rounded-3xl border border-border bg-surface p-6 shadow-card sm:p-8">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-primary-soft text-primary">
            <FileText className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-base font-semibold">{t('welcome.specimen.document')}</p>
            <p className="text-xs text-subtle">{t('welcome.specimen.company')}</p>
          </div>
        </div>

        <p className="mt-6 text-sm font-semibold">{t('welcome.specimen.clause')}</p>
        <p className="mt-2 font-serif text-[0.95rem] leading-7 text-muted">
          {t('welcome.specimen.sentence1')}{' '}
          <span className="specimen-mark rounded-sm text-foreground">{t('welcome.specimen.highlight')}</span>{' '}
          {t('welcome.specimen.sentence2')}
        </p>
        <div className="mt-5 grid gap-2.5" aria-hidden="true">
          <span className="h-2 w-11/12 rounded-full bg-surface-3" />
          <span className="h-2 w-4/5 rounded-full bg-surface-3" />
          <span className="h-2 w-2/3 rounded-full bg-surface-3" />
        </div>
      </div>

      <div className="relative -mt-8 flex flex-col items-stretch gap-4 px-3 sm:flex-row sm:items-end sm:px-0">
        <div className="specimen-field relative z-10 rounded-2xl border border-border-strong bg-surface p-4 shadow-pop sm:ml-4 sm:w-52">
          <p className="text-xs text-subtle">{t('welcome.specimen.field')}</p>
          <p className="tabular mt-0.5 font-display text-2xl font-semibold">
            {t('welcome.specimen.fieldValue')}
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-primary">
            <Quote className="size-3" aria-hidden="true" />
            {t('welcome.specimen.source')}
          </p>
          <div className="mt-3 grid">
            <Badge tone="warning" className="specimen-unverified col-start-1 row-start-1 justify-self-start">
              {t('welcome.specimen.unverified')}
            </Badge>
            <Badge tone="success" className="specimen-confirmed col-start-1 row-start-1 justify-self-start">
              <Check aria-hidden="true" />
              {t('welcome.specimen.confirmed')}
            </Badge>
          </div>
        </div>

        <svg
          className="hidden h-16 min-w-16 flex-1 self-center sm:block"
          viewBox="0 0 100 60"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            className="specimen-route"
            d="M0 44 C 45 44, 55 14, 100 14"
            pathLength={1000}
            fill="none"
            stroke="var(--route)"
            strokeWidth={2}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div className="specimen-obligation relative z-10 rounded-2xl border border-border bg-surface p-4 shadow-pop sm:mb-2 sm:w-56">
          <div className="flex items-center justify-between gap-3">
            <span className="grid size-8 place-items-center rounded-lg bg-accent-soft text-warning">
              <CalendarClock className="size-4" aria-hidden="true" />
            </span>
            <span className="tabular font-display text-lg font-semibold">
              {t('welcome.specimen.obligationDate')}
            </span>
          </div>
          <p className="mt-3 text-sm font-medium">{t('welcome.specimen.obligation')}</p>
          <p className="mt-0.5 text-xs text-subtle">{t('welcome.specimen.obligationRule')}</p>
        </div>
      </div>
    </figure>
  );
}
