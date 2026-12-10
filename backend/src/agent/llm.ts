// Modelo LLM con inicializacion perezosa.
// No exige GROQ_API_KEY al importar el modulo: se instancia al invocar getLlm().
import { ChatGroq } from "@langchain/groq";

let llmInstance: ChatGroq | null = null;

export function getLlm(): ChatGroq {
  if (!llmInstance) {
    const model = process.env.GROQ_MODEL ?? "openai/gpt-oss-20b";
    llmInstance = new ChatGroq({ model, temperature: 0, streaming: true });
    console.log(`[llm] Groq listo: model=${model} streaming=true`);
  }
  return llmInstance;
}
