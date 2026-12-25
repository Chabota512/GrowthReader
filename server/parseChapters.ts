import fs from 'fs';
import path from 'path';
import { Section } from '@shared/schema';

interface ChapterData {
  id: string;
  chapterNumber: number;
  title: string;
  fullContent: string;
  sections: Section[];
}

function isAllCapsHeading(line: string): boolean {
  const trimmed = line.trim();
  if (trimmed.length < 5 || trimmed.length > 80) return false;
  const alphaChars = trimmed.replace(/[^a-zA-Z]/g, '');
  if (alphaChars.length < 3) return false;
  const upperChars = trimmed.replace(/[^A-Z]/g, '');
  return upperChars.length === alphaChars.length;
}

function combineParagraphs(lines: string[]): string {
  const paragraphs: string[] = [];
  let currentParagraph: string[] = [];
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    // Empty line indicates paragraph break
    if (!trimmed) {
      if (currentParagraph.length > 0) {
        paragraphs.push(currentParagraph.join(' ').trim());
        currentParagraph = [];
      }
      continue;
    }
    
    // Add line to current paragraph
    currentParagraph.push(trimmed);
  }
  
  // Don't forget the last paragraph
  if (currentParagraph.length > 0) {
    paragraphs.push(currentParagraph.join(' ').trim());
  }
  
  return paragraphs.join('\n\n');
}

function parseChapterFile(filePath: string, chapterId: string, chapterNumber: number): ChapterData | null {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    
    let title = '';
    let fullContent = '';
    const sections: Section[] = [];
    let currentSection: { title: string; content: string[] } | null = null;
    let sectionOrder = 1;
    let inContent = false;
    let headerLineCount = 0;
    let subtitleLines: string[] = [];
    let isCollectingSubtitle = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmedLine = line.trim();
      
      if (trimmedLine.startsWith('Think and Grow Rich') || 
          trimmedLine.startsWith('CHAPTER ') ||
          trimmedLine.startsWith('Napoleon Hill |')) {
        if (headerLineCount < 10) headerLineCount++;
        continue;
      }
      
      if (!inContent && headerLineCount > 0 && headerLineCount < 10) {
        if (!title && trimmedLine && trimmedLine.length > 2) {
          title = trimmedLine;
          isCollectingSubtitle = true;
        } else if (isCollectingSubtitle && trimmedLine && trimmedLine.length > 2 && !isAllCapsHeading(trimmedLine)) {
          subtitleLines.push(trimmedLine);
        }
        headerLineCount++;
        if (headerLineCount >= 8) {
          inContent = true;
          isCollectingSubtitle = false;
        }
        continue;
      }
      
      if (inContent && trimmedLine) {
        if (isAllCapsHeading(trimmedLine)) {
          if (currentSection && currentSection.content.length > 0) {
            sections.push({
              id: `${chapterId}s${sectionOrder}`,
              chapterId: chapterId,
              title: currentSection.title,
              content: combineParagraphs(currentSection.content),
              order: sectionOrder
            });
            sectionOrder++;
          }
          currentSection = {
            title: trimmedLine,
            content: []
          };
        } else {
          fullContent += line + '\n';
          if (!currentSection) {
            currentSection = {
              title: 'Opening',
              content: []
            };
            if (subtitleLines.length > 0) {
              currentSection.content.push('SUBTITLE:' + subtitleLines.join(' '));
              currentSection.content.push('');
            }
          }
          currentSection.content.push(line);
        }
      }
    }
    
    if (currentSection && currentSection.content.length > 0) {
      sections.push({
        id: `${chapterId}s${sectionOrder}`,
        chapterId: chapterId,
        title: currentSection.title,
        content: combineParagraphs(currentSection.content),
        order: sectionOrder
      });
    }
    
    if (sections.length === 0 && fullContent) {
      sections.push({
        id: `${chapterId}s1`,
        chapterId: chapterId,
        title: title || 'Full Chapter',
        content: fullContent.trim(),
        order: 1
      });
    }
    
    return {
      id: chapterId,
      chapterNumber,
      title: title || `Chapter ${chapterNumber}`,
      fullContent: fullContent.trim(),
      sections
    };
  } catch (error) {
    console.error(`Error parsing ${filePath}:`, error);
    return null;
  }
}

export function parseAllChapters(): Map<string, ChapterData> {
  const chaptersMap = new Map<string, ChapterData>();
  const assetsDir = path.join(process.cwd(), 'BookContent');
  
  const chapterFiles = [
    { file: 'chapter-1_1759191378572_1759248341221.md', id: 'ch1', number: 1 },
    { file: 'chapter-2_1759191378573_1759248341222.md', id: 'ch2', number: 2 },
    { file: 'chapter-3_1759191378574_1759248341223.md', id: 'ch3', number: 3 },
    { file: 'chapter-4_1759191378575_1759248341224.md', id: 'ch4', number: 4 },
    { file: 'chapter-5_1759191378576_1759248341225.md', id: 'ch5', number: 5 },
    { file: 'chapter-6_1759191378577_1759248341226.md', id: 'ch6', number: 6 },
    { file: 'chapter-7_1759191378578_1759248341227.md', id: 'ch7', number: 7 },
    { file: 'chapter-8_1759191378578_1759248341228.md', id: 'ch8', number: 8 },
    { file: 'chapter-9_1759191378579_1759248341231.md', id: 'ch9', number: 9 },
    { file: 'chapter-10_1759191378580_1759248341232.md', id: 'ch10', number: 10 },
    { file: 'chapter-11_1759191378581_1759248341233.md', id: 'ch11', number: 11 },
    { file: 'chapter-12_1759191378582_1759248341233.md', id: 'ch12', number: 12 },
    { file: 'chapter-13_1759191378583_1759248341235.md', id: 'ch13', number: 13 },
    { file: 'chapter-14_1759191378584_1759248341235.md', id: 'ch14', number: 14 },
  ];
  
  for (const { file, id, number } of chapterFiles) {
    const filePath = path.join(assetsDir, file);
    if (fs.existsSync(filePath)) {
      const chapterData = parseChapterFile(filePath, id, number);
      if (chapterData) {
        chaptersMap.set(id, chapterData);
      }
    }
  }
  
  return chaptersMap;
}
