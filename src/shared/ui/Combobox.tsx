import * as Popover from '@radix-ui/react-popover';
import { Check, ChevronDown, Search } from 'lucide-react';
import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { matchesQuery } from '@/shared/lib/textMatch';
import { controlBase } from './Form';

export interface ComboboxOption {
  value: string;
  label: string;
  /** Extra text matched by the search but not shown, such as an e-mail address. */
  keywords?: string;
}

interface ComboboxProps {
  value: string;
  onChange: (value: string) => void;
  options: ComboboxOption[];
  /** Label of the empty choice ("all", "nobody", "pick one"); omitted when a value is required. */
  emptyLabel?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
}

/** A select whose list can be filtered by typing, for lists too long to scroll through. */
export function Combobox({
  value,
  onChange,
  options,
  emptyLabel,
  disabled,
  className,
  id,
  'aria-label': ariaLabel,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}: ComboboxProps) {
  const { t } = useTranslation();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const all = useMemo(
    () => (emptyLabel === undefined ? options : [{ value: '', label: emptyLabel }, ...options]),
    [options, emptyLabel],
  );
  const shown = useMemo(
    () =>
      query.trim()
        ? all.filter((option) => option.value && matchesQuery(query, option.label, option.keywords))
        : all,
    [all, query],
  );
  const selected = all.find((option) => option.value === value);

  const openChange = (next: boolean) => {
    setOpen(next);
    if (next) {
      setQuery('');
      setActive(
        Math.max(
          0,
          all.findIndex((option) => option.value === value),
        ),
      );
    }
  };
  const choose = (option: ComboboxOption) => {
    onChange(option.value);
    setOpen(false);
  };
  const move = (index: number) => {
    setActive(index);
    listRef.current?.children[index]?.scrollIntoView({ block: 'nearest' });
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      move(Math.min(shown.length - 1, active + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      move(Math.max(0, active - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const option = shown[active];
      if (option) choose(option);
    }
  };

  return (
    <Popover.Root open={open} onOpenChange={openChange}>
      <Popover.Trigger asChild disabled={disabled}>
        <button
          type="button"
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-label={ariaLabel}
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          className={cn(controlBase, 'flex h-10 items-center gap-2 pr-3 pl-3.5 text-left', className)}
        >
          <span className={cn('min-w-0 flex-1 truncate', !selected?.value && 'text-muted')}>
            {selected?.label ?? emptyLabel ?? ''}
          </span>
          <ChevronDown className="size-4 shrink-0 text-subtle" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          className="z-50 w-[max(var(--radix-popover-trigger-width),16rem)] max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-surface p-1 shadow-pop data-[state=open]:animate-fade-in"
        >
          <div className="relative mb-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-subtle" />
            <input
              autoFocus
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              placeholder={t('common.searchList')}
              aria-label={t('common.searchList')}
              aria-controls={listId}
              aria-activedescendant={shown[active] ? `${listId}-${active}` : undefined}
              className="h-9 w-full rounded-lg bg-surface-2 pr-2.5 pl-8 text-sm outline-none placeholder:text-subtle focus:ring-2 focus:ring-primary-soft"
            />
          </div>
          <ul ref={listRef} id={listId} role="listbox" className="max-h-64 overflow-y-auto">
            {shown.length === 0 ? (
              <li className="px-2.5 py-2 text-sm text-muted">{t('common.noMatches')}</li>
            ) : (
              shown.map((option, index) => (
                <li
                  key={option.value || '__empty'}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={option.value === value}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => choose(option)}
                  className={cn(
                    'flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-sm',
                    index === active && 'bg-surface-2',
                    !option.value && 'text-muted',
                  )}
                >
                  <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  {option.value === value && <Check className="size-4 shrink-0 text-primary" />}
                </li>
              ))
            )}
          </ul>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
