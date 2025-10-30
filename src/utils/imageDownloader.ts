import { pexelsApi, PexelsPhoto } from './pexelsApi';

export interface FlashcardImageInfo {
  id: string;
  englishWord: string;
  currentImageUrl?: string;
  needsImage: boolean;
}

export class ImageDownloader {
  private baseImagePath = '/images/flashcards/';

  // Check if an image file exists by trying to fetch it
  async imageExists(imagePath: string): Promise<boolean> {
    try {
      const response = await fetch(imagePath, { method: 'HEAD' });
      return response.ok;
    } catch {
      return false;
    }
  }

  // Generate the expected image filename for a word
  generateImageFilename(word: string): string {
    return `${word.toLowerCase().replace(/\s+/g, '_')}.jpg`;
  }

  // Get the full image path for a word
  getImagePath(word: string): string {
    return `${this.baseImagePath}${this.generateImageFilename(word)}`;
  }

  // Check which flashcards need images
  async analyzeFlashcards(flashcards: any[]): Promise<FlashcardImageInfo[]> {
    const results: FlashcardImageInfo[] = [];

    for (const card of flashcards) {
      const expectedImagePath = this.getImagePath(card.englishWord);
      const imageExists = await this.imageExists(expectedImagePath);
      
      results.push({
        id: card.id,
        englishWord: card.englishWord,
        currentImageUrl: card.imageUrl,
        needsImage: !imageExists && !card.imageUrl
      });
    }

    return results;
  }

  // Download image from Pexels and return the blob
  async downloadImageFromPexels(word: string): Promise<{ blob: Blob; photo: PexelsPhoto } | null> {
    try {
      console.log(`Searching for image: ${word}`);
      const photo = await pexelsApi.searchForWord(word);
      
      if (!photo) {
        console.log(`No image found for: ${word}`);
        return null;
      }

      const imageUrl = pexelsApi.getBestImageUrl(photo);
      console.log(`Downloading image for ${word} from: ${imageUrl}`);
      
      const blob = await pexelsApi.downloadImage(imageUrl);
      
      return { blob, photo };
    } catch (error) {
      console.error(`Error downloading image for "${word}":`, error);
      return null;
    }
  }

  // Create a download link for the user to save the image
  createDownloadLink(blob: Blob, filename: string): string {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return filename;
  }

  // Process multiple words and download their images
  async downloadImagesForWords(words: string[]): Promise<{ word: string; filename: string; success: boolean }[]> {
    const results = [];

    for (const word of words) {
      try {
        const result = await this.downloadImageFromPexels(word);
        
        if (result) {
          const filename = this.generateImageFilename(word);
          this.createDownloadLink(result.blob, filename);
          
          results.push({
            word,
            filename,
            success: true
          });

          console.log(`✅ Downloaded: ${filename} for "${word}"`);
          
          // Add a small delay to be respectful to the API
          await new Promise(resolve => setTimeout(resolve, 1000));
        } else {
          results.push({
            word,
            filename: '',
            success: false
          });
          console.log(`❌ Failed to download image for: ${word}`);
        }
      } catch (error) {
        console.error(`Error processing ${word}:`, error);
        results.push({
          word,
          filename: '',
          success: false
        });
      }
    }

    return results;
  }
}

export const imageDownloader = new ImageDownloader();