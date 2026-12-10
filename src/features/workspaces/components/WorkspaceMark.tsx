import { colorFromString, initials, readableTextColor } from '@/shared/lib/color';
import { cn } from '@/shared/lib/cn';

/** A square with the workspace's initials on a colour taken from its id (stable across renames). */
export const WorkspaceMark = ({
  tenantId,
  name,
  size = 'sm',
}: {
  tenantId: string;
  name: string;
  size?: 'xs' | 'sm';
}) => {
  const background = colorFromString(tenantId);
  return (
    <span
      className={cn(
        'grid shrink-0 place-items-center rounded-lg font-semibold',
        size === 'xs' ? 'size-5 text-[9px]' : 'size-8 text-xs',
      )}
      style={{ background, color: readableTextColor(background) }}
      aria-hidden="true"
    >
      {initials(name.replace(/^#/, ''))}
    </span>
  );
};
