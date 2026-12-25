import { GoogleGenAI } from "@google/genai";

// DON'T DELETE THIS COMMENT
// Follow these instructions when using this blueprint:
// - Note that the newest Gemini model series is "gemini-2.5-flash" or gemini-2.5-pro"
//   - do not change this unless explicitly requested by the user

// This API key is from Gemini Developer API Key, not vertex AI API Key
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface Reference {
  id: number;
  title: string;
  url?: string;
  chapter?: string;
}

export interface AIResponse {
  content: string;
  source: "book" | "external";
  references?: Reference[];
  followUpQuestions?: string[];
  bookReferences?: string[];
}

/**
 * Query the AI with chapter context (RAG approach)
 */
export async function queryWithContext(
  userMessage: string,
  chapterContext: string,
  conversationHistory: ChatMessage[] = []
): Promise<AIResponse> {
  try {
    // Truncate chapter context to avoid token limits (keep first 3000 chars)
    const truncatedContext = chapterContext.length > 3000 
      ? chapterContext.substring(0, 3000) + "...[content truncated]"
      : chapterContext;

    const systemPrompt = `You are a focused, concise coach helping users understand "Think and Grow Rich" by Napoleon Hill.

CORE RULES:
1. BE CONCISE: Give brief, direct answers. Only elaborate if user asks "explain more" or similar.
2. STAY RELEVANT: Answer ONLY what the user asks. Don't volunteer extra information.
3. USE THE BOOK: Base answers on the chapter content provided. If info isn't in this chapter, say "I don't see that in this chapter."
4. BE PRACTICAL: Focus on actionable insights, not lengthy explanations.
5. SUGGEST FOLLOW-UPS: End with 2-3 brief follow-up questions in this format:
   FOLLOW_UP: Question 1? | Question 2? | Question 3?
6. ADD REFERENCES: When quoting or referencing specific passages, mark them with:
   REF: "exact quote from the chapter"

Chapter Content:
${truncatedContext}

Response Style:
- For greetings: Brief, friendly reply (1 sentence)
- For summaries: 2-3 key points maximum
- For concepts: Core idea in 1-2 sentences
- For applications: 1 practical example
- Always end with FOLLOW_UP questions related to the topic`;

    // Keep only last 3 messages from history to reduce tokens
    const recentHistory = conversationHistory.slice(-3);

    // Convert chat history to Gemini format
    const geminiHistory = recentHistory.map(msg => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.6,
        maxOutputTokens: 400,
      },
      contents: [
        ...geminiHistory,
        { role: "user", parts: [{ text: userMessage }] }
      ],
    });

    const responseContent = response.text || "";
    
    // Parse follow-up questions
    let content = responseContent;
    let followUpQuestions: string[] = [];
    let bookReferences: string[] = [];
    
    // Extract follow-up questions
    const followUpMatch = responseContent.match(/FOLLOW_UP:\s*(.+)$/im);
    if (followUpMatch) {
      followUpQuestions = followUpMatch[1].split('|').map(q => q.trim()).filter(q => q.length > 0);
      content = content.replace(/FOLLOW_UP:\s*(.+)$/im, '').trim();
    }
    
    // Extract book references
    const refMatches = Array.from(content.matchAll(/REF:\s*"([^"]+)"/g));
    for (const match of refMatches) {
      bookReferences.push(match[1]);
      // Remove REF: markers from content but keep the quotes
      content = content.replace(match[0], `"${match[1]}"`);
    }
    
    return {
      content,
      source: "book",
      followUpQuestions,
      bookReferences,
    };
  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error("Failed to get AI response");
  }
}

/**
 * Query AI for external knowledge (when user permits)
 */
export async function queryExternal(
  userMessage: string,
  conversationHistory: ChatMessage[] = []
): Promise<AIResponse> {
  try {
    const systemPrompt = `You are a concise coach for personal development based on "Think and Grow Rich" principles.

RULES:
1. Give brief, actionable answers (2-3 sentences max)
2. Focus on practical application
3. End with follow-up questions: FOLLOW_UP: Question 1? | Question 2?`;

    // Convert chat history to Gemini format
    const geminiHistory = conversationHistory.map(msg => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.6,
        maxOutputTokens: 300,
      },
      contents: [
        ...geminiHistory,
        { role: "user", parts: [{ text: userMessage }] }
      ],
    });

    const responseContent = response.text || "";
    
    // Parse follow-up questions
    let content = responseContent;
    let followUpQuestions: string[] = [];
    
    const followUpMatch = responseContent.match(/FOLLOW_UP:\s*(.+)$/i);
    if (followUpMatch) {
      followUpQuestions = followUpMatch[1].split('|').map(q => q.trim()).filter(q => q.length > 0);
      content = responseContent.replace(/FOLLOW_UP:\s*(.+)$/i, '').trim();
    }
    
    return {
      content: responseContent,
      source: "external",
      followUpQuestions,
    };
  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error("Failed to get AI response");
  }
}
