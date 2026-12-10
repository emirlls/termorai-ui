import { colorFromString, initials, readableTextColor } from '@/shared/lib/color';
import { cn } from '@/shared/lib/cn';

const sizes = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-14 text-lg',
};

/** A person's initials on a colour taken from their name (Termorai keeps no profile photos). */
export const Avatar = ({
  name,
  size = 'md',
  className,
}: {
  name: string;
  size?: keyof typeof sizes;
  className?: string;
}) => {
  const background = colorFromString(name);
  return (
    <span
      className={cn(
        'relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold',
        sizes[size],
        className,
      )}
      style={{ background, color: readableTextColor(background) }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
};
