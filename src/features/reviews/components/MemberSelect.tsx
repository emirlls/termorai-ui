import { forwardRef, type SelectHTMLAttributes } from 'react';
import { useTranslation } from 'react-i18next';
import { useWorkspaceMembers } from '@/features/workspaces/queries';
import { Select } from '@/shared/ui/Form';

/** Active members of the workspace, with "nobody" first. The API checks that the person may read the document. */
export const MemberSelect = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  (props, ref) => {
    const { t } = useTranslation();
    const members = useWorkspaceMembers();
    return (
      <Select ref={ref} {...props}>
        <option value="">{t('reviews.nobody')}</option>
        {members.data
          ?.filter((member) => member.isActive)
          .map((member) => (
            <option key={member.userId} value={member.userId}>
              {member.fullName || member.userName || member.email}
            </option>
          ))}
      </Select>
    );
  },
);
MemberSelect.displayName = 'MemberSelect';
