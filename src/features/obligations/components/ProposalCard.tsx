import {
  AlertTriangle,
  Check,
  CornerDownRight,
  FileText,
  Flag,
  History,
  Pencil,
  Sparkles,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useMemberNames } from '@/features/workspaces/queries';
import { paths } from '@/shared/config/paths';
import {
  ExtractionQuality,
  ObligationAnchor,
  ObligationCategory,
  ObligationOffsetUnit,
  ObligationPriority,
  ObligationProposalStatus,
  ObligationRecurrence,
  ProposalAmbiguity,
} from '@/shared/domain/enums';
import { formatCalendarDate, formatDate } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Badge, type BadgeTone } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent } from '@/shared/ui/Card';
import { splitOffset } from '../model/obligation';
import type { ObligationProposal } from '../types';
import { ApproveProposalDialog, DecideProposalDialog, EditProposalDialog } from './ProposalDialogs';
import { SourceQuote } from './SourceQuote';

const statusTone: Record<ObligationProposalStatus, BadgeTone> = {
  [ObligationProposalStatus.Pending]: 'primary',
  [ObligationProposalStatus.NeedsReview]: 'warning',
  [ObligationProposalStatus.Approved]: 'success',
  [ObligationProposalStatus.Rejected]: 'neutral',
  [ObligationProposalStatus.Superseded]: 'outline',
};

/** The date rule as the contract states it: never a date the AI made up. */
function useRuleText() {
  const { t } = useTranslation();
  return (proposal: ObligationProposal) => {
    if (proposal.fixedDate)
      return t('suggestions.rule.fixed', { date: formatCalendarDate(proposal.fixedDate) });
    if (proposal.offsetValue === null || proposal.offsetUnit === null) return null;
    const { amount, direction } = splitOffset(proposal.offsetValue);
    const unit = t(`obligations.unitShort.${enumName(ObligationOffsetUnit, proposal.offsetUnit)}`);
    if (proposal.anchor !== null && proposal.anchor !== ObligationAnchor.FixedDate)
      return t(`obligations.relative.${direction}`, {
        anchor: t(`obligations.anchorOf.${enumName(ObligationAnchor, proposal.anchor)}`),
        amount,
        unit,
      });
    return proposal.referenceEvent
      ? t(`suggestions.rule.event.${direction}`, { event: proposal.referenceEvent, amount, unit })
      : t(`suggestions.rule.period`, { amount, unit });
  };
}

/**
 * One suggestion with everything a reviewer needs: the contract's sentence and where it is, the date rule, who the
 * contract says must act, and what is unclear. Approving it is the only way it becomes an obligation.
 */
export function ProposalCard({
  proposal,
  canReview,
  canApprove,
  canReadDocument,
  showDocument = false,
}: {
  proposal: ObligationProposal;
  canReview: boolean;
  canApprove: boolean;
  canReadDocument: boolean;
  showDocument?: boolean;
}) {
  const { t } = useTranslation();
  const memberName = useMemberNames();
  const ruleText = useRuleText();
  const [dialog, setDialog] = useState<'approve' | 'edit' | 'flag' | 'reject' | null>(null);
  const open =
    proposal.status === ObligationProposalStatus.Pending ||
    proposal.status === ObligationProposalStatus.NeedsReview;
  const rule = ruleText(proposal);

  return (
    <Card>
      <CardContent className="space-y-3 pt-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={statusTone[proposal.status]}>
            <Sparkles />{' '}
            {t(`enums.ObligationProposalStatus.${enumName(ObligationProposalStatus, proposal.status)}`)}
          </Badge>
          <Badge tone="info">
            {t(`enums.ObligationCategory.${enumName(ObligationCategory, proposal.category)}`)}
          </Badge>
          {proposal.priority === ObligationPriority.High && (
            <Badge tone="danger">{t('enums.ObligationPriority.High')}</Badge>
          )}
          {proposal.recurrence !== ObligationRecurrence.None && (
            <Badge tone="outline">
              {t(`enums.ObligationRecurrence.${enumName(ObligationRecurrence, proposal.recurrence)}`)}
            </Badge>
          )}
          {proposal.isCarriedOver && (
            <Badge tone="outline">
              <History /> {t('suggestions.carriedOver')}
            </Badge>
          )}
          {!proposal.isCurrentVersion && <Badge tone="outline">{t('suggestions.olderVersion')}</Badge>}
          <Badge
            tone={proposal.quality === ExtractionQuality.Low ? 'warning' : 'neutral'}
            className="ml-auto"
          >
            {t('suggestions.confidence', {
              level: t(`enums.ExtractionQuality.${enumName(ExtractionQuality, proposal.quality)}`),
            })}
          </Badge>
        </div>

        <div className="space-y-1">
          <p className="font-medium">{proposal.title}</p>
          {proposal.description && <p className="text-sm text-muted">{proposal.description}</p>}
          <p className="text-xs text-muted">
            {t('suggestions.obligatedParty')}: {proposal.obligatedParty ?? t('suggestions.partyUnknown')}
          </p>
        </div>

        {showDocument &&
          (canReadDocument ? (
            <Link
              to={paths.document(proposal.documentId, 'obligations')}
              className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
            >
              <FileText className="size-4" /> {proposal.documentTitle ?? t('common.untitled')}
            </Link>
          ) : (
            <p className="inline-flex items-center gap-1.5 text-sm text-muted">
              <FileText className="size-4" /> {proposal.documentTitle ?? t('common.untitled')}
            </p>
          ))}

        <SourceQuote
          documentId={proposal.documentId}
          text={proposal.evidence}
          clauseNumber={proposal.clauseNumber}
          pageNumber={proposal.pageNumber}
          canOpen={canReadDocument}
        />

        <p className="text-sm">
          <span className="text-muted">{t('suggestions.dateRule')}:</span>{' '}
          {rule ?? (proposal.ruleText ? `“${proposal.ruleText}”` : t('suggestions.noDate'))}
        </p>

        {proposal.ambiguities.length > 0 && (
          <ul className="space-y-1 rounded-xl bg-warning-soft px-3 py-2 text-xs text-warning">
            {proposal.ambiguities.map((ambiguity) => (
              <li key={ambiguity} className="flex gap-1.5">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                {t(`suggestions.ambiguity.${enumName(ProposalAmbiguity, ambiguity)}`, {
                  event: proposal.referenceEvent ?? '',
                })}
              </li>
            ))}
          </ul>
        )}

        {proposal.reviewedAt && (
          <p className="flex items-start gap-1.5 text-xs text-muted">
            <CornerDownRight className="mt-0.5 size-3.5 shrink-0" />
            <span>
              {t('suggestions.reviewedBy', {
                name: memberName(proposal.reviewedByUserId) ?? t('obligations.someone'),
                date: formatDate(proposal.reviewedAt),
              })}
              {proposal.reviewNote && ` — ${proposal.reviewNote}`}
            </span>
          </p>
        )}

        {proposal.status === ObligationProposalStatus.Approved &&
          proposal.obligationId &&
          canReadDocument && (
            <Link
              to={paths.document(proposal.documentId, 'obligations')}
              className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
            >
              <Check className="size-4" /> {t('suggestions.toObligation')}
            </Link>
          )}

        {open && (canReview || canApprove) && (
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
            {canApprove && (
              <Button size="sm" onClick={() => setDialog('approve')}>
                <Check /> {t('suggestions.approve')}
              </Button>
            )}
            {canReview && (
              <>
                <Button variant="ghost" size="sm" onClick={() => setDialog('edit')}>
                  <Pencil /> {t('common.edit')}
                </Button>
                {proposal.status === ObligationProposalStatus.Pending && (
                  <Button variant="ghost" size="sm" onClick={() => setDialog('flag')}>
                    <Flag /> {t('suggestions.flag')}
                  </Button>
                )}
                <Button
                  variant="danger-ghost"
                  size="sm"
                  className="ml-auto"
                  onClick={() => setDialog('reject')}
                >
                  <X /> {t('suggestions.reject')}
                </Button>
              </>
            )}
          </div>
        )}
      </CardContent>

      {dialog === 'approve' && <ApproveProposalDialog proposal={proposal} onClose={() => setDialog(null)} />}
      {dialog === 'edit' && <EditProposalDialog proposal={proposal} onClose={() => setDialog(null)} />}
      {(dialog === 'flag' || dialog === 'reject') && (
        <DecideProposalDialog proposal={proposal} decision={dialog} onClose={() => setDialog(null)} />
      )}
    </Card>
  );
}
