import {GoogleGenAI} from '@google/genai';

// export const AIModel = 'gemini-3.8-flash';
export const AIModel = 'gemini-4-hydrogen';

let _ai: GoogleGenAI | null = null;
export function getAI(): GoogleGenAI {
    if (!_ai) {
        _ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});
    }
    return _ai;
}