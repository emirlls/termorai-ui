import { ArrowRight, Check, GitCompare } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useWorkspacePermissions } from '@/features/auth/queries';
import type { DocumentVersion } from '@/features/documents/types';
import { viewerLink } from '@/features/documents/model/viewerTarget';
import { useFieldLabel } from '@/features/extraction/useFieldLabel';
import { SeverityBadge } from '@/features/risks/components/SeverityBadge';
import { useMemberNames } from '@/features/workspaces/queries';
import { useServerText } from '@/shared/localization/useFailureReason';
import { ChangeType, RiskRuleType } from '@/shared/domain/enums';
import { ReviewPermissions } from '@/shared/domain/permissions';
import { formatDateTime } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Select } from '@/shared/ui/Form';
import { EmptyState, ErrorState, Skeleton } from '@/shared/ui/States';
import { changeTone, defaultPair, unreviewedCount } from '../model/comparison';
import { useComparison, useMarkChangeReviewed } from '../queries';
import type { SectionChange, VersionComparison } from '../types';

function ChangeBadge({ type }: { type: ChangeType }) {
  const { t } = useTranslation();
  return <Badge tone={changeTone(type)}>{t(`enums.ChangeType.${enumName(ChangeType, type)}`)}</Badge>;
}

function SectionChangeCard({ comparison, change }: { comparison: VersionComparison; change: SectionChange }) {
  const { t } = useTranslation();
  const memberName = useMemberNames();
  const canReview = useWorkspacePermissions().has(ReviewPermissions.Default);
  const mark = useMarkChangeReviewed(comparison.documentId);
  const side = (text: string | null, page: number | null, versionId: string, label: string) => (
    <div className="min-w-0 space-y-1 rounded-xl bg-surface-2/60 p-3">
      <p className="flex justify-between gap-2 text-xs text-subtle">
        {label}
        {page != null && (
          <Link
            {...viewerLink(comparison.documentId, page, text?.slice(0, 160), versionId)}
            className="text-primary hover:underline"
          >
            {t('compare.page', { page })}
          </Link>
        )}
      </p>
      <p className="text-sm whitespace-pre-wrap">{text ?? <span className="text-subtle">—</span>}</p>
    </div>
  );

  return (
    <li className="space-y-3 py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-2">
        <ChangeBadge type={change.changeType} />
        <p className="font-medium">{change.heading ?? t('compare.untitledSection')}</p>
        {change.changeType === ChangeType.Modified && (
          <span className="text-xs text-subtle">
            {t('compare.similarity', { value: Math.round(change.similarity * 100) })}
          </span>
        )}
        <span className="ml-auto">
          {change.isReviewed ? (
            <span className="flex items-center gap-1 text-xs text-success">
              <Check className="size-3.5" />
              {t('compare.reviewedBy', {
                name: memberName(change.reviewedByUserId) ?? t('common.someone'),
                date: formatDateTime(change.reviewedAt),
              })}
            </span>
          ) : (
            canReview &&
            change.changeType !== ChangeType.Unchanged && (
              <Button
                variant="secondary"
                size="sm"
                loading={mark.isPending}
                onClick={() =>
                  mark.mutate({
                    baseVersionId: comparison.baseVersionId,
                    targetVersionId: comparison.targetVersionId,
                    changeKey: change.changeKey,
                    changeType: change.changeType,
                    note: null,
                  })
                }
              >
                <Check /> {t('compare.markReviewed')}
              </Button>
            )
          )}
        </span>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        {side(change.baseText, change.basePage, comparison.baseVersionId, `v${comparison.baseVersionNumber}`)}
        {side(
          change.targetText,
          change.targetPage,
          comparison.targetVersionId,
          `v${comparison.targetVersionNumber}`,
        )}
      </div>
    </li>
  );
}

/**
 * What changed between two versions: sections, extracted fields and findings. Section matching is textual; a
 * change marked reviewed records who looked at it.
 */
export function ComparisonPanel({
  documentId,
  versions,
}: {
  documentId: string;
  versions: DocumentVersion[];
}) {
  const { t } = useTranslation();
  const fieldLabel = useFieldLabel();
  const serverText = useServerText();
  const initial = defaultPair(versions.map((version) => version.id));
  const [baseVersionId, setBase] = useState(initial?.baseVersionId ?? '');
  const [targetVersionId, setTarget] = useState(initial?.targetVersionId ?? '');
  const [includeUnchanged, setIncludeUnchanged] = useState(false);
  const comparison = useComparison(
    documentId,
    initial ? { baseVersionId, targetVersionId, includeUnchanged } : null,
  );

  if (!initial)
    return (
      <EmptyState
        icon={<GitCompare />}
        title={t('compare.oneVersion')}
        description={t('compare.oneVersionText')}
      />
    );

  const versionSelect = (value: string, onChange: (id: string) => void, label: string) => (
    <Select aria-label={label} className="w-auto" value={value} onChange={(e) => onChange(e.target.value)}>
      {versions.map((version) => (
        <option key={version.id} value={version.id}>
          v{version.versionNumber} · {version.fileName}
        </option>
      ))}
    </Select>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        {versionSelect(baseVersionId, setBase, t('compare.base'))}
        <ArrowRight className="size-4 text-subtle" />
        {versionSelect(targetVersionId, setTarget, t('compare.target'))}
        <Checkbox
          checked={includeUnchanged}
          onCheckedChange={setIncludeUnchanged}
          label={t('compare.includeUnchanged')}
        />
      </div>

      {baseVersionId === targetVersionId ? (
        <p className="text-sm text-muted">{t('compare.sameVersion')}</p>
      ) : comparison.isPending ? (
        <Skeleton className="h-96" />
      ) : comparison.isError ? (
        <ErrorState error={comparison.error} onRetry={() => comparison.refetch()} />
      ) : (
        <>
          <Card>
            <CardHeader
              title={t('compare.sections')}
              description={t('compare.unreviewed', { count: unreviewedCount(comparison.data.changes) })}
            />
            <CardContent>
              {comparison.data.changes.length === 0 ? (
                <p className="text-sm text-muted">{t('compare.noSectionChanges')}</p>
              ) : (
                <ul className="divide-y divide-border">
                  {comparison.data.changes.map((change) => (
                    <SectionChangeCard key={change.changeKey} comparison={comparison.data} change={change} />
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="h-fit">
              <CardHeader title={t('compare.fields')} />
              <CardContent>
                {comparison.data.fieldChanges.length === 0 ? (
                  <p className="text-sm text-muted">{t('compare.noFieldChanges')}</p>
                ) : (
                  <ul className="space-y-3 text-sm">
                    {comparison.data.fieldChanges.map((change) => (
                      <li key={change.fieldKey} className="space-y-1">
                        <p className="flex items-center gap-2 font-medium">
                          {fieldLabel(change.fieldKey)} <ChangeBadge type={change.changeType} />
                        </p>
                        <p className="text-muted">
                          <span className="line-through decoration-danger/50">{change.baseValue ?? '—'}</span>
                          {' → '}
                          <span className="text-foreground">{change.targetValue ?? '—'}</span>
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
            <Card className="h-fit">
              <CardHeader title={t('compare.findings')} />
              <CardContent>
                {comparison.data.findingChanges.length === 0 ? (
                  <p className="text-sm text-muted">{t('compare.noFindingChanges')}</p>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {comparison.data.findingChanges.map((change, index) => (
                      <li key={index} className="flex flex-wrap items-center gap-2">
                        <ChangeBadge type={change.changeType} />
                        <SeverityBadge severity={change.severity} />
                        {change.ruleType != null
                          ? t(`enums.RiskRuleType.${enumName(RiskRuleType, change.ruleType)}`)
                          : serverText(change.messageCode, change.messageCode)}
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
