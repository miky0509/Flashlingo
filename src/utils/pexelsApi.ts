// Pexels API integration for fetching images
const PEXELS_API_KEY = 'YOUR_PEXELS_API_KEY'; // Replace with your actual API key
const PEXELS_BASE_URL = 'https://api.pexels.com/v1';

export interface PexelsPhoto {
  id: number;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  photographer_id: number;
  avg_color: string;
  src: {
    original: string;
    large2x: string;
    large: string;
    medium: string;
    small: string;
    portrait: string;
    landscape: string;
    tiny: string;
  };
  liked: boolean;
  alt: string;
}

export interface PexelsSearchResponse {
  total_results: number;
  page: number;
  per_page: number;
  photos: PexelsPhoto[];
  next_page?: string;
}

export class PexelsAPI {
  private apiKey: string;

  constructor(apiKey: string = PEXELS_API_KEY) {
    this.apiKey = apiKey;
  }

  async searchPhotos(query: string, perPage: number = 15, page: number = 1): Promise<PexelsSearchResponse> {
    const url = `${PEXELS_BASE_URL}/search?query=${encodeURIComponent(query)}&per_page=${perPage}&page=${page}`;
    
    const response = await fetch(url, {
      headers: {
        'Authorization': this.apiKey,
      },
    });

    if (!response.ok) {
      throw new Error(`Pexels API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  async downloadImage(imageUrl: string, filename: string): Promise<Blob> {
    const response = await fetch(imageUrl);
    
    if (!response.ok) {
      throw new Error(`Failed to download image: ${response.status} ${response.statusText}`);
    }

    return response.blob();
  }

  // Get the best image URL for our use case (medium size for good quality/performance balance)
  getBestImageUrl(photo: PexelsPhoto): string {
    return photo.src.medium;
  }

  // Search for a specific word and return the best matching photo
  async searchForWord(word: string): Promise<PexelsPhoto | null> {
    try {
      const searchResult = await this.searchPhotos(word, 5);
      
      if (searchResult.photos.length === 0) {
        return null;
      }

      // Return the first photo (usually the most relevant)
      return searchResult.photos[0];
    } catch (error) {
      console.error(`Error searching for "${word}":`, error);
      return null;
    }
  }
}

export const pexelsApi = new PexelsAPI();