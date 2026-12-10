// Scaffolding de agente ReAct con LangChain e inicializacion perezosa.
import { createAgent, type BaseMessage } from "langchain";
import { getLlm } from "./llm.js";
import { SYSTEM_PROMPT } from "./prompts.js";
import { tools } from "./tools/index.js";
import { AgentContext, agentContextSchema } from "./context.js";

export type AgentEvent =
  | { type: "token"; text: string }
  | { type: "tool"; name: string; args: Record<string, unknown> };

function buildAgent() {
  return createAgent({
    model: getLlm(),
    tools,
    systemPrompt: SYSTEM_PROMPT,
    contextSchema: agentContextSchema,
  });
}

let agentInstance: ReturnType<typeof buildAgent> | null = null;

function getAgent() {
  if (!agentInstance) {
    agentInstance = buildAgent();
  }
  return agentInstance;
}

export async function* streamAgent(
  message: string,
  context: AgentContext,
  signal: AbortSignal
): AsyncGenerator<AgentEvent> {
  const stream = await getAgent().stream(
    { messages: [{ role: "user", content: message }] },
    { streamMode: ["messages", "updates"], recursionLimit: 10, signal, context }
  );

  for await (const [mode, payload] of stream) {
    if (mode === "messages") {
      const [chunk] = payload as [BaseMessage, unknown];
      if (chunk.type === "ai" && chunk.text) {
        yield { type: "token", text: chunk.text };
      }
      continue;
    }

    for (const update of Object.values(payload as Record<string, { messages?: BaseMessage[] }>)) {
      for (const msg of update?.messages ?? []) {
        if (msg.type === "ai") {
          const calls = "tool_calls" in msg && Array.isArray(msg.tool_calls) ? msg.tool_calls : [];
          for (const call of calls) {
            yield { type: "tool", name: call.name, args: call.args };
          }
        }
      }
    }
  }
}
