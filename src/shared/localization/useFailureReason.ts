import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { localizationApi } from './api';
import { failureReason } from './failureReason';
import { serverText } from './serverText';

/** The API's own texts (error codes, risk messages, processing warnings) in the current language. */
const useServerTexts = () => {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;
  return useQuery({
    queryKey: ['server-texts', language],
    queryFn: () => localizationApi.getTexts(language),
    staleTime: Infinity,
    gcTime: Infinity,
  }).data;
};

/** Turns a failure code of a background job into the sentence the API has for it, in the current language. */
export const useFailureReason = () => {
  const { t } = useTranslation();
  const texts = useServerTexts();
  return useCallback(
    (code: string | null | undefined) =>
      failureReason(code, texts, (unknown) => t('errors.failedWithCode', { code: unknown })),
    [texts, t],
  );
};

/**
 * Reads a server text by key with its arguments, e.g. a risk finding's message or a processing warning; `fallback`
 * is shown while the texts load or when the server has none.
 */
export const useServerText = () => {
  const texts = useServerTexts();
  return useCallback(
    (key: string, fallback: string, args?: Readonly<Record<string, string>>) =>
      serverText(key, texts, args) ?? fallback,
    [texts],
  );
};
