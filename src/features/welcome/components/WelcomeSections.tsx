import { FileSearch, History, ServerCog, UserCheck } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import {
  guideSteps,
  journeySteps,
  showcaseScreens,
  trustPoints,
  type ShowcaseScreen,
  type WelcomeSection,
} from '../model/sections';

/** A page section with its anchor, heading and lead text. */
function Section({
  id,
  title,
  text,
  children,
  className,
}: {
  id: WelcomeSection;
  title: string;
  text?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn('scroll-mt-20 py-20 sm:py-24', className)}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 id={`${id}-title`} className="max-w-2xl font-display text-3xl font-semibold sm:text-4xl">
          {title}
        </h2>
        {text && <p className="mt-3 max-w-xl text-muted">{text}</p>}
        {children}
      </div>
    </section>
  );
}

/** The five steps of a contract, on one route line: a real sequence, so the steps are numbered. */
export function JourneySection() {
  const { t } = useTranslation();
  return (
    <Section id="journey" title={t('welcome.journey.title')} text={t('welcome.journey.text')}>
      <ol className="relative mt-12 grid gap-8 md:grid-cols-5 md:gap-6">
        <span
          className="absolute top-4 right-[10%] left-[10%] hidden h-px bg-border-strong md:block"
          aria-hidden="true"
        />
        {journeySteps.map((step, index) => (
          <li key={step} className="relative flex gap-4 md:flex-col md:items-center md:text-center">
            <span className="tabular relative z-10 grid size-8 shrink-0 place-items-center rounded-full border border-border-strong bg-background text-sm font-semibold text-primary">
              {index + 1}
            </span>
            <div>
              <h3 className="font-display text-lg font-semibold">{t(`welcome.journey.${step}`)}</h3>
              <p className="mt-1 text-sm text-muted">{t(`welcome.journey.${step}Text`)}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/** Real screens with sample data; picking a topic swaps the screenshot (motion only answers the click). */
export function FeatureShowcase() {
  const { t } = useTranslation();
  const [active, setActive] = useState<ShowcaseScreen>('fields');
  const current = showcaseScreens.find((screen) => screen.id === active) ?? showcaseScreens[0];

  return (
    <Section
      id="features"
      title={t('welcome.features.title')}
      text={t('welcome.features.text')}
      className="border-y border-border bg-surface"
    >
      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,20rem)_1fr] lg:items-start">
        <div role="group" aria-label={t('welcome.features.tabsLabel')} className="grid gap-2">
          {showcaseScreens.map((screen) => {
            const selected = screen.id === active;
            return (
              <button
                key={screen.id}
                type="button"
                aria-pressed={selected}
                aria-controls="showcase-panel"
                onClick={() => setActive(screen.id)}
                className={cn(
                  'rounded-2xl border px-4 py-3 text-left transition',
                  selected
                    ? 'border-border-strong bg-background shadow-card'
                    : 'border-transparent hover:bg-surface-2',
                )}
              >
                <span className={cn('block font-medium', selected ? 'text-primary' : 'text-foreground')}>
                  {t(`welcome.features.${screen.id}`)}
                </span>
                <span className="mt-1 block text-sm text-muted">
                  {t(`welcome.features.${screen.id}Text`)}
                </span>
              </button>
            );
          })}
        </div>
        <div
          id="showcase-panel"
          aria-live="polite"
          className="overflow-hidden rounded-2xl border border-border-strong bg-[#0c1312] shadow-pop"
        >
          <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
          </div>
          <img
            key={current.id}
            src={current.image}
            alt={t(`welcome.features.${current.id}`)}
            width={1440}
            height={900}
            loading="lazy"
            className="block aspect-[16/10] w-full animate-fade-in object-cover object-top"
          />
        </div>
      </div>
    </Section>
  );
}

const trustIcons = { local: ServerCog, human: UserCheck, cited: FileSearch, audit: History } as const;

/** What the reader can rely on: plain statements under a hairline, not a card grid. */
export function TrustSection() {
  const { t } = useTranslation();
  return (
    <Section id="trust" title={t('welcome.trust.title')}>
      <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {trustPoints.map((point) => {
          const Icon = trustIcons[point];
          return (
            <div key={point} className="border-t border-border pt-5">
              <dt className="flex items-center gap-2.5 font-display text-lg font-semibold">
                <Icon className="size-5 text-primary" aria-hidden="true" />
                {t(`welcome.trust.${point}`)}
              </dt>
              <dd className="mt-2 max-w-md text-muted">{t(`welcome.trust.${point}Text`)}</dd>
            </div>
          );
        })}
      </dl>
      <p className="mt-10 text-sm text-subtle">{t('welcome.trust.disclaimer')}</p>
    </Section>
  );
}

/** The quick guide: six steps a new member takes, each with where it lives in the app. */
export function QuickGuide() {
  const { t } = useTranslation();
  return (
    <Section
      id="guide"
      title={t('welcome.guide.title')}
      text={t('welcome.guide.text')}
      className="border-t border-border bg-surface"
    >
      <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {guideSteps.map((step, index) => (
          <li key={step} className="rounded-2xl border border-border bg-background p-5">
            <div className="flex items-baseline gap-3">
              <span className="tabular font-display text-3xl font-semibold text-primary/70">{index + 1}</span>
              <h3 className="font-display text-lg font-semibold">{t(`welcome.guide.${step}`)}</h3>
            </div>
            <p className="mt-2 text-sm text-muted">{t(`welcome.guide.${step}Text`)}</p>
            <p className="mt-4 text-xs text-subtle">
              <span className="font-medium text-muted">{t('welcome.guide.whereLabel')}:</span>{' '}
              {t(`welcome.guide.${step}Where`)}
            </p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
