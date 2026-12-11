import { useTranslation } from 'react-i18next';
import { ObligationCategory, ObligationPriority, ResponsibleParty } from '@/shared/domain/enums';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Field, Select } from '@/shared/ui/Form';
import type { ObligationClassification } from '../types';

/** Category, priority and the side that must act: the same three choices for obligations and suggestions. */
export function ClassificationFields({
  value,
  onChange,
}: {
  value: ObligationClassification;
  onChange: (next: ObligationClassification) => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Field label={t('obligations.category')}>
        <Select
          value={value.category}
          onChange={(e) => onChange({ ...value, category: Number(e.target.value) as ObligationCategory })}
        >
          {enumValues(ObligationCategory).map((category) => (
            <option key={category} value={category}>
              {t(`enums.ObligationCategory.${enumName(ObligationCategory, category)}`)}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={t('obligations.priority')}>
        <Select
          value={value.priority}
          onChange={(e) => onChange({ ...value, priority: Number(e.target.value) as ObligationPriority })}
        >
          {enumValues(ObligationPriority).map((priority) => (
            <option key={priority} value={priority}>
              {t(`enums.ObligationPriority.${enumName(ObligationPriority, priority)}`)}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={t('obligations.responsibleParty')}>
        <Select
          value={value.responsibleParty}
          onChange={(e) =>
            onChange({ ...value, responsibleParty: Number(e.target.value) as ResponsibleParty })
          }
        >
          {enumValues(ResponsibleParty).map((party) => (
            <option key={party} value={party}>
              {t(`enums.ResponsibleParty.${enumName(ResponsibleParty, party)}`)}
            </option>
          ))}
        </Select>
      </Field>
    </div>
  );
}
