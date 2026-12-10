import { Lock, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CollectionKind, CollectionVisibility, ContractCategory } from '@/shared/domain/enums';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import type { Collection } from '../types';

/** Category, kind, who may read it, review and archive state of a collection, as badges. */
export function CollectionBadges({ collection }: { collection: Collection }) {
  const { t } = useTranslation();
  const openToAll = collection.visibility === CollectionVisibility.AllMembers;

  return (
    <>
      {collection.kind === CollectionKind.General ? (
        <Badge tone="info">{t('enums.CollectionKind.General')}</Badge>
      ) : (
        <Badge tone="outline">
          {t(`enums.ContractCategory.${enumName(ContractCategory, collection.category)}`)}
        </Badge>
      )}
      <Badge tone={openToAll ? 'success' : 'neutral'}>
        {openToAll ? <Users /> : <Lock />}
        {t(`enums.CollectionVisibility.${enumName(CollectionVisibility, collection.visibility)}`)}
      </Badge>
      {collection.requiresReview && <Badge tone="accent">{t('collections.reviewed')}</Badge>}
      {collection.isArchived && <Badge>{t('collections.archivedBadge')}</Badge>}
    </>
  );
}
