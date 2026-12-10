import { Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/** Findings are prompts for a review, not legal conclusions; the page says so where they are listed. */
export function RiskDisclaimer() {
  const { t } = useTranslation();
  return (
    <p className="flex items-start gap-2 rounded-xl border border-info/25 bg-info-soft px-3 py-2 text-sm text-info">
      <Info className="mt-0.5 size-4 shrink-0" />
      {t('findings.disclaimer')}
    </p>
  );
}
