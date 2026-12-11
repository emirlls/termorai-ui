import { useTranslation } from 'react-i18next';
import { useIsAuthenticated } from '@/features/auth/queries';
import { paths } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { cn } from '@/shared/lib/cn';
import { ButtonLink } from '@/shared/ui/Button';
import { EvidenceSpecimen } from '../components/EvidenceSpecimen';
import { WelcomeHeader } from '../components/WelcomeHeader';
import { FeatureShowcase, JourneySection, QuickGuide, TrustSection } from '../components/WelcomeSections';

/** Public introduction to Termorai: what it does, its screens, what to rely on and a short guide. */
export default function WelcomePage() {
  const { t } = useTranslation();
  useDocumentTitle(t('welcome.pageTitle'));
  const signedIn = useIsAuthenticated();

  return (
    <div className="min-h-dvh overflow-x-clip">
      <WelcomeHeader signedIn={signedIn} />

      <main>
        <section className="relative isolate overflow-hidden">
          <div className="landing-horizon absolute inset-0 -z-10" aria-hidden="true" />
          <div
            className="chart-grid absolute inset-0 -z-10 [mask-image:radial-gradient(70%_60%_at_70%_40%,black,transparent)]"
            aria-hidden="true"
          />
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pt-16 pb-20 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-24 lg:pb-28">
            <div className="animate-rise">
              <h1 className="font-display text-[2.4rem] leading-[1.05] font-semibold sm:text-5xl xl:text-[3.5rem]">
                {t('welcome.hero.title')}
              </h1>
              <p className="mt-6 max-w-lg text-lg text-muted">{t('welcome.hero.text')}</p>
              <WelcomeActions signedIn={signedIn} className="mt-8" />
              <p className="mt-6 max-w-md text-sm text-subtle">{t('welcome.hero.note')}</p>
            </div>
            <EvidenceSpecimen />
          </div>
        </section>

        <JourneySection />
        <FeatureShowcase />
        <TrustSection />
        <QuickGuide />

        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">{t('welcome.cta.title')}</h2>
            <p className="mt-3 text-muted">{t('welcome.cta.text')}</p>
            <WelcomeActions signedIn={signedIn} className="mt-8 justify-center" />
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-6 text-xs text-subtle sm:px-6">
          <span>© {new Date().getFullYear()} Termorai</span>
        </div>
      </footer>
    </div>
  );
}

/** The way in: register and sign in for guests, back to the workspace once signed in. */
function WelcomeActions({ signedIn, className }: { signedIn: boolean; className?: string }) {
  const { t } = useTranslation();
  return (
    <div className={cn('flex flex-wrap gap-3', className)}>
      {signedIn ? (
        <ButtonLink to={paths.home} size="lg">
          {t('welcome.nav.openApp')}
        </ButtonLink>
      ) : (
        <>
          <ButtonLink to={paths.register} size="lg">
            {t('welcome.hero.primary')}
          </ButtonLink>
          <ButtonLink to={paths.login} size="lg" variant="outline">
            {t('welcome.hero.secondary')}
          </ButtonLink>
        </>
      )}
    </div>
  );
}
