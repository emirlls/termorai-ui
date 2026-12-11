import { Building2, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Input, Textarea } from '@/shared/ui/Form';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { DEPARTMENT_DESCRIPTION_MAX, DEPARTMENT_NAME_MAX } from '../limits';
import { useCreateDepartment, useDeleteDepartment, useDepartments, useUpdateDepartment } from '../queries';
import type { Department } from '../types';

function DepartmentDialog({ department, onClose }: { department?: Department; onClose: () => void }) {
  const { t } = useTranslation();
  const create = useCreateDepartment();
  const update = useUpdateDepartment();
  const [name, setName] = useState(department?.name ?? '');
  const [description, setDescription] = useState(department?.description ?? '');
  const pending = create.isPending || update.isPending;
  const trimmed = name.trim();

  const save = () => {
    const input = { name: trimmed, description: description.trim() || null };
    if (department) update.mutate({ id: department.id, input }, { onSuccess: onClose });
    else create.mutate(input, { onSuccess: onClose });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent
        title={department ? t('departments.editTitle') : t('departments.addTitle')}
        description={t('departments.dialogText')}
        dismissible={!pending}
        closeLabel={t('common.close')}
        footer={
          <>
            <Button variant="ghost" onClick={onClose} disabled={pending}>
              {t('common.cancel')}
            </Button>
            <Button loading={pending} disabled={!trimmed} onClick={save}>
              {department ? t('common.saveChanges') : t('departments.add')}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label={t('departments.name')}>
            <Input
              value={name}
              maxLength={DEPARTMENT_NAME_MAX}
              placeholder={t('departments.namePlaceholder')}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <Field label={t('departments.description')} optional optionalLabel={t('common.optional')}>
            <Textarea
              rows={3}
              value={description}
              maxLength={DEPARTMENT_DESCRIPTION_MAX}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** The workspace's departments: members and contracts are assigned to them, their managers own the obligations. */
export function DepartmentsCard({ canManage }: { canManage: boolean }) {
  const { t } = useTranslation();
  const departments = useDepartments();
  const remove = useDeleteDepartment();
  const confirm = useConfirm();
  const [editing, setEditing] = useState<Department | 'new' | null>(null);

  return (
    <Card>
      <CardHeader
        icon={<Building2 />}
        title={t('departments.title')}
        description={t('departments.subtitle')}
        actions={
          canManage && (
            <Button size="sm" onClick={() => setEditing('new')}>
              <Plus /> {t('departments.add')}
            </Button>
          )
        }
      />
      <CardContent>
        {departments.isPending ? (
          <Skeleton className="h-16" />
        ) : departments.isError ? (
          <ErrorState error={departments.error} onRetry={() => departments.refetch()} />
        ) : departments.data.length === 0 ? (
          <p className="text-sm text-muted">{t('departments.empty')}</p>
        ) : (
          <ul className="divide-y divide-border">
            {departments.data.map((department) => (
              <li key={department.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{department.name}</p>
                  <p className="truncate text-xs text-muted">
                    {t('departments.counts', {
                      members: department.memberCount,
                      documents: department.documentCount,
                    })}
                    {department.description && <> · {department.description}</>}
                  </p>
                </div>
                {canManage && (
                  <>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={t('common.edit')}
                      onClick={() => setEditing(department)}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      variant="danger-ghost"
                      size="icon-sm"
                      aria-label={t('departments.delete')}
                      loading={remove.isPending}
                      onClick={async () => {
                        const ok = await confirm({
                          title: t('departments.deleteTitle'),
                          description: t('departments.deleteText', { name: department.name }),
                          confirmLabel: t('departments.delete'),
                          tone: 'danger',
                        });
                        if (ok) remove.mutate(department.id);
                      }}
                    >
                      <Trash2 />
                    </Button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      {editing && (
        <DepartmentDialog
          department={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </Card>
  );
}
