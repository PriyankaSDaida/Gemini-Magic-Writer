import { GoogleGenAI, Type } from "@google/genai";
import { FileAttachment, Suggestion } from "../types";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Drafts new content based on a prompt and optional file attachments.
 * Uses Gemini 3 Pro for complex reasoning and creative writing.
 */
export const draftContent = async (
  prompt: string,
  attachments: FileAttachment[]
): Promise<string> => {
  try {
    const parts: any[] = [];

    // Add attachments
    attachments.forEach((file) => {
      // Strip base64 prefix if present (e.g. "data:image/png;base64,")
      const base64Data = file.data.includes("base64,")
        ? file.data.split("base64,")[1]
        : file.data;

      parts.push({
        inlineData: {
          mimeType: file.type,
          data: base64Data,
        },
      });
    });

    // Add text prompt
    parts.push({
      text: `You are an expert writer and thought partner. 
      Write a high-quality draft based on the following request. 
      Return ONLY the body of the text formatted in clean Markdown (or plain text with paragraphs).
      Do not include "Here is the draft" or standard preambles.
      
      Request: ${prompt}`,
    });

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: { parts },
      config: {
        temperature: 0.7,
      },
    });

    return response.text || "";
  } catch (error) {
    console.error("Drafting error:", error);
    throw error;
  }
};

/**
 * Refines a specific selection of text based on user instruction.
 * Uses Gemini Flash for speed and interactivity.
 */
export const refineSelection = async (
  selectedText: string,
  instruction: string,
  context: string
): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
      You are a slick, intelligent writing assistant.
      
      Context of the document (surrounding text):
      "...${context.slice(0, 500)}..."

      The user wants to change this specific text:
      "${selectedText}"

      Instruction: "${instruction}"

      Return ONLY the rewritten text. Do not add quotes or explanations.
      `,
    });

    return response.text || selectedText;
  } catch (error) {
    console.error("Refinement error:", error);
    throw error;
  }
};

/**
 * Proactively analyzes text for improvements.
 * Uses Gemini Flash-Lite for low-latency, cost-effective background checks.
 */
export const analyzeForSuggestions = async (
  text: string
): Promise<Suggestion[]> => {
  // Don't analyze if text is too short
  if (!text || text.length < 50) return [];

  try {
    const response = await ai.models.generateContent({
      model: "gemini-flash-lite-latest",
      contents: `
      Analyze the following text for improvements in grammar, clarity, or tone.
      Focus on significant improvements, don't be nitpicky.
      If the text is good, return an empty array.
      
      Text to analyze:
      "${text}"
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              originalText: { type: Type.STRING, description: "The exact snippet from the source text to change" },
              suggestion: { type: Type.STRING, description: "The improved version" },
              reason: { type: Type.STRING, description: "Why this change is recommended" },
              type: { type: Type.STRING, enum: ["grammar", "tone", "clarity"] },
            },
            required: ["originalText", "suggestion", "reason", "type"],
          },
        },
      },
    });

    const jsonStr = response.text;
    if (!jsonStr) return [];
    
    const suggestions = JSON.parse(jsonStr);
    // Add IDs for React keys
    return suggestions.map((s: any) => ({ ...s, id: Math.random().toString(36).substring(7) }));

  } catch (error) {
    console.error("Analysis error:", error);
    return [];
  }
};