import { MailCheck, MailWarning } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import type { WorkspaceInvitation } from '../types';

/** Says whether a just-created invitation was emailed; when it was not, the link below is the only way to pass it on. */
export function InvitationMailStatus({ invitation }: { invitation: WorkspaceInvitation }) {
  const { t } = useTranslation();
  const Icon = invitation.emailSent ? MailCheck : MailWarning;
  return (
    <p
      role="status"
      className={cn('flex items-start gap-2 text-sm', invitation.emailSent ? 'text-success' : 'text-warning')}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      {invitation.emailSent
        ? t('members.emailSent', { email: invitation.email.toLowerCase() })
        : t('members.emailFailed')}
    </p>
  );
}
