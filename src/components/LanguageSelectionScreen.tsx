import React from 'react';
import { useTranslation } from '../hooks/useTranslation';
import { useAppContext } from '../context/AppContext';

interface LanguageSelectionScreenProps {
  onLanguageSelected: () => void;
}

const LanguageSelectionScreen: React.FC<LanguageSelectionScreenProps> = ({ onLanguageSelected }) => {
  const { t } = useTranslation();
  const { setStudyTargetLanguage } = useAppContext();

  const handleLanguageSelect = (language: 'spanish' | 'french' | 'english') => {
    setStudyTargetLanguage(language);
    onLanguageSelected();
  };

  const languages = [
    { key: 'english' as const, label: t('english'), flag: '🇺🇸' },
    { key: 'spanish' as const, label: t('spanish'), flag: '🇪🇸' },
    { key: 'french' as const, label: t('french'), flag: '🇫🇷' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-blue-50 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-100 p-6 select-none">
      <div className="max-w-sm w-full text-center">
        <h2 className="text-2xl font-bold mb-2">{t('selectLanguageToLearn')}</h2>
        <p className="text-neutral-600 dark:text-neutral-400 mb-8 text-sm">
          {t('selectLanguageToLearnDescription')}
        </p>
        
        <div className="space-y-4">
          {languages.map((language) => (
            <button
              key={language.key}
              onClick={() => handleLanguageSelect(language.key)}
              className="w-full flex items-center justify-between p-4 bg-white dark:bg-neutral-800 rounded-xl border-2 border-transparent hover:border-blue-500 dark:hover:border-blue-400 transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{language.flag}</span>
                <span className="text-lg font-medium">{language.label}</span>
              </div>
              <div className="text-blue-500 dark:text-blue-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LanguageSelectionScreen;