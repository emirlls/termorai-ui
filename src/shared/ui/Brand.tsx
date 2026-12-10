import { Link } from 'react-router';
import { paths } from '@/shared/config/paths';
import { cn } from '@/shared/lib/cn';

export const Brand = ({
  className,
  compact,
  onClick,
}: {
  className?: string;
  compact?: boolean;
  onClick?: () => void;
}) => (
  <Link to={paths.home} onClick={onClick} className={cn('flex items-center gap-2.5', className)}>
    <img src="/favicon.svg" alt="" className="size-8" />
    {!compact && <span className="font-display text-[1.35rem] font-semibold">Termorai</span>}
  </Link>
);
