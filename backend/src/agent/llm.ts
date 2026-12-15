// Modelo LLM Google Gemini con inicializacion perezosa.
// No exige GEMINI_API_KEY al importar el modulo: solo se instancia al invocar getLlm().
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

export class AgentHttpError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "AgentHttpError";
    this.statusCode = statusCode;
  }
}

let llmInstance: ChatGoogleGenerativeAI | null = null;

export function getLlm(): ChatGoogleGenerativeAI {
  if (!llmInstance) {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new AgentHttpError(
        "El asistente IA no está configurado en el servidor (falta GEMINI_API_KEY).",
        503,
      );
    }

    const model = process.env.LLM_MODEL?.trim() || "gemini-2.5-flash";
    llmInstance = new ChatGoogleGenerativeAI({
      apiKey,
      model,
      temperature: 0,
    });
    console.log(`[llm] Gemini listo: model=${model}`);
  }

  return llmInstance;
}
