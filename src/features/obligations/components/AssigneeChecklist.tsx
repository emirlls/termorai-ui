import { useTranslation } from 'react-i18next';
import { useWorkspaceMembers } from '@/features/workspaces/queries';
import { Checkbox } from '@/shared/ui/Checkbox';
import { MAX_ASSIGNEES } from '../model/obligation';

/**
 * Picks the people responsible for an obligation among the active members; nobody leaves the contract owner
 * responsible. <paramref name="departmentId"/> limits the choice to one department (a department manager's).
 */
export function AssigneeChecklist({
  value,
  onChange,
  departmentId,
}: {
  value: string[];
  onChange: (userIds: string[]) => void;
  departmentId?: string | null;
}) {
  const { t } = useTranslation();
  const members = useWorkspaceMembers();
  const candidates =
    members.data?.filter(
      (member) => member.isActive && (departmentId === undefined || member.departmentId === departmentId),
    ) ?? [];
  const full = value.length >= MAX_ASSIGNEES;

  return (
    <div className="space-y-2">
      <div className="max-h-48 space-y-1 overflow-y-auto rounded-xl border border-border p-2">
        {candidates.length === 0 ? (
          <p className="px-1 py-2 text-sm text-muted">{t('obligations.noCandidates')}</p>
        ) : (
          candidates.map((member) => {
            const checked = value.includes(member.userId);
            return (
              <Checkbox
                key={member.userId}
                checked={checked}
                disabled={!checked && full}
                onCheckedChange={(next) =>
                  onChange(next ? [...value, member.userId] : value.filter((id) => id !== member.userId))
                }
                label={member.fullName || member.userName || member.email || member.userId}
              />
            );
          })
        )}
      </div>
      <p className="text-xs text-subtle">
        {value.length === 0
          ? t('obligations.ownerByDefaultHint')
          : t('obligations.assigneeCount', { count: value.length, max: MAX_ASSIGNEES })}
      </p>
    </div>
  );
}
