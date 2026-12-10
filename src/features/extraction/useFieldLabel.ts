import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { FIELD_GROUPS } from './model/fields';

type FieldKey = (typeof FIELD_GROUPS)[number]['fields'][number];
const knownKeys = new Set<string>(FIELD_GROUPS.flatMap((group) => group.fields));
const isKnown = (key: string): key is FieldKey => knownKeys.has(key);

/** The label of a contract field key; a key of a newer schema shows as it is. */
export const useFieldLabel = () => {
  const { t } = useTranslation();
  return useCallback(
    (key: string | null | undefined) => (key ? (isKnown(key) ? t(`fieldKeys.${key}`) : key) : ''),
    [t],
  );
};
