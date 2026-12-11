import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useTenantId } from '@/features/workspaces/queries';
import { holidayApi } from './api';

export const holidayKeys = {
  all: (tenantId: string) => ['workspace', tenantId, 'holidays'] as const,
  year: (tenantId: string, year: number) => ['workspace', tenantId, 'holidays', year] as const,
};

export const useHolidays = (year: number) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: holidayKeys.year(tenantId, year),
    queryFn: () => holidayApi.list(tenantId, year),
    placeholderData: keepPreviousData,
  });
};

/** Holidays move obligations kept to business days, so their lists are refreshed too. */
const useHolidayMutation = <T>(
  mutationFn: (tenantId: string, input: T) => Promise<unknown>,
  message: string,
) => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => mutationFn(tenantId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: holidayKeys.all(tenantId) });
      void queryClient.invalidateQueries({ queryKey: ['obligations', tenantId] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard', tenantId] });
    },
    meta: { successMessage: message },
  });
};

export const useCreateHoliday = () => {
  const { t } = useTranslation();
  return useHolidayMutation(
    (tenantId, input: { date: string; name: string }) => holidayApi.create(tenantId, input),
    t('holidays.created'),
  );
};

export const useDeleteHoliday = () => {
  const { t } = useTranslation();
  return useHolidayMutation((tenantId, id: string) => holidayApi.remove(tenantId, id), t('holidays.deleted'));
};

export const useAddNationalHolidays = () => {
  const { t } = useTranslation();
  return useHolidayMutation(
    (tenantId, year: number) => holidayApi.addNational(tenantId, year),
    t('holidays.nationalAdded'),
  );
};
