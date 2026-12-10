import { Pencil, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useWorkspacePermissions } from '@/features/auth/queries';
import { RiskRuleType } from '@/shared/domain/enums';
import { RiskPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { ListCard, ListRow } from '@/shared/ui/ListCard';
import { ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { RuleEditDialog } from '../components/RuleEditDialog';
import { SeverityBadge } from '../components/SeverityBadge';
import { usesThreshold } from '../model/risk';
import { useRiskRules } from '../queries';
import type { RiskRule } from '../types';

/** The workspace's deterministic rules: what they look for, how severe a match is, and their parameters. */
export default function RulesPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('rules.title'));
  const rules = useRiskRules();
  const canManage = useWorkspacePermissions().has(RiskPermissions.ManageRules);
  const [editing, setEditing] = useState<RiskRule | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader icon={<SlidersHorizontal />} title={t('rules.title')} description={t('rules.subtitle')} />
      <p className="text-sm text-muted">{t('rules.reevaluationNote')}</p>
      {rules.isPending ? (
        <Skeleton className="h-96" />
      ) : rules.isError ? (
        <ErrorState error={rules.error} onRetry={() => rules.refetch()} />
      ) : (
        <ListCard>
          {rules.data.map((rule) => (
            <ListRow key={rule.id} className="flex-wrap">
              <div className="min-w-0 flex-1 space-y-1">
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  {rule.name}
                  <SeverityBadge severity={rule.severity} />
                  {!rule.isEnabled && <Badge tone="outline">{t('rules.disabled')}</Badge>}
                </p>
                <p className="text-sm text-muted">
                  {rule.description ?? t(`enums.RiskRuleType.${enumName(RiskRuleType, rule.ruleType)}`)}
                </p>
                <p className="text-xs text-subtle">
                  {[
                    t('rules.version', { version: rule.version }),
                    usesThreshold(rule.ruleType) &&
                      rule.thresholdDays != null &&
                      t('rules.thresholdValue', { days: rule.thresholdDays }),
                    rule.extraKeywords.length > 0 &&
                      t('rules.keywordCount', { count: rule.extraKeywords.length }),
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
              {canManage && (
                <Button variant="ghost" size="sm" onClick={() => setEditing(rule)}>
                  <Pencil /> {t('common.edit')}
                </Button>
              )}
            </ListRow>
          ))}
        </ListCard>
      )}
      {editing && <RuleEditDialog rule={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
