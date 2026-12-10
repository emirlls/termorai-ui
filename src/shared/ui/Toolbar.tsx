import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

/** The filter row above a list: search, filters and scope switches on one raised strip that wraps on phones. */
export const Toolbar = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div
    className={cn(
      'mb-4 flex flex-col gap-2 rounded-[1.25rem] border border-border bg-surface p-2 shadow-card sm:flex-row sm:flex-wrap sm:items-center',
      className,
    )}
  >
    {children}
  </div>
);
