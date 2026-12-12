import { useTranslation } from 'react-i18next';
import { useWorkspaceMembers } from '@/features/workspaces/queries';
import { Combobox } from '@/shared/ui/Combobox';

/** Active members of the workspace, searchable, with "nobody" first. The API checks that the person may read the document. */
export function MemberSelect({
  value,
  onChange,
  id,
  ...aria
}: {
  value: string;
  onChange: (userId: string) => void;
  id?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
}) {
  const { t } = useTranslation();
  const members = useWorkspaceMembers();
  return (
    <Combobox
      id={id}
      {...aria}
      value={value}
      onChange={onChange}
      emptyLabel={t('reviews.nobody')}
      disabled={members.isPending}
      options={(members.data ?? [])
        .filter((member) => member.isActive)
        .map((member) => ({
          value: member.userId,
          label: member.fullName || member.userName || member.email || member.userId,
          keywords: member.email ?? undefined,
        }))}
    />
  );
}
