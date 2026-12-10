import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound } from 'lucide-react';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { useChangePassword } from '@/features/auth/queries';
import { passwordSchema } from '@/features/auth/validation';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Field } from '@/shared/ui/Form';

export function ChangePasswordCard({ className }: { className?: string }) {
  const { t } = useTranslation();
  const change = useChangePassword();

  const schema = useMemo(
    () =>
      z
        .object({
          currentPassword: z.string().min(1, t('validation.required')),
          newPassword: passwordSchema(t),
          confirmPassword: z.string(),
        })
        .refine((v) => v.newPassword === v.confirmPassword, {
          path: ['confirmPassword'],
          message: t('validation.passwordsMismatch'),
        }),
    [t],
  );
  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  return (
    <Card className={className}>
      <CardHeader icon={<KeyRound />} title={t('account.password.title')} />
      <CardContent>
        <form
          noValidate
          className="space-y-4"
          onSubmit={handleSubmit(({ currentPassword, newPassword }) =>
            change.mutate({ currentPassword, newPassword }, { onSuccess: () => reset() }),
          )}
        >
          <Field label={t('account.password.current')} error={errors.currentPassword?.message}>
            <PasswordInput autoComplete="current-password" {...register('currentPassword')} />
          </Field>
          <Field
            label={t('account.password.new')}
            error={errors.newPassword?.message}
            hint={t('auth.passwordHint')}
          >
            <PasswordInput autoComplete="new-password" {...register('newPassword')} />
          </Field>
          <Field label={t('auth.confirmPassword')} error={errors.confirmPassword?.message}>
            <PasswordInput autoComplete="new-password" {...register('confirmPassword')} />
          </Field>
          <div className="flex justify-end">
            <Button type="submit" loading={change.isPending}>
              {t('account.password.submit')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
