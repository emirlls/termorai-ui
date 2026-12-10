import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useWorkspacePermissions } from '@/features/auth/queries';
import { CollectionKind, CollectionVisibility, ContractCategory } from '@/shared/domain/enums';
import { CollectionPermissions } from '@/shared/domain/permissions';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Input, Select, Textarea } from '@/shared/ui/Form';
import { Switch } from '@/shared/ui/Switch';
import { COLLECTION_DESCRIPTION_MAX, COLLECTION_NAME_MAX } from '../model/limits';
import { useSaveCollection } from '../queries';
import type { Collection } from '../types';

/** Creates a collection, or edits one when `collection` is given. */
export function CollectionFormDialog({
  collection,
  onClose,
}: {
  collection?: Collection;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const save = useSaveCollection();
  const [name, setName] = useState(collection?.name ?? '');
  const [description, setDescription] = useState(collection?.description ?? '');
  const [category, setCategory] = useState<ContractCategory>(collection?.category ?? ContractCategory.Other);
  const [requiresReview, setRequiresReview] = useState(collection?.requiresReview ?? false);
  const [kind, setKind] = useState<CollectionKind>(collection?.kind ?? CollectionKind.Contracts);
  // Restricted unless chosen: a collection never opens to every member by default.
  const [visibility, setVisibility] = useState<CollectionVisibility>(
    collection?.visibility ?? CollectionVisibility.Restricted,
  );
  const canManageAccess = useWorkspacePermissions().has(CollectionPermissions.ManageAccess);

  return (
    <Dialog open onOpenChange={(open) => !open && !save.isPending && onClose()}>
      <DialogContent
        title={collection ? t('collections.editTitle') : t('collections.createTitle')}
        description={t('collections.formText')}
        dismissible={!save.isPending}
        closeLabel={t('common.close')}
        footer={
          <>
            <Button variant="ghost" onClick={onClose} disabled={save.isPending}>
              {t('common.cancel')}
            </Button>
            <Button
              disabled={!name.trim()}
              loading={save.isPending}
              onClick={() =>
                save.mutate(
                  {
                    id: collection?.id,
                    input: {
                      name: name.trim(),
                      description: description.trim() || null,
                      category,
                      requiresReview,
                      kind,
                      visibility,
                    },
                  },
                  { onSuccess: onClose },
                )
              }
            >
              {collection ? t('common.saveChanges') : t('collections.create')}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
            <Field label={t('collections.name')}>
              <Input value={name} maxLength={COLLECTION_NAME_MAX} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label={t('collections.category')}>
              <Select
                value={category}
                onChange={(e) => setCategory(Number(e.target.value) as ContractCategory)}
              >
                {enumValues(ContractCategory).map((value) => (
                  <option key={value} value={value}>
                    {t(`enums.ContractCategory.${enumName(ContractCategory, value)}`)}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field
            label={t('collections.kind')}
            hint={
              collection
                ? t('collections.kindFixed')
                : t(`collections.kindHint.${enumName(CollectionKind, kind)}`)
            }
          >
            <Select
              value={kind}
              disabled={!!collection}
              onChange={(e) => setKind(Number(e.target.value) as CollectionKind)}
            >
              {enumValues(CollectionKind).map((value) => (
                <option key={value} value={value}>
                  {t(`enums.CollectionKind.${enumName(CollectionKind, value)}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('collections.description')} optional optionalLabel={t('common.optional')}>
            <Textarea
              rows={3}
              maxLength={COLLECTION_DESCRIPTION_MAX}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <Switch
            checked={requiresReview}
            onCheckedChange={setRequiresReview}
            label={t('collections.requiresReview')}
            description={t('collections.requiresReviewHint')}
          />
          <Switch
            checked={visibility === CollectionVisibility.AllMembers}
            disabled={!canManageAccess}
            onCheckedChange={(open) =>
              setVisibility(open ? CollectionVisibility.AllMembers : CollectionVisibility.Restricted)
            }
            label={t('collections.openToAll')}
            description={t('collections.openToAllHint')}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
