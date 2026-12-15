// Agente ReAct con LangChain + Gemini e inicializacion perezosa.
import { createAgent, type BaseMessage } from "langchain";
import { AgentHttpError, getLlm } from "./llm.js";
import { SYSTEM_PROMPT } from "./prompts.js";
import { tools } from "./tools/index.js";

export interface ChatHistoryMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AgentChatResult {
  reply: string;
  toolsUsed: string[];
}

function buildAgent() {
  return createAgent({
    model: getLlm(),
    tools,
    systemPrompt: SYSTEM_PROMPT,
  });
}

let agentInstance: ReturnType<typeof buildAgent> | null = null;

function getAgent() {
  if (!agentInstance) {
    agentInstance = buildAgent();
  }
  return agentInstance;
}

function extractTextContent(message: BaseMessage | undefined): string {
  if (!message) return "";
  if (typeof message.content === "string") {
    return message.content.trim();
  }
  if (Array.isArray(message.content)) {
    return message.content
      .map((block) => {
        if (typeof block === "string") return block;
        if (block && typeof block === "object" && "text" in block && typeof block.text === "string") {
          return block.text;
        }
        return "";
      })
      .join("")
      .trim();
  }
  if ("text" in message && typeof message.text === "string") {
    return message.text.trim();
  }
  return "";
}

export async function runAgentChat(params: {
  message: string;
  history?: ChatHistoryMessage[];
}): Promise<AgentChatResult> {
  const agent = getAgent();
  const safeHistory = (params.history ?? []).slice(-20);

  const inputMessages = [
    ...safeHistory.map((item) => ({
      role: item.role,
      content: item.content,
    })),
    {
      role: "user" as const,
      content: params.message,
    },
  ];

  try {
    const result = await agent.invoke(
      { messages: inputMessages },
      {
        recursionLimit: 10,
        signal: AbortSignal.timeout(30_000),
      },
    );

    const messages = (result?.messages ?? []) as BaseMessage[];
    const toolsUsedSet = new Set<string>();

    for (const msg of messages) {
      if ("tool_calls" in msg && Array.isArray(msg.tool_calls)) {
        for (const call of msg.tool_calls) {
          if (call && typeof call.name === "string" && call.name.length > 0) {
            toolsUsedSet.add(call.name);
          }
        }
      }
    }

    const lastAiMessage = [...messages]
      .reverse()
      .find((msg) => msg.type === "ai" && extractTextContent(msg).length > 0);

    const reply =
      extractTextContent(lastAiMessage) ||
      "No pude generar una respuesta en este momento. Intentá reformular tu consulta sobre la cartelera.";

    return {
      reply,
      toolsUsed: Array.from(toolsUsedSet),
    };
  } catch (error) {
    if (error instanceof AgentHttpError) {
      throw error;
    }

    console.error("[agent] Error invocando al proveedor LLM:", error);
    throw new AgentHttpError(
      "El asistente IA no pudo procesar tu consulta en este momento. Intentá nuevamente en unos segundos.",
      502,
    );
  }
}
