import { useTranslation } from 'react-i18next';
import type { UploadProblem } from '../model/upload';

export const useUploadProblemText = () => {
  const { t } = useTranslation();
  return (problem: UploadProblem | null) => {
    if (!problem) return undefined;
    switch (problem.kind) {
      case 'empty':
        return t('upload.empty');
      case 'extension':
        return t('upload.wrongFormat', { formats: problem.allowed.join(', ') });
      case 'size':
        return t('upload.tooLarge', { max: problem.maxMegabytes });
    }
  };
};
