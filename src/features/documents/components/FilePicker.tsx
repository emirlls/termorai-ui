import { FileUp } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { formatFileSize } from '@/shared/lib/format';

/** A drop zone and file button for one contract file. */
export function FilePicker({
  file,
  accept,
  onChange,
  disabled,
}: {
  file: File | null;
  accept: string[];
  onChange: (file: File | null) => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (!disabled) onChange(e.dataTransfer.files[0] ?? null);
      }}
      className={cn(
        'flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border-strong bg-surface-2/50 px-4 py-8 text-center transition',
        over && 'border-primary bg-primary-soft',
      )}
    >
      <FileUp className="size-7 text-primary" />
      {file ? (
        <p className="text-sm">
          <span className="font-medium">{file.name}</span>{' '}
          <span className="text-muted">({formatFileSize(file.size)})</span>
        </p>
      ) : (
        <p className="text-sm text-muted">{t('upload.dropHint', { formats: accept.join(', ') })}</p>
      )}
      <button
        type="button"
        disabled={disabled}
        onClick={() => input.current?.click()}
        className="text-sm font-medium text-primary hover:underline disabled:opacity-50"
      >
        {file ? t('upload.chooseOther') : t('upload.choose')}
      </button>
      <input
        ref={input}
        type="file"
        className="sr-only"
        accept={accept.join(',')}
        onChange={(e) => {
          onChange(e.target.files?.[0] ?? null);
          e.target.value = '';
        }}
      />
    </div>
  );
}
