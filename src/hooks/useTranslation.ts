import { useAppContext } from '../context/AppContext';
import { translations, TranslationKey } from '../i18n/translations';

export const useTranslation = () => {
  const { language, changeLanguage } = useAppContext();

  const t = (key: TranslationKey): string => {
    return translations[language][key] || translations.en[key] || key;
  };

  return {
    t,
    language,
    changeLanguage,
    isSpanish: language === 'es'
  };
};