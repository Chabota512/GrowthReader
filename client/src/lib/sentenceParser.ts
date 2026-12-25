export interface ParsedSentence {
  id: string;
  text: string;
  startIndex: number;
  endIndex: number;
}

/**
 * Parses text content into an array of sentences with unique IDs
 * Handles multiple punctuation marks (. ! ? ... etc.)
 * Preserves sentence boundaries for accurate click-to-seek
 */
export function parseSentences(text: string): ParsedSentence[] {
  if (!text || text.trim().length === 0) {
    return [];
  }

  const sentences: ParsedSentence[] = [];
  
  // Regex pattern to split on sentence-ending punctuation
  // Matches: . ! ? or multiple dots (...) followed by whitespace or end of string
  // Preserves the punctuation with the sentence
  const sentencePattern = /[^.!?]+[.!?]+(?:\.\.)?/g;
  
  let match;
  let lastIndex = 0;
  let sentenceIndex = 0;

  while ((match = sentencePattern.exec(text)) !== null) {
    const sentenceText = match[0].trim();
    
    if (sentenceText.length > 0) {
      const startIndex = match.index;
      const endIndex = match.index + match[0].length;
      
      sentences.push({
        id: `sentence-${sentenceIndex}`,
        text: sentenceText,
        startIndex,
        endIndex
      });
      
      sentenceIndex++;
      lastIndex = endIndex;
    }
  }

  // Handle any remaining text that doesn't end with punctuation
  if (lastIndex < text.length) {
    const remainingText = text.slice(lastIndex).trim();
    if (remainingText.length > 0) {
      sentences.push({
        id: `sentence-${sentenceIndex}`,
        text: remainingText,
        startIndex: lastIndex,
        endIndex: text.length
      });
    }
  }

  return sentences;
}
