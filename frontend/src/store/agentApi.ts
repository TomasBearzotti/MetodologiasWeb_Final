import { baseApi } from "./api";

export interface ChatHistoryItem {
  role: "user" | "assistant";
  content: string;
}

export interface AgentChatRequest {
  message: string;
  history?: ChatHistoryItem[];
}

export interface AgentChatResponse {
  reply: string;
  toolsUsed?: string[];
}

export const agentApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    sendAgentMessage: build.mutation<AgentChatResponse, AgentChatRequest>({
      query: (body) => ({
        url: "/agent/chat",
        method: "POST",
        data: body,
      }),
    }),
  }),
});

export const { useSendAgentMessageMutation } = agentApi;
