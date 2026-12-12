import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { Combobox } from '@/shared/ui/Combobox';
import { useDepartments } from '../queries';

/** A department, or none; the empty option is labelled by the caller (no department / all departments). */
export function DepartmentSelect({
  value,
  onChange,
  emptyLabel,
  disabled,
  className,
  id,
}: {
  value: string | null;
  onChange: (departmentId: string | null) => void;
  emptyLabel?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
}) {
  const { t } = useTranslation();
  const departments = useDepartments();
  return (
    <Combobox
      id={id}
      aria-label={t('departments.department')}
      className={cn('w-auto min-w-44', className)}
      value={value ?? ''}
      disabled={disabled || departments.isPending}
      onChange={(departmentId) => onChange(departmentId || null)}
      emptyLabel={emptyLabel ?? t('departments.none')}
      options={(departments.data ?? []).map((department) => ({
        value: department.id,
        label: department.name,
      }))}
    />
  );
}
