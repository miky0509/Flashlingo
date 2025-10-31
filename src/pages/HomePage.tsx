import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useTranslation } from '../hooks/useTranslation';
import { Plus, Search, BookOpen, ChevronDown, ArrowLeft } from 'lucide-react';
import FlashcardItem from '../components/flashcard/FlashcardItem';
import { LanguageLevel, Flashcard } from '../types';

const HomePage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    filteredFlashcards,
    categories,
    activeCategory,
    searchTerm,
    sortOption,
    viewMode,
    setActiveCategory,
    setSearchTerm,
    setSortOption,
    setViewMode,
    flashcards: allFlashcards,
    setFlashcards,
    isLoading,
  } = useAppContext();

  const [isLevelDropdownOpen, setIsLevelDropdownOpen] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<LanguageLevel | null>(null);

  useEffect(() => {
    setSearchTerm('');
  }, []);

  // Sync activeCategory with the URL query param (/?category=ID)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const categoryParam = params.get('category');
    if (categoryParam) {
      if (categoryParam !== activeCategory) {
        setActiveCategory(categoryParam);
      }
    } else if (activeCategory) {
      // If no category in URL but state has one, clear to show grid
      setActiveCategory(null);
      setSelectedLevel(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  const flashcardsOnScreen = selectedLevel
    ? filteredFlashcards.filter(card => card.level === selectedLevel)
    : filteredFlashcards;

  const handleLevelChange = (level: LanguageLevel | null) => {
    setSelectedLevel(level);
    setIsLevelDropdownOpen(false);
  };

  const toggleLevelDropdown = () => {
    setIsLevelDropdownOpen(prev => !prev);
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(allFlashcards, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'my_flashcards.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (event.target.files && event.target.files[0]) {
      fileReader.readAsText(event.target.files[0], "UTF-8");
      fileReader.onload = e => {
        try {
          const importedFlashcards = JSON.parse(e.target?.result as string) as Flashcard[];
          // Basic validation
          if (Array.isArray(importedFlashcards) && importedFlashcards.every(card => 'id' in card && 'englishWord' in card)) {
            setFlashcards((prev: Flashcard[]) => {
              const newOnes = importedFlashcards.filter(
                imported => !prev.some((existing: Flashcard) => existing.id === imported.id)
              );
              return [...prev, ...newOnes];
            });
            alert(t('flashcardsImportedSuccessfully'));
          } else {
            throw new Error('Invalid file format.');
          }
        } catch (error) {
          console.error("Error importing flashcards:", error);
          alert(t('failedToImportFlashcards'));
        }
      };
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen dark:bg-gray-900 text-gray-900 dark:text-white">
        {t('loadingData')}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
          {activeCategory && (
            <button
              onClick={() => {
                setActiveCategory(null);
                setSearchTerm('');
                setSelectedLevel(null);
                navigate('/');
              }}
              className="flex items-center px-3 py-2 border border-neutral-300 rounded-lg hover:bg-neutral-50 transition-colors duration-200"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Categories
            </button>
          )}
          <h1 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">{activeCategory ? t('myFlashcards') : t('categories')}</h1>
        </div>
        <div className="flex items-center flex-wrap justify-start md:justify-end gap-2">
          <Link
            to="/flashcards/new"
            className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors duration-200"
          >
            <Plus className="w-5 h-5 mr-2" />
            {t('addFlashcard')}
          </Link>
        </div>
      </div>
      {activeCategory === null ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const cards = allFlashcards.filter(card => card.categoryIds.includes(cat.id));
            const bannerImg = cards.find(c => c.imageUrl)?.imageUrl;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setActiveCategory(cat.id);
                  setSearchTerm('');
                  setSelectedLevel(null);
                  const params = new URLSearchParams();
                  params.set('category', cat.id);
                  navigate({ pathname: '/', search: params.toString() });
                }}
                className="group bg-white dark:bg-neutral-800 rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-700 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="h-32 w-full overflow-hidden">
                  {bannerImg ? (
                    <img src={bannerImg} alt={`${cat.name} banner`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-primary-100 to-primary-300 dark:from-neutral-700 dark:to-neutral-600" />
                  )}
                </div>
                <div className="p-3 flex items-center justify-between">
                  <span className="font-semibold text-neutral-800 dark:text-neutral-100">{cat.name}</span>
                  <span className="text-xs text-neutral-500 dark:text-neutral-400">{cards.length}</span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <div className="mb-6 space-y-4">
            <div className="relative">
              <input
                type="text"
                placeholder={t('searchFlashcards')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 pl-10 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <Search className="absolute left-3 top-2.5 w-5 h-5 text-neutral-400" />
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="relative">
                <button
                  className="flex items-center px-4 py-2 border border-neutral-300 rounded-lg hover:bg-neutral-50 transition-colors duration-200"
                  onClick={toggleLevelDropdown}
                >
                  <BookOpen className="w-5 h-5 mr-2 text-neutral-400" />
                  {selectedLevel ? `${t('level')} ${selectedLevel}` : t('allLevels')}
                  <ChevronDown className={`w-4 h-4 ml-2 text-neutral-400 transform transition-transform ${isLevelDropdownOpen ? 'rotate-180' : 'rotate-0'}`} />
                </button>
                {isLevelDropdownOpen && (
                  <div className="absolute z-10 mt-2 w-48 bg-white rounded-lg shadow-lg border border-neutral-200">
                    <button
                      className="w-full px-4 py-2 text-left hover:bg-neutral-50"
                      onClick={() => handleLevelChange(null)}
                    >
                      {t('allLevels')}
                    </button>
                    {(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as LanguageLevel[]).map(level => (
                      <button
                        key={level}
                        className="w-full px-4 py-2 text-left hover:bg-neutral-50"
                        onClick={() => handleLevelChange(level)}
                      >
                        {t('level')} {level}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as any)}
                className="px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="newest">{t('newestFirst')}</option>
                <option value="oldest">{t('oldestFirst')}</option>
                <option value="alphabetical">{t('alphabetical')}</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {flashcardsOnScreen.map(flashcard => (
              <div key={flashcard.id} className="h-full min-h-[260px] max-h-[380px] flex">
                <FlashcardItem flashcard={flashcard} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default HomePage;