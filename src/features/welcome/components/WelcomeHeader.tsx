import { useTranslation } from 'react-i18next';
import { paths } from '@/shared/config/paths';
import { Brand } from '@/shared/ui/Brand';
import { ButtonLink } from '@/shared/ui/Button';
import { LanguageSwitch, ThemeToggle } from '@/shared/ui/Preferences';
import { welcomeSections } from '../model/sections';

/** Sticky bar: section anchors, preferences and the way in (or back to the workspace when signed in). */
export function WelcomeHeader({ signedIn }: { signedIn: boolean }) {
  const { t } = useTranslation();

  return (
    <header className="glass sticky top-0 z-30 border-b border-border">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
        <Brand compact className="sm:hidden" />
        <Brand className="hidden sm:flex" />
        <nav aria-label={t('welcome.nav.label')} className="hidden flex-1 justify-center gap-1 md:flex">
          {welcomeSections.map((section) => (
            <a
              key={section}
              href={`#${section}`}
              className="rounded-lg px-3 py-1.5 text-sm text-muted transition hover:bg-surface-2 hover:text-foreground"
            >
              {t(`welcome.nav.${section}`)}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <LanguageSwitch />
          <ThemeToggle />
          {signedIn ? (
            <ButtonLink to={paths.home} size="sm" className="ml-2">
              {t('welcome.nav.openApp')}
            </ButtonLink>
          ) : (
            <>
              <ButtonLink to={paths.login} variant="ghost" size="sm" className="ml-2 hidden sm:inline-flex">
                {t('welcome.nav.signIn')}
              </ButtonLink>
              <ButtonLink to={paths.register} size="sm" className="ml-1">
                {t('welcome.nav.register')}
              </ButtonLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
