/** ContractDocumentConstants.TitleMaxLength. */
export const DOCUMENT_TITLE_MAX = 256;

export type UploadProblem =
  { kind: 'extension'; allowed: string[] } | { kind: 'size'; maxMegabytes: number } | { kind: 'empty' };

const extensionOf = (fileName: string) => {
  const dot = fileName.lastIndexOf('.');
  return dot < 0 ? '' : fileName.slice(dot).toLowerCase();
};

/**
 * Checks a file against the workspace's limits before it is sent, so the user hears it at once. Only a courtesy:
 * the API checks the extension, the file signature, the size and DOCX archives again.
 */
export const checkUpload = (
  file: Pick<File, 'name' | 'size'>,
  settings: { maxUploadSizeInMegabytes: number; supportedExtensions: string[] },
): UploadProblem | null => {
  if (file.size === 0) return { kind: 'empty' };
  const allowed = settings.supportedExtensions.map((extension) => extension.toLowerCase());
  if (!allowed.includes(extensionOf(file.name))) return { kind: 'extension', allowed };
  if (file.size > settings.maxUploadSizeInMegabytes * 1024 * 1024)
    return { kind: 'size', maxMegabytes: settings.maxUploadSizeInMegabytes };
  return null;
};

/** The title the API uses when none is given: the file name without its extension. */
export const defaultTitle = (fileName: string) => {
  const dot = fileName.lastIndexOf('.');
  return (dot > 0 ? fileName.slice(0, dot) : fileName).slice(0, DOCUMENT_TITLE_MAX);
};
