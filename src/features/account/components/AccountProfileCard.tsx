import { zodResolver } from '@hookform/resolvers/zod';
import { IdCard } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { useProfile, useUpdateProfile } from '@/features/auth/queries';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Field, Input } from '@/shared/ui/Form';
import { ErrorState, Skeleton } from '@/shared/ui/States';

/** The sign-in identity (ABP account profile): user name, email, name and phone. */
export function AccountProfileCard() {
  const { t } = useTranslation();
  const profile = useProfile();
  const update = useUpdateProfile();

  const schema = useMemo(
    () =>
      z.object({
        userName: z
          .string()
          .trim()
          .min(3, t('validation.minLength', { count: 3 })),
        email: z.email(t('validation.email')),
        name: z
          .string()
          .trim()
          .max(64, t('validation.maxLength', { count: 64 })),
        surname: z
          .string()
          .trim()
          .max(64, t('validation.maxLength', { count: 64 })),
        phoneNumber: z
          .string()
          .trim()
          .max(16, t('validation.maxLength', { count: 16 })),
      }),
    [t],
  );
  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (profile.data) {
      reset({
        userName: profile.data.userName,
        email: profile.data.email,
        name: profile.data.name ?? '',
        surname: profile.data.surname ?? '',
        phoneNumber: profile.data.phoneNumber ?? '',
      });
    }
  }, [profile.data, reset]);

  return (
    <Card>
      <CardHeader
        icon={<IdCard />}
        title={t('account.profile.title')}
        description={t('account.profile.description')}
      />
      <CardContent>
        {profile.isPending ? (
          <Skeleton className="h-48" />
        ) : profile.isError ? (
          <ErrorState error={profile.error} onRetry={() => profile.refetch()} />
        ) : (
          <form
            noValidate
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={handleSubmit((values) =>
              update.mutate({
                ...values,
                name: values.name || null,
                surname: values.surname || null,
                phoneNumber: values.phoneNumber || null,
                concurrencyStamp: profile.data.concurrencyStamp,
              }),
            )}
          >
            <Field label={t('account.profile.name')} error={errors.name?.message}>
              <Input autoComplete="given-name" {...register('name')} />
            </Field>
            <Field label={t('account.profile.surname')} error={errors.surname?.message}>
              <Input autoComplete="family-name" {...register('surname')} />
            </Field>
            <Field label={t('auth.userName')} error={errors.userName?.message}>
              <Input autoComplete="username" {...register('userName')} />
            </Field>
            <Field label={t('auth.email')} error={errors.email?.message}>
              <Input type="email" autoComplete="email" {...register('email')} />
            </Field>
            <Field label={t('account.profile.phone')} error={errors.phoneNumber?.message}>
              <Input type="tel" autoComplete="tel" {...register('phoneNumber')} />
            </Field>
            <div className="flex items-end justify-end sm:col-span-2">
              <Button type="submit" loading={update.isPending} disabled={!isDirty}>
                {t('common.saveChanges')}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
