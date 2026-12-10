import { X } from 'lucide-react';
import { forwardRef, useState, type KeyboardEvent } from 'react';
import { cn } from '@/shared/lib/cn';

interface TagInputProps {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  id?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
  removeLabel?: (tag: string) => string;
  className?: string;
}

/** Free-text list (skills, tags, locations): Enter or comma adds, Backspace on an empty field removes the last. */
export const TagInput = forwardRef<HTMLInputElement, TagInputProps>(
  ({ value, onChange, placeholder, removeLabel, className, ...aria }, ref) => {
    const [draft, setDraft] = useState('');

    const add = (raw: string) => {
      const tag = raw.trim();
      if (tag && !value.some((v) => v.toLocaleLowerCase('tr') === tag.toLocaleLowerCase('tr'))) {
        onChange([...value, tag]);
      }
      setDraft('');
    };

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter' || event.key === ',') {
        event.preventDefault();
        add(draft);
      } else if (event.key === 'Backspace' && !draft && value.length) {
        onChange(value.slice(0, -1));
      }
    };

    return (
      <div
        className={cn(
          'flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-xl border border-border bg-surface px-2 py-1.5 transition focus-within:border-primary focus-within:ring-4 focus-within:ring-primary-soft',
          aria['aria-invalid'] && 'border-danger',
          className,
        )}
      >
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-lg bg-surface-2 py-0.5 pr-1 pl-2 text-sm"
          >
            {tag}
            <button
              type="button"
              onClick={() => onChange(value.filter((v) => v !== tag))}
              className="grid size-5 place-items-center rounded-md text-subtle hover:bg-surface-3 hover:text-foreground"
              aria-label={removeLabel?.(tag) ?? tag}
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          ref={ref}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => draft && add(draft)}
          placeholder={value.length ? undefined : placeholder}
          className="h-7 min-w-24 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-subtle"
          {...aria}
        />
      </div>
    );
  },
);
TagInput.displayName = 'TagInput';
