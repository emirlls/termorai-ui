import { api } from '@/shared/api/http';

/** The API's own localization resource; its texts include the error codes' messages. */
const RESOURCE = 'Termorai';

interface ApplicationLocalization {
  resources: Record<string, { texts: Record<string, string> } | undefined>;
}

export const localizationApi = {
  getTexts: async (cultureName: string) => {
    const localization = await api.get<ApplicationLocalization>('/api/abp/application-localization', {
      params: { cultureName, onlyDynamics: false },
    });
    return localization.resources[RESOURCE]?.texts ?? {};
  },
};
