import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RiskSeverity } from '@/shared/domain/enums';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Input, Select, Textarea } from '@/shared/ui/Form';
import { Switch } from '@/shared/ui/Switch';
import { TagInput } from '@/shared/ui/TagInput';
import {
  RULE_DESCRIPTION_MAX,
  RULE_MAX_KEYWORDS,
  RULE_NAME_MAX,
  RULE_THRESHOLD,
  usesKeywords,
  usesThreshold,
} from '../model/risk';
import { useUpdateRiskRule } from '../queries';
import type { RiskRule } from '../types';

/**
 * Edits a rule of the workspace. Each change raises the rule's version; documents are evaluated with it when they
 * are processed or a field is reviewed next, not at once.
 */
export function RuleEditDialog({ rule, onClose }: { rule: RiskRule; onClose: () => void }) {
  const { t } = useTranslation();
  const update = useUpdateRiskRule();
  const [name, setName] = useState(rule.name);
  const [description, setDescription] = useState(rule.description ?? '');
  const [severity, setSeverity] = useState<RiskSeverity>(rule.severity);
  const [isEnabled, setIsEnabled] = useState(rule.isEnabled);
  const [threshold, setThreshold] = useState(rule.thresholdDays?.toString() ?? '');
  const [keywords, setKeywords] = useState(rule.extraKeywords);
  const thresholdValue = threshold === '' ? null : Number(threshold);
  const thresholdInvalid =
    thresholdValue != null &&
    (!Number.isInteger(thresholdValue) ||
      thresholdValue < RULE_THRESHOLD.min ||
      thresholdValue > RULE_THRESHOLD.max);
  const invalid = !name.trim() || thresholdInvalid || keywords.length > RULE_MAX_KEYWORDS;

  return (
    <Dialog open onOpenChange={(open) => !open && !update.isPending && onClose()}>
      <DialogContent
        size="lg"
        title={t('rules.editTitle')}
        description={t('rules.editText')}
        dismissible={!update.isPending}
        closeLabel={t('common.close')}
        footer={
          <>
            <Button variant="ghost" onClick={onClose} disabled={update.isPending}>
              {t('common.cancel')}
            </Button>
            <Button
              disabled={invalid}
              loading={update.isPending}
              onClick={() =>
                update.mutate(
                  {
                    id: rule.id,
                    input: {
                      name: name.trim(),
                      description: description.trim() || null,
                      severity,
                      isEnabled,
                      thresholdDays: usesThreshold(rule.ruleType) ? thresholdValue : rule.thresholdDays,
                      extraKeywords: usesKeywords(rule.ruleType) ? keywords : rule.extraKeywords,
                    },
                  },
                  { onSuccess: onClose },
                )
              }
            >
              {t('common.saveChanges')}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Switch
            checked={isEnabled}
            onCheckedChange={setIsEnabled}
            label={t('rules.enabled')}
            description={t('rules.enabledHint')}
          />
          <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
            <Field label={t('rules.name')} error={!name.trim() ? t('validation.required') : undefined}>
              <Input value={name} maxLength={RULE_NAME_MAX} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label={t('rules.severity')}>
              <Select value={severity} onChange={(e) => setSeverity(Number(e.target.value) as RiskSeverity)}>
                {enumValues(RiskSeverity).map((value) => (
                  <option key={value} value={value}>
                    {t(`enums.RiskSeverity.${enumName(RiskSeverity, value)}`)}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label={t('rules.description')} optional optionalLabel={t('common.optional')}>
            <Textarea
              rows={2}
              maxLength={RULE_DESCRIPTION_MAX}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          {usesThreshold(rule.ruleType) && (
            <Field
              label={t('rules.threshold')}
              hint={t('rules.thresholdHint')}
              error={thresholdInvalid ? t('rules.thresholdRange', RULE_THRESHOLD) : undefined}
            >
              <Input
                type="number"
                inputMode="numeric"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
              />
            </Field>
          )}
          {usesKeywords(rule.ruleType) && (
            <Field
              label={t('rules.keywords')}
              hint={t('rules.keywordsHint', { max: RULE_MAX_KEYWORDS })}
              error={
                keywords.length > RULE_MAX_KEYWORDS
                  ? t('rules.keywordsTooMany', { max: RULE_MAX_KEYWORDS })
                  : undefined
              }
            >
              <TagInput value={keywords} onChange={setKeywords} />
            </Field>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
