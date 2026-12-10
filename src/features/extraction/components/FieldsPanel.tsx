import { AlertTriangle, Bot, ClipboardList, UserCheck } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useWorkspacePermissions } from '@/features/auth/queries';
import { useMemberNames } from '@/features/workspaces/queries';
import { ClauseType, ExtractionQuality, FieldReviewStatus } from '@/shared/domain/enums';
import { ExtractionPermissions } from '@/shared/domain/permissions';
import { formatDateTime } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { ProgressBar } from '@/shared/ui/ProgressBar';
import { EmptyState, ErrorState, Skeleton } from '@/shared/ui/States';
import { groupFields, isHumanReviewed, reviewProgress, reviewStatusTone } from '../model/fields';
import { useExtraction } from '../queries';
import { useFieldLabel } from '../useFieldLabel';
import type { ExtractedField } from '../types';
import { EvidenceLink } from './EvidenceLink';
import { FieldReviewDialog } from './FieldReviewDialog';

function FieldRow({
  documentId,
  versionId,
  field,
  canReview,
  onReview,
}: {
  documentId: string;
  versionId: string;
  field: ExtractedField;
  canReview: boolean;
  onReview: () => void;
}) {
  const { t } = useTranslation();
  const memberName = useMemberNames();
  const fieldLabel = useFieldLabel();
  const reviewed = isHumanReviewed(field.reviewStatus);
  const showsHuman = field.reviewStatus === FieldReviewStatus.Corrected;

  return (
    <li className="grid gap-3 py-4 first:pt-0 last:pb-0 md:grid-cols-[12rem_1fr_auto]">
      <div>
        <p className="text-sm font-semibold">{fieldLabel(field.fieldKey)}</p>
        <div className="mt-1 flex flex-wrap gap-1">
          <Badge tone={reviewStatusTone(field.reviewStatus)}>
            {t(`enums.FieldReviewStatus.${enumName(FieldReviewStatus, field.reviewStatus)}`)}
          </Badge>
          {field.quality != null && !reviewed && (
            <Badge tone="outline">
              {t('fields.quality', {
                quality: t(`enums.ExtractionQuality.${enumName(ExtractionQuality, field.quality)}`),
              })}
            </Badge>
          )}
        </div>
      </div>
      <div className="min-w-0 space-y-2">
        {field.reviewStatus === FieldReviewStatus.NotFound ? (
          <p className="text-sm text-muted">{t('fields.notFound')}</p>
        ) : (
          <>
            <p className="flex items-start gap-2 text-sm">
              {reviewed ? (
                <UserCheck
                  className="mt-0.5 size-4 shrink-0 text-success"
                  aria-label={t('fields.humanValue')}
                />
              ) : (
                <Bot className="mt-0.5 size-4 shrink-0 text-warning" aria-label={t('fields.aiValue')} />
              )}
              <span className="font-medium whitespace-pre-wrap">
                {field.reviewStatus === FieldReviewStatus.Rejected
                  ? t('fields.rejectedValue')
                  : (field.effectiveValue ?? t('fields.noValue'))}
              </span>
            </p>
            {showsHuman && field.aiValue && (
              <p className="text-xs text-muted">{t('fields.aiWas', { value: field.aiValue })}</p>
            )}
            {!reviewed && <p className="text-xs text-warning">{t('fields.unverified')}</p>}
            {field.aiChangedSinceReview && (
              <p className="flex items-center gap-1.5 text-xs text-warning">
                <AlertTriangle className="size-3.5" /> {t('fields.aiChanged')}
              </p>
            )}
            <EvidenceLink
              documentId={documentId}
              versionId={versionId}
              quote={field.aiEvidence}
              page={field.pageNumber}
            />
            {reviewed && (
              <p className="text-xs text-subtle">
                {t('fields.reviewedBy', {
                  name: memberName(field.reviewedByUserId) ?? t('common.someone'),
                  date: formatDateTime(field.reviewedAt),
                })}
                {field.reviewNote && ` · ${field.reviewNote}`}
              </p>
            )}
          </>
        )}
      </div>
      {canReview && (
        <Button variant={reviewed ? 'ghost' : 'secondary'} size="sm" className="h-fit" onClick={onReview}>
          {reviewed ? t('fields.reviewAgain') : t('fields.review')}
        </Button>
      )}
    </li>
  );
}

/**
 * The fields the model read from the current version, grouped as in a contract. AI values are marked unverified
 * until a person confirms or corrects them; each links to its evidence in the viewer.
 */
export function FieldsPanel({ documentId }: { documentId: string }) {
  const { t } = useTranslation();
  const extraction = useExtraction(documentId);
  const canReview = useWorkspacePermissions().has(ExtractionPermissions.Review);
  const [reviewing, setReviewing] = useState<ExtractedField | null>(null);
  const fieldLabel = useFieldLabel();

  if (extraction.isPending) return <Skeleton className="h-96" />;
  if (extraction.isError) return <ErrorState error={extraction.error} onRetry={() => extraction.refetch()} />;

  const { fields, clauses, documentVersionId, versionNumber, schemaVersion } = extraction.data;
  if (fields.length === 0 && clauses.length === 0)
    return (
      <EmptyState icon={<ClipboardList />} title={t('fields.empty')} description={t('fields.emptyText')} />
    );

  const progress = reviewProgress(fields);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-wrap items-center gap-4 pt-5">
          <div className="min-w-48 flex-1 space-y-1.5">
            <p className="text-sm font-medium">{t('fields.progress', progress)}</p>
            <ProgressBar value={progress.reviewed} max={Math.max(progress.total, 1)} />
          </div>
          <p className="text-xs text-subtle">
            {t('fields.source', { version: versionNumber, schema: schemaVersion })}
          </p>
        </CardContent>
      </Card>

      {groupFields(fields).map((group) => (
        <Card key={group.key}>
          <CardHeader title={t(`fields.groups.${group.key}`)} />
          <CardContent>
            <ul className="divide-y divide-border">
              {group.fields.map((field) => (
                <FieldRow
                  key={field.id}
                  documentId={documentId}
                  versionId={documentVersionId}
                  field={field}
                  canReview={canReview}
                  onReview={() => setReviewing(field)}
                />
              ))}
            </ul>
          </CardContent>
        </Card>
      ))}

      {clauses.length > 0 && (
        <Card>
          <CardHeader title={t('fields.clauses')} description={t('fields.clausesText')} />
          <CardContent>
            <ul className="space-y-3">
              {clauses.map((clause) => (
                <li key={clause.id} className="space-y-1.5">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                    <Badge tone="info">
                      {t(`enums.ClauseType.${enumName(ClauseType, clause.clauseType)}`)}
                    </Badge>
                    {clause.heading}
                  </p>
                  <EvidenceLink
                    documentId={documentId}
                    versionId={documentVersionId}
                    quote={clause.excerpt}
                    page={clause.pageNumber}
                  />
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {reviewing && (
        <FieldReviewDialog
          documentId={documentId}
          field={reviewing}
          label={fieldLabel(reviewing.fieldKey)}
          onClose={() => setReviewing(null)}
        />
      )}
    </div>
  );
}
