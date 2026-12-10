import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import { cn } from '@/shared/lib/cn';
import { Card } from './Card';

/** A card holding a divided list; the rows are `ListRow` or `ListRowLink`. */
export const ListCard = ({ children, className }: { children: ReactNode; className?: string }) => (
  <Card className={cn('overflow-hidden', className)}>
    <ul className="divide-y divide-border">{children}</ul>
  </Card>
);

const rowLayout = 'flex items-center gap-4 px-4 py-4 sm:px-5';

/** A static row, for rows whose actions live inside them (menus, buttons). */
export const ListRow = ({ children, className }: { children: ReactNode; className?: string }) => (
  <li className={cn(rowLayout, className)}>{children}</li>
);

/** A whole-row link: the row lights up on hover and a chevron slides in to show it opens. */
export const ListRowLink = ({ children, className, ...props }: LinkProps & { children: ReactNode }) => (
  <li>
    <Link
      className={cn(
        rowLayout,
        'group transition-colors hover:bg-surface-2/70 focus-visible:bg-surface-2/70',
        className,
      )}
      {...props}
    >
      <div className="min-w-0 flex-1">{children}</div>
      <ChevronRight
        className="size-4 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
        aria-hidden="true"
      />
    </Link>
  </li>
);

/** Leading square for a row: an icon or initials on a soft tile. */
export const RowTile = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span
    className={cn(
      'grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft font-display text-sm font-semibold text-primary [&_svg]:size-5',
      className,
    )}
    aria-hidden="true"
  >
    {children}
  </span>
);
