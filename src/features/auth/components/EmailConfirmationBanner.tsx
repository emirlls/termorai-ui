import { MailWarning } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { useCurrentUser } from '../queries';
import { ResendConfirmationButton } from './ResendConfirmationButton';

/**
 * Reminder for a signed-in user whose address is not confirmed yet (joining a workspace needs it). The mailed link
 * leads back to the page the user was on, e.g. a workspace invitation.
 */
export function EmailConfirmationBanner() {
  const { t } = useTranslation();
  const user = useCurrentUser();
  const location = useLocation();

  if (!user || user.emailVerified || !user.email) return null;

  return (
    <div
      role="status"
      className="mb-6 flex flex-col gap-3 rounded-xl border border-warning/30 bg-warning-soft px-4 py-3 text-sm sm:flex-row sm:items-center"
    >
      <div className="flex flex-1 items-start gap-2.5 text-warning">
        <MailWarning className="mt-0.5 size-4 shrink-0" />
        <div>
          <p className="font-semibold">{t('auth.confirmBannerTitle')}</p>
          <p className="text-foreground/80">{t('auth.confirmBannerText', { email: user.email })}</p>
        </div>
      </div>
      <ResendConfirmationButton
        userNameOrEmail={user.email}
        returnUrl={location.pathname + location.search}
        size="sm"
        className="self-start sm:self-center"
      />
    </div>
  );
}
