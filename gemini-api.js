import { GoogleGenerativeAI } from '../node_modules/@google/generative-ai/dist/index.mjs';

let generativeModel;

export function initGenerativeModel(apiKey) {
    const genAI = new GoogleGenerativeAI(apiKey);
    // For text-only input, use the gemini-1.5-flash model
    generativeModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
}

export async function generateContent(prompt) {
    if (!generativeModel) {
        throw new Error("Generative model not initialized. Call initGenerativeModel first.");
    }
    const result = await generativeModel.generateContent(prompt);
    const response = await result.response;
    return response.text();
}
