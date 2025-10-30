const fs = require('fs');
const path = require('path');

// Pexels API configuration
const PEXELS_API_KEY = 'YOUR_PEXELS_API_KEY'; // You'll need to replace this with your actual API key
const PEXELS_BASE_URL = 'https://api.pexels.com/v1';

// Function to search for images on Pexels
async function searchPexelsImage(word) {
  try {
    const response = await fetch(`${PEXELS_BASE_URL}/search?query=${encodeURIComponent(word)}&per_page=5&page=1`, {
      headers: {
        'Authorization': PEXELS_API_KEY,
      },
    });

    if (!response.ok) {
      console.error(`Pexels API error for "${word}": ${response.status} ${response.statusText}`);
      return null;
    }

    const data = await response.json();
    
    if (data.photos && data.photos.length > 0) {
      // Return the medium-sized image URL from the first result
      return data.photos[0].src.medium;
    }
    
    return null;
  } catch (error) {
    console.error(`Error fetching image for "${word}":`, error);
    return null;
  }
}

// Words that need image updates (cards 390-499)
const newWords = [
  // Adjectives (cards 390-434)
  'Beautiful', 'Tall', 'Small', 'Big', 'New', 'Old', 'Young', 'Rich', 'Poor', 'Good',
  'Bad', 'Thin', 'Fat', 'Cheap', 'Expensive', 'Quick', 'Slow', 'Easy', 'Difficult', 'Clean',
  'Dirty', 'Hot', 'Warm', 'Cold', 'Short', 'Long', 'High', 'Low', 'Full', 'Empty',
  'Bright', 'Dark', 'Heavy', 'Light', 'Wet', 'Dry', 'Kind', 'Lively', 'Boring', 'Interesting',
  'Free', 'Afraid', 'Careful', 'Wrong', 'Ready',
  
  // Verbs (cards 435-454)
  'Buy', 'Sell', 'Teach', 'Learn', 'Open', 'Close', 'Show', 'Talk', 'Move', 'Stop',
  'Start', 'Finish', 'Try', 'Wait', 'Follow', 'Hold', 'Jump', 'Save', 'Turn', 'Promise',
  
  // Adverbs (cards 455-464)
  'Often', 'Never', 'Always', 'Usually', 'Sometimes', 'Quickly', 'Slowly', 'Carefully', 'Very', 'Today',
  
  // Prepositions & Determiners (cards 465-488)
  'About', 'On', 'Off', 'Under', 'Over', 'Inside', 'Outside', 'With', 'Without', 'Behind',
  'Before', 'After', 'Near', 'Far', 'Between', 'Through', 'Also', 'Really', 'Here', 'There',
  'This', 'That', 'These', 'Those',
  
  // Numbers & Question Words (cards 489-499)
  'Zero', 'One', 'Two', 'Ten', 'Hundred', 'What', 'When', 'Where', 'Why', 'How', 'Which'
];

async function updateFlashcardImages() {
  console.log('Starting image update process...');
  
  // Read the AppContext.tsx file
  const appContextPath = path.join(__dirname, 'src', 'context', 'AppContext.tsx');
  let fileContent = fs.readFileSync(appContextPath, 'utf8');
  
  let updatedCount = 0;
  
  for (let i = 0; i < newWords.length; i++) {
    const word = newWords[i];
    const cardId = `card-${390 + i}`;
    
    console.log(`Fetching image for "${word}" (${cardId})...`);
    
    // Search for image
    const imageUrl = await searchPexelsImage(word);
    
    if (imageUrl) {
      // Find and replace the imageUrl for this card
      const cardRegex = new RegExp(`("id": "${cardId}"[^}]+)"imageUrl": "[^"]*"`, 'g');
      const replacement = `$1"imageUrl": "${imageUrl}"`;
      
      if (fileContent.match(cardRegex)) {
        fileContent = fileContent.replace(cardRegex, replacement);
        updatedCount++;
        console.log(`✅ Updated image for "${word}"`);
      } else {
        console.log(`⚠️  Could not find card ${cardId} for "${word}"`);
      }
    } else {
      console.log(`❌ No image found for "${word}"`);
    }
    
    // Add a small delay to respect API rate limits
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  
  // Write the updated content back to the file
  fs.writeFileSync(appContextPath, fileContent, 'utf8');
  
  console.log(`\n🎉 Image update complete! Updated ${updatedCount} out of ${newWords.length} flashcards.`);
  console.log('Please make sure to replace YOUR_PEXELS_API_KEY with your actual Pexels API key.');
}

// Run the update
updateFlashcardImages().catch(console.error);