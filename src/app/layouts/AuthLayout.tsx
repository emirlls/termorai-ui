import { useTranslation } from 'react-i18next';
import { Outlet } from 'react-router';
import { Brand } from '@/shared/ui/Brand';
import { LanguageSwitch, ThemeToggle } from '@/shared/ui/Preferences';

export function AuthLayout() {
  const { t } = useTranslation();
  const points = [t('auth.point1'), t('auth.point2'), t('auth.point3')];
  const flow = [t('auth.flowUpload'), t('auth.flowExtract'), t('auth.flowRisks'), t('auth.flowReview')];

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.15fr_1fr]">
      <section className="relative hidden overflow-hidden border-r border-border bg-surface lg:flex lg:flex-col lg:justify-between lg:gap-8 lg:p-12">
        <div className="landing-horizon absolute inset-0" aria-hidden="true" />
        <div
          className="chart-grid absolute inset-0 [mask-image:radial-gradient(80%_70%_at_40%_50%,black,transparent)]"
          aria-hidden="true"
        />
        <Brand className="relative" />
        <div className="relative max-w-xl">
          <h1 className="animate-rise font-display text-5xl leading-[1.02] font-semibold xl:text-6xl">
            {t('auth.heroTitle')}
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted">{t('auth.heroText')}</p>
          <ol
            className="mt-8 flex flex-wrap items-center gap-2 text-xs font-medium"
            aria-label={t('auth.flowLabel')}
          >
            {flow.map((step, index) => (
              <li key={step} className="flex items-center gap-2">
                <span className="rounded-full border border-border bg-surface px-3 py-1.5 shadow-sm">
                  {step}
                </span>
                {index < flow.length - 1 && <span className="h-px w-4 bg-border-strong" aria-hidden="true" />}
              </li>
            ))}
          </ol>
          <ul className="mt-8 grid max-w-lg gap-2 text-sm text-muted [@media(max-height:760px)]:hidden">
            {points.map((point) => (
              <li key={point} className="flex gap-2.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-subtle">© {new Date().getFullYear()} Termorai</p>
      </section>

      <section className="relative isolate flex flex-col">
        <div className="landing-horizon absolute inset-x-0 top-0 -z-10 h-72 lg:hidden" aria-hidden="true" />
        <div className="flex items-center justify-between p-4 sm:p-6">
          <Brand className="lg:invisible" />
          <div className="flex items-center gap-1">
            <LanguageSwitch />
            <ThemeToggle />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-4 pb-16 sm:px-6">
          <div className="w-full max-w-sm animate-slide-up">
            <Outlet />
          </div>
        </div>
      </section>
    </div>
  );
}
