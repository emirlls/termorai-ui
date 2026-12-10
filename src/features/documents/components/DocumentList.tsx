import { FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCollectionNames } from '@/features/collections/queries';
import { paths } from '@/shared/config/paths';
import { formatDate } from '@/shared/lib/datetime';
import { ListCard, ListRowLink } from '@/shared/ui/ListCard';
import type { ContractDocument } from '../types';
import { DocumentStatusBadge } from './DocumentStatusBadge';

export function DocumentList({
  documents,
  showCollection = true,
}: {
  documents: ContractDocument[];
  showCollection?: boolean;
}) {
  const { t } = useTranslation();
  const collectionNames = useCollectionNames();
  return (
    <ListCard>
      {documents.map((document) => (
        <ListRowLink key={document.id} to={paths.document(document.id)}>
          <div className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary [&_svg]:size-4">
              <FileText />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{document.title}</p>
              <p className="truncate text-xs text-muted">
                {[
                  showCollection && collectionNames.get(document.collectionId),
                  t('documents.versionCount', { count: document.versionCount }),
                  formatDate(document.lastModificationTime ?? document.creationTime),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            <DocumentStatusBadge status={document.status} />
          </div>
        </ListRowLink>
      ))}
    </ListCard>
  );
}
