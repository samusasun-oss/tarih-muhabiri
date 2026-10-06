// lib/gemini.ts
// Sunucu tarafı Gemini istemcisi
import { GoogleGenAI } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
  console.warn("UYARI: GEMINI_API_KEY ortam değişkeni tanımlı değil.");
}

export const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});
