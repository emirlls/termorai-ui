import { FileText, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useCurrentUser, useWorkspacePermissions } from '@/features/auth/queries';
import { EvidenceLink } from '@/features/extraction/components/EvidenceLink';
import { useFieldLabel } from '@/features/extraction/useFieldLabel';
import { useMemberNames, useWorkspaceMembers } from '@/features/workspaces/queries';
import { paths } from '@/shared/config/paths';
import { FindingSource, RiskFindingStatus } from '@/shared/domain/enums';
import { RiskPermissions } from '@/shared/domain/permissions';
import { formatDate } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent } from '@/shared/ui/Card';
import { Select } from '@/shared/ui/Form';
import { findingStatusTone } from '../model/risk';
import { useAssignFinding } from '../queries';
import type { RiskFinding } from '../types';
import { useFindingMessage } from '../useFindingMessage';
import { FindingStatusDialog } from './FindingStatusDialog';
import { SeverityBadge } from './SeverityBadge';

function AssigneePicker({ finding }: { finding: RiskFinding }) {
  const { t } = useTranslation();
  const members = useWorkspaceMembers();
  const assign = useAssignFinding();
  return (
    <Select
      aria-label={t('findings.assignee')}
      className="h-8 w-auto text-xs"
      value={finding.assigneeUserId ?? ''}
      disabled={assign.isPending}
      onChange={(e) => assign.mutate({ id: finding.id, assigneeUserId: e.target.value || null })}
    >
      <option value="">{t('findings.unassigned')}</option>
      {members.data
        ?.filter((member) => member.isActive)
        .map((member) => (
          <option key={member.userId} value={member.userId}>
            {member.fullName || member.userName || member.email}
          </option>
        ))}
    </Select>
  );
}

/** One possible issue: its sentence, the evidence it rests on, and its review state. */
export function FindingCard({
  finding,
  showDocument = false,
}: {
  finding: RiskFinding;
  showDocument?: boolean;
}) {
  const { t } = useTranslation();
  const message = useFindingMessage();
  const fieldLabel = useFieldLabel();
  const memberName = useMemberNames();
  const userId = useCurrentUser()?.id;
  const canReview = useWorkspacePermissions().has(RiskPermissions.Review);
  const [editing, setEditing] = useState(false);

  return (
    <Card>
      <CardContent className="space-y-3 pt-5">
        <div className="flex flex-wrap items-center gap-2">
          <SeverityBadge severity={finding.severity} />
          <Badge tone={findingStatusTone(finding.status)}>
            {t(`enums.RiskFindingStatus.${enumName(RiskFindingStatus, finding.status)}`)}
          </Badge>
          <Badge tone="outline">
            {finding.source === FindingSource.Rule
              ? t('findings.ruleSource', { version: finding.ruleVersion ?? '–' })
              : t(`enums.FindingSource.${enumName(FindingSource, finding.source)}`)}
          </Badge>
          {finding.affectedFieldKey && <Badge tone="outline">{fieldLabel(finding.affectedFieldKey)}</Badge>}
          <span className="ml-auto text-xs text-subtle">{formatDate(finding.creationTime)}</span>
        </div>

        <p className="font-medium">{message(finding)}</p>

        {showDocument && (
          <Link
            to={paths.document(finding.documentId, 'risks')}
            className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
          >
            <FileText className="size-4" /> {finding.documentTitle ?? t('common.untitled')}
          </Link>
        )}

        {finding.evidence.length > 0 && (
          <div className="space-y-2">
            {finding.evidence.map((evidence, index) => (
              <div key={index} className="space-y-1">
                {evidence.fieldKey && evidence.value && (
                  <p className="text-xs text-muted">
                    {fieldLabel(evidence.fieldKey)}:{' '}
                    <span className="font-medium text-foreground">{evidence.value}</span>
                  </p>
                )}
                <EvidenceLink
                  documentId={finding.documentId}
                  versionId={finding.documentVersionId}
                  quote={evidence.excerpt}
                  page={evidence.pageNumber}
                />
              </div>
            ))}
          </div>
        )}

        {finding.comment && <p className="rounded-xl bg-surface-2 px-3 py-2 text-sm">{finding.comment}</p>}

        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
          <span className="flex items-center gap-1.5 text-xs text-muted">
            <UserRound className="size-3.5" />
            {finding.assigneeUserId === userId
              ? t('findings.assignedToYou')
              : (memberName(finding.assigneeUserId) ?? t('findings.unassigned'))}
          </span>
          {canReview && (
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <AssigneePicker finding={finding} />
              <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
                {t('findings.changeStatus')}
              </Button>
            </div>
          )}
        </div>
      </CardContent>
      {editing && <FindingStatusDialog finding={finding} onClose={() => setEditing(false)} />}
    </Card>
  );
}
