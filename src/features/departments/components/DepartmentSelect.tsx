import { useTranslation } from 'react-i18next';
import { Select } from '@/shared/ui/Form';
import { cn } from '@/shared/lib/cn';
import { useDepartments } from '../queries';

/** A department, or none; the empty option is labelled by the caller (no department / all departments). */
export function DepartmentSelect({
  value,
  onChange,
  emptyLabel,
  disabled,
  className,
}: {
  value: string | null;
  onChange: (departmentId: string | null) => void;
  emptyLabel?: string;
  disabled?: boolean;
  className?: string;
}) {
  const { t } = useTranslation();
  const departments = useDepartments();
  return (
    <Select
      aria-label={t('departments.department')}
      className={cn('w-auto', className)}
      value={value ?? ''}
      disabled={disabled || departments.isPending}
      onChange={(e) => onChange(e.target.value || null)}
    >
      <option value="">{emptyLabel ?? t('departments.none')}</option>
      {departments.data?.map((department) => (
        <option key={department.id} value={department.id}>
          {department.name}
        </option>
      ))}
    </Select>
  );
}
