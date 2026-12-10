import { Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { PageHeader } from '@/shared/ui/States';
import { AccountProfileCard } from '../components/AccountProfileCard';
import { ChangePasswordCard } from '../components/ChangePasswordCard';

/** The sign-in identity: profile and password (the API keeps no other personal data of a user). */
export default function AccountPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('account.title'));

  return (
    <div>
      <PageHeader icon={<Settings />} title={t('account.title')} description={t('account.subtitle')} />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <AccountProfileCard />
        <ChangePasswordCard className="h-fit" />
      </div>
    </div>
  );
}
