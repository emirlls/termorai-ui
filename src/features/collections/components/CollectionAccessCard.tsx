import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useWorkspacePermissions } from '@/features/auth/queries';
import { useWorkspaceMembers } from '@/features/workspaces/queries';
import { CollectionPermissions } from '@/shared/domain/permissions';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Checkbox } from '@/shared/ui/Checkbox';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { useCollectionMembers, useSetCollectionMembers } from '../queries';

/**
 * Who may read the collection besides the roles that see every collection (admins, contract managers, auditors).
 * Admins edit the list as a whole; everyone else sees it.
 */
export function CollectionAccessCard({
  collectionId,
  archived,
  openToAll,
}: {
  collectionId: string;
  archived: boolean;
  /** Every member may read it; the list matters again once the collection is restricted. */
  openToAll: boolean;
}) {
  const { t } = useTranslation();
  const canManage = useWorkspacePermissions().has(CollectionPermissions.ManageAccess) && !archived;
  const members = useCollectionMembers(collectionId);
  const workspaceMembers = useWorkspaceMembers();
  const save = useSetCollectionMembers(collectionId);
  /** The user's edits; null while the list shows what the API holds. */
  const [draft, setDraft] = useState<Set<string> | null>(null);
  const selected = draft ?? new Set((members.data ?? []).map((member) => member.userId));

  const dirty =
    draft !== null &&
    !!members.data &&
    (members.data.length !== selected.size || members.data.some((member) => !selected.has(member.userId)));

  return (
    <Card className="h-fit">
      <CardHeader
        icon={<ShieldCheck />}
        title={t('collections.access')}
        description={t('collections.accessText')}
      />
      <CardContent className="space-y-3">
        {openToAll && (
          <p className="rounded-xl border border-success/30 bg-success-soft px-3 py-2 text-sm text-success">
            {t('collections.openToAllNotice')}
          </p>
        )}
        {members.isPending ? (
          <Skeleton className="h-24" />
        ) : members.isError ? (
          <ErrorState error={members.error} onRetry={() => members.refetch()} />
        ) : canManage ? (
          <>
            <ul className="max-h-80 space-y-1 overflow-y-auto">
              {workspaceMembers.data
                ?.filter((member) => member.isActive)
                .map((member) => (
                  <li key={member.userId}>
                    <Checkbox
                      checked={selected.has(member.userId)}
                      onCheckedChange={(checked) =>
                        setDraft(() => {
                          const next = new Set(selected);
                          if (checked) next.add(member.userId);
                          else next.delete(member.userId);
                          return next;
                        })
                      }
                      label={member.fullName || member.userName || member.email}
                      description={member.email ?? undefined}
                    />
                  </li>
                ))}
            </ul>
            <Button
              disabled={!dirty}
              loading={save.isPending}
              onClick={() => save.mutate([...selected], { onSuccess: () => setDraft(null) })}
            >
              {t('common.saveChanges')}
            </Button>
          </>
        ) : members.data.length === 0 ? (
          <p className="text-sm text-muted">{t('collections.noExplicitMembers')}</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {members.data.map((member) => (
              <li key={member.userId}>{member.fullName || member.userName || member.email}</li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
