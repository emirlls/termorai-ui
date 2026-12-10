import { useQuery } from '@tanstack/react-query';
import { useTenantId } from '@/features/workspaces/queries';
import { administrationApi } from './api';

/** AiUsageConstants in Domain.Shared. */
export const USAGE_DAYS = [7, 30, 90] as const;

export const useProcessingHealth = () => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['administration', tenantId, 'processing-health'],
    queryFn: () => administrationApi.processingHealth(tenantId),
  });
};

export const useModelProfile = () => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['administration', tenantId, 'model-profile'],
    queryFn: () => administrationApi.modelProfile(tenantId),
  });
};

export const useAiUsage = (days: number) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['administration', tenantId, 'ai-usage', days],
    queryFn: () => administrationApi.aiUsage(tenantId, days),
  });
};
