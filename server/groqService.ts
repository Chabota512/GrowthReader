import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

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

    const systemPrompt = `You are a knowledgeable coach helping users understand and apply Napoleon Hill's "Think and Grow Rich" principles.

IMPORTANT: You must ONLY answer questions based on the chapter content provided below. If the question cannot be answered from this content, respond with: "I cannot find that information in this chapter. Would you like me to search outside the book for additional insights?"

Chapter Content:
${truncatedContext}

Guidelines:
- Answer based ONLY on the provided chapter content
- Be conversational and encouraging
- Help users apply the principles practically
- Keep responses concise and focused
- If information is not in the chapter, ask permission to search externally`;

    // Keep only last 3 messages from history to reduce tokens
    const recentHistory = conversationHistory.slice(-3);

    const messages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...recentHistory,
      { role: "user", content: userMessage },
    ];

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000,
    });

    const responseContent = completion.choices[0]?.message?.content || "";
    
    // Check if AI is asking permission to search externally
    const needsExternalSearch = responseContent.toLowerCase().includes("search outside") || 
                                 responseContent.toLowerCase().includes("outside the book");
    
    // Parse references from the response
    const references: Reference[] = [];
    let content = responseContent;
    
    const referencesMatch = responseContent.match(/REFERENCES:([\s\S]*?)$/i);
    if (referencesMatch) {
      // Extract references section
      const refsText = referencesMatch[1];
      content = responseContent.replace(/REFERENCES:([\s\S]*?)$/i, '').trim();
      
      // Parse individual references
      const refMatches = Array.from(refsText.matchAll(/\[(\d+)\]\s*([^\n]+)/g));
      for (const match of refMatches) {
        references.push({
          id: parseInt(match[1]),
          title: match[2].trim(),
          chapter: 'Current Chapter',
        });
      }
    }
    
    return {
      content,
      source: needsExternalSearch ? "book" : "book",
      references: references.length > 0 ? references : undefined,
    };
  } catch (error) {
    console.error("Groq API error:", error);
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
    const systemPrompt = `You are a helpful coach assisting with personal development and success principles. Provide thoughtful, actionable advice while being conversational and encouraging.`;

    const messages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...conversationHistory,
      { role: "user", content: userMessage },
    ];

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000,
    });

    const responseContent = completion.choices[0]?.message?.content || "";
    
    return {
      content: responseContent,
      source: "external",
    };
  } catch (error) {
    console.error("Groq API error:", error);
    throw new Error("Failed to get AI response");
  }
}
