import { parseAllChapters } from "./parseChapters";

/**
 * RAG (Retrieval Augmented Generation) Service
 * Retrieves relevant chapter content for AI context
 */

/**
 * Get full chapter content for AI context
 */
export function getChapterContext(chapterId: string): string {
  const chaptersData = parseAllChapters();
  const chapterData = chaptersData.get(chapterId);
  
  if (!chapterData) {
    return "";
  }

  let context = `Chapter: ${chapterData.title}\n\n`;
  
  for (const section of chapterData.sections) {
    context += `Section: ${section.title}\n${section.content}\n\n`;
  }
  
  return context;
}

/**
 * Search for relevant sections based on query
 * Simple implementation - can be enhanced with vector search later
 */
export function searchChapterContent(chapterId: string, query: string): string {
  const chaptersData = parseAllChapters();
  const chapterData = chaptersData.get(chapterId);
  
  if (!chapterData) {
    return "";
  }

  const queryLower = query.toLowerCase();
  const keywords = queryLower.split(' ').filter(word => word.length > 3);
  
  // Find sections that contain the keywords
  const relevantSections = chapterData.sections.filter(section => {
    const sectionText = (section.title + ' ' + section.content).toLowerCase();
    return keywords.some(keyword => sectionText.includes(keyword));
  });

  if (relevantSections.length === 0) {
    // Return full chapter if no specific match
    return getChapterContext(chapterId);
  }

  let context = `Chapter: ${chapterData.title}\n\n`;
  context += `Relevant sections for "${query}":\n\n`;
  
  for (const section of relevantSections) {
    context += `Section: ${section.title}\n${section.content}\n\n`;
  }
  
  return context;
}

/**
 * Get chapter summary for quick context
 */
export function getChapterSummary(chapterId: string): string {
  const chaptersData = parseAllChapters();
  const chapterData = chaptersData.get(chapterId);
  
  if (!chapterData) {
    return "";
  }

  // Get first section as intro
  const firstSection = chapterData.sections[0];
  if (!firstSection) {
    return "";
  }

  // Extract first few paragraphs (limit to ~500 chars)
  const paragraphs = firstSection.content.split('\n\n');
  let summary = `${chapterData.title}\n\n`;
  let charCount = 0;
  
  for (const para of paragraphs) {
    if (charCount + para.length > 500) break;
    summary += para + '\n\n';
    charCount += para.length;
  }
  
  return summary;
}
