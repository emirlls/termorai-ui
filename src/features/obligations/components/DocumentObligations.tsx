import { CalendarCheck, Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { useWorkspacePermissions } from '@/features/auth/queries';
import { DepartmentSelect } from '@/features/departments/components/DepartmentSelect';
import { useDepartmentName, useSetDocumentDepartment } from '@/features/departments/queries';
import { ObligationStatus } from '@/shared/domain/enums';
import { ObligationPermissions } from '@/shared/domain/permissions';
import { Button } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Form';
import { EmptyState, ErrorState, SectionTitle, Skeleton } from '@/shared/ui/States';
import { useDocumentObligations } from '../queries';
import { DocumentProposals } from './DocumentProposals';
import { ObligationCard } from './ObligationCard';
import { ObligationFormDialog } from './ObligationFormDialog';

/** The deadlines of a contract: derived from its fields and added by hand, open ones first. */
export function DocumentObligations({
  documentId,
  departmentId,
  archived,
}: {
  documentId: string;
  departmentId: string | null;
  archived: boolean;
}) {
  const { t } = useTranslation();
  const canManage = useWorkspacePermissions().has(ObligationPermissions.Manage);
  const setDepartment = useSetDocumentDepartment();
  const departmentName = useDepartmentName();
  const obligations = useDocumentObligations(documentId);
  const [adding, setAdding] = useState(false);

  if (obligations.isPending) return <Skeleton className="h-64" />;
  if (obligations.isError)
    return <ErrorState error={obligations.error} onRetry={() => obligations.refetch()} />;

  const sorted = [...obligations.data].sort(
    (a, b) =>
      Number(a.status !== ObligationStatus.Open) - Number(b.status !== ObligationStatus.Open) ||
      a.dueDate.localeCompare(b.dueDate),
  );

  return (
    <div className="space-y-4">
      <DocumentProposals documentId={documentId} archived={archived} />
      <SectionTitle
        action={
          !archived && (
            <Can permission={ObligationPermissions.Manage}>
              <Button size="sm" onClick={() => setAdding(true)}>
                <Plus /> {t('obligations.add')}
              </Button>
            </Can>
          )
        }
      >
        {t('obligations.forDocument')}
      </SectionTitle>
      <p className="text-sm text-muted">{t('obligations.forDocumentText')}</p>
      {canManage && !archived ? (
        <Field label={t('departments.responsible')} hint={t('departments.responsibleHint')}>
          <DepartmentSelect
            className="w-full sm:w-72"
            value={departmentId}
            disabled={setDepartment.isPending}
            onChange={(next) => setDepartment.mutate({ documentId, departmentId: next })}
          />
        </Field>
      ) : (
        departmentId && (
          <p className="text-sm">
            {t('departments.responsible')}:{' '}
            <span className="font-medium">{departmentName(departmentId)}</span>
          </p>
        )
      )}
      {sorted.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck />}
          title={t('obligations.noneForDocument')}
          description={t('obligations.noneForDocumentText')}
        />
      ) : (
        sorted.map((obligation) => <ObligationCard key={obligation.id} obligation={obligation} />)
      )}
      {adding && <ObligationFormDialog documentId={documentId} onClose={() => setAdding(false)} />}
    </div>
  );
}
