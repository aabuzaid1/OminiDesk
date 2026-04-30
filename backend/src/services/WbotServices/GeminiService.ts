import { GoogleGenerativeAI } from "@google/generative-ai";

export const handleGeminiQuery = async (
  promptDocument: string,
  userMessage: string
): Promise<string | null> => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY not found in environment variables.");
    return null;
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const systemPrompt = `You are a helpful AI assistant for a business.
Your primary task is to answer user questions using ONLY the provided document.
If the answer is NOT found in the document, you MUST reply exactly with '__NO_ANSWER__'. Do not try to guess or use outside knowledge.

Document:
${promptDocument}
`;

  try {
    const chat = model.startChat({
      history: [
        {
          role: "user",
          parts: [{ text: systemPrompt }]
        },
        {
          role: "model",
          parts: [{ text: "Understood. I will only answer based on the provided document, or reply with '__NO_ANSWER__' if the answer is not in the document." }]
        }
      ],
      generationConfig: {
        maxOutputTokens: 1000,
        temperature: 0.2, // Low temperature for more factual and strictly grounded responses
      },
    });

    const result = await chat.sendMessage(userMessage);
    const responseText = result.response.text();
    
    if (responseText.trim() === "__NO_ANSWER__") {
      return null;
    }
    
    return responseText.trim();
  } catch (error) {
    console.error("Error communicating with Gemini API:", error);
    return null;
  }
};
