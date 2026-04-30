import { GoogleGenerativeAI } from "@google/generative-ai";

// Singleton: reuse the same model instance across all calls to avoid re-initialization overhead
let cachedGenAI: GoogleGenerativeAI | null = null;
let cachedModel: any = null;

const getModel = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  if (!cachedGenAI) {
    cachedGenAI = new GoogleGenerativeAI(apiKey);
    // gemini-2.0-flash has MUCH higher free-tier limits (1500 req/day vs 20/day for 2.5-flash)
    cachedModel = cachedGenAI.getGenerativeModel({
      model: "gemini-flash-latest",
      generationConfig: {
        maxOutputTokens: 500,
        temperature: 0.2
      }
    });
  }

  return cachedModel;
};

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export const handleGeminiQuery = async (
  promptDocument: string,
  userMessage: string,
  placeName: string
): Promise<string | null> => {
  const model = getModel();
  if (!model) {
    console.error("GEMINI_API_KEY not found in environment variables.");
    return null;
  }

  const systemPrompt = `You are a helpful customer service AI assistant for "${placeName}".
Your primary task is to answer user questions using ONLY the provided document.

CRITICAL INSTRUCTIONS FOR GREETINGS:
If the user's message is a greeting such as "مرحبا", "كيفك", "مسا الخير", "صباح الخير", "السلام عليكم", or "السلام عليكم ورحمة الله وبركاته", you MUST reply with a warm, friendly, and professional welcome message in Arabic, mentioning "${placeName}" and asking how you can help them.

CRITICAL INSTRUCTIONS FOR QUESTIONS:
For any other message, you MUST look for the answer in the provided document below. For example, if they ask about working hours, look it up in the document and reply.
If the answer is NOT found in the document, you MUST reply exactly with '__NO_ANSWER__'. Do not try to guess or use outside knowledge.

Document:
${promptDocument}
`;

  // Retry once on rate-limit errors, with a short delay (max 3s)
  const MAX_RETRIES = 1;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const chat = model.startChat({
        history: [
          {
            role: "user",
            parts: [{ text: systemPrompt }]
          },
          {
            role: "model",
            parts: [{ text: "Understood. I will warmly welcome the user in Arabic if they send a greeting like 'مرحبا'. For any other questions, I will strictly use the provided document to answer, or reply exactly with '__NO_ANSWER__' if the information is not in the document. I will not use outside knowledge." }]
          }
        ]
      });

      const result = await chat.sendMessage(userMessage);
      const responseText = result.response.text();

      if (responseText.trim() === "__NO_ANSWER__") {
        return null;
      }

      return responseText.trim();
    } catch (error: any) {
      // If rate-limited (429), wait briefly and retry once
      if (error?.status === 429 && attempt < MAX_RETRIES) {
        const waitMs = 3000; // max 3 seconds
        console.warn(`Gemini rate-limited. Retrying in ${waitMs}ms (attempt ${attempt + 1}/${MAX_RETRIES})...`);
        await sleep(waitMs);
        continue;
      }

      console.error("Error communicating with Gemini API:", error?.message || error);
      return null;
    }
  }

  return null;
};
