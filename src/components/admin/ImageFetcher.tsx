import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import { imageDownloader, FlashcardImageInfo } from '../../utils/imageDownloader';

interface ImageFetcherProps {
  pexelsApiKey?: string;
}

export const ImageFetcher: React.FC<ImageFetcherProps> = ({ pexelsApiKey }) => {
  const { flashcards } = useAppContext();
  const [missingImages, setMissingImages] = useState<FlashcardImageInfo[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<string[]>([]);
  const [apiKey, setApiKey] = useState(pexelsApiKey || '');

  // Analyze flashcards to find missing images
  const analyzeImages = async () => {
    setIsAnalyzing(true);
    try {
      const analysis = await imageDownloader.analyzeFlashcards(flashcards);
      const missing = analysis.filter(item => item.needsImage);
      setMissingImages(missing);
    } catch (error) {
      console.error('Error analyzing images:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Download images for words that don't have them
  const downloadMissingImages = async () => {
    if (!apiKey.trim()) {
      alert('Please enter your Pexels API key first!');
      return;
    }

    if (missingImages.length === 0) {
      alert('No missing images found. Run analysis first.');
      return;
    }

    setIsDownloading(true);
    setDownloadProgress([]);

    // Update the API key in the pexels utility
    const { pexelsApi } = await import('../../utils/pexelsApi');
    (pexelsApi as any).apiKey = apiKey;

    const wordsToDownload = missingImages.map(item => item.englishWord);
    
    try {
      const results = await imageDownloader.downloadImagesForWords(wordsToDownload);
      
      const successfulDownloads = results.filter(r => r.success);
      const failedDownloads = results.filter(r => !r.success);

      setDownloadProgress([
        `✅ Successfully downloaded ${successfulDownloads.length} images`,
        `❌ Failed to download ${failedDownloads.length} images`,
        '',
        'Successful downloads:',
        ...successfulDownloads.map(r => `  • ${r.filename} (${r.word})`),
        '',
        ...(failedDownloads.length > 0 ? [
          'Failed downloads:',
          ...failedDownloads.map(r => `  • ${r.word}`)
        ] : [])
      ]);

      // Re-analyze after downloads
      setTimeout(() => {
        analyzeImages();
      }, 2000);

    } catch (error) {
      console.error('Error downloading images:', error);
      setDownloadProgress(['❌ Error occurred during download process']);
    } finally {
      setIsDownloading(false);
    }
  };

  // Download images for specific words
  const downloadSpecificImages = async (words: string[]) => {
    if (!apiKey.trim()) {
      alert('Please enter your Pexels API key first!');
      return;
    }

    setIsDownloading(true);
    setDownloadProgress([]);

    // Update the API key in the pexels utility
    const { pexelsApi } = await import('../../utils/pexelsApi');
    (pexelsApi as any).apiKey = apiKey;

    try {
      const results = await imageDownloader.downloadImagesForWords(words);
      
      const successfulDownloads = results.filter(r => r.success);
      const failedDownloads = results.filter(r => !r.success);

      setDownloadProgress([
        `✅ Successfully downloaded ${successfulDownloads.length} images`,
        `❌ Failed to download ${failedDownloads.length} images`,
        '',
        'Downloaded files:',
        ...successfulDownloads.map(r => `  • ${r.filename} (${r.word})`),
        '',
        ...(failedDownloads.length > 0 ? [
          'Failed downloads:',
          ...failedDownloads.map(r => `  • ${r.word}`)
        ] : [])
      ]);

    } catch (error) {
      console.error('Error downloading images:', error);
      setDownloadProgress(['❌ Error occurred during download process']);
    } finally {
      setIsDownloading(false);
    }
  };

  useEffect(() => {
    analyzeImages();
  }, [flashcards]);

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Image Fetcher - Pexels Integration</h2>
      
      {/* API Key Input */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Pexels API Key
        </label>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="Enter your Pexels API key"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <p className="text-sm text-gray-500 mt-1">
          Get your free API key from <a href="https://www.pexels.com/api/" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">pexels.com/api</a>
        </p>
      </div>

      {/* Analysis Results */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-700">Image Analysis</h3>
          <button
            onClick={analyzeImages}
            disabled={isAnalyzing}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md disabled:opacity-50"
          >
            {isAnalyzing ? 'Analyzing...' : 'Re-analyze Images'}
          </button>
        </div>
        
        <div className="bg-gray-50 p-4 rounded-md">
          <p className="text-sm text-gray-600">
            Total flashcards: <span className="font-semibold">{flashcards.length}</span>
          </p>
          <p className="text-sm text-gray-600">
            Missing images: <span className="font-semibold text-red-600">{missingImages.length}</span>
          </p>
        </div>
      </div>

      {/* Missing Images List */}
      {missingImages.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">Words Missing Images</h3>
          <div className="bg-gray-50 p-4 rounded-md max-h-40 overflow-y-auto">
            <div className="grid grid-cols-3 gap-2 text-sm">
              {missingImages.map((item) => (
                <span key={item.id} className="text-gray-700">
                  {item.englishWord}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Download Actions */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-700 mb-3">Download Actions</h3>
        <div className="flex gap-4 flex-wrap">
          <button
            onClick={downloadMissingImages}
            disabled={isDownloading || missingImages.length === 0}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md disabled:opacity-50"
          >
            {isDownloading ? 'Downloading...' : `Download Missing Images (${missingImages.length})`}
          </button>
          
          <button
            onClick={() => downloadSpecificImages(['lemon', 'grape', 'tomato'])}
            disabled={isDownloading}
            className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-md disabled:opacity-50"
          >
            Download Sample Images
          </button>
        </div>
      </div>

      {/* Download Progress */}
      {downloadProgress.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">Download Results</h3>
          <div className="bg-gray-900 text-green-400 p-4 rounded-md font-mono text-sm max-h-60 overflow-y-auto">
            {downloadProgress.map((line, index) => (
              <div key={index}>{line}</div>
            ))}
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="bg-blue-50 p-4 rounded-md">
        <h3 className="text-lg font-semibold text-blue-800 mb-2">Instructions</h3>
        <ol className="text-sm text-blue-700 space-y-1">
          <li>1. Get a free API key from Pexels and enter it above</li>
          <li>2. Click "Re-analyze Images" to check which flashcards need images</li>
          <li>3. Click "Download Missing Images" to fetch images from Pexels</li>
          <li>4. Images will be downloaded to your browser's download folder</li>
          <li>5. Manually move the downloaded images to the <code>/public/images/flashcards/</code> folder</li>
          <li>6. Refresh the application to see the new images</li>
        </ol>
      </div>
    </div>
  );
};