import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY;

// Initialize the client
const ai = new GoogleGenAI({ apiKey: apiKey });

/**
 * Analyzes a base64 screenshot and a user prompt to provide coding assistance.
 */
export const analyzeScreenAndAssist = async (
  base64Image: string,
  userPrompt: string
): Promise<{ text: string; codeSnippet?: string }> => {
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }

  try {
    const modelId = "gemini-2.5-flash"; // Multimodal, fast
    
    // Construct the prompt parts
    const promptText = userPrompt || "Analyze this screen. If you see code, look for bugs or suggest the next logical lines. If you see a design, provide the React/Tailwind code to build it. Be concise and technical.";
    
    // Clean base64 string if it contains metadata
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          { text: promptText },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64,
            },
          },
        ],
      },
      config: {
        systemInstruction: "You are an expert Autonomous Coding Agent. You look at the user's screen. Your goal is to write code, fix bugs, or explain concepts based ONLY on what you see. If you generate code, enclose it in markdown code blocks.",
      }
    });

    const fullText = response.text || "No analysis generated.";
    
    // Simple extraction of code blocks for the UI
    const codeBlockRegex = /```(?:typescript|javascript|tsx|jsx|css|html)?\n([\s\S]*?)```/;
    const match = fullText.match(codeBlockRegex);
    const codeSnippet = match ? match[1] : undefined;

    return {
      text: fullText,
      codeSnippet
    };

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

/**
 * Chat-only interaction
 */
export const sendChatMessage = async (history: {role: string, parts: {text: string}[]}[], message: string): Promise<string> => {
    if (!apiKey) return "API Key missing.";
    
    // We use a fresh chat instance for simple text-only interactions if no screen is shared
    // However, for this app, we primarily assume screen context. 
    // This is a fallback for text-only queries.
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: { systemInstruction: "You are an expert coding assistant." }
    });
    
    // Note: Re-hydrating history in the new SDK requires careful mapping, 
    // for simplicity in this demo, we are doing a single turn or relying on the screen context function.
    const result = await chat.sendMessage({ message });
    return result.text || "";
}