import { TERMORAI, api } from '@/shared/api/http';
import type { AiUsage, ModelProfile, ProcessingHealth } from './types';

const BASE = `${TERMORAI}/administration`;

export const administrationApi = {
  processingHealth: (tenantId: string) =>
    api.get<ProcessingHealth>(`${BASE}/processing-health`, { tenantId }),
  modelProfile: (tenantId: string) => api.get<ModelProfile>(`${BASE}/model-profile`, { tenantId }),
  aiUsage: (tenantId: string, days: number) =>
    api.get<AiUsage>(`${BASE}/ai-usage`, { tenantId, params: { days } }),
};
