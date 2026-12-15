import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getErrorMessage } from "../lib/api";
import {
  useSendAgentMessageMutation,
  type ChatHistoryItem,
} from "../store/agentApi";

interface DisplayMessage extends ChatHistoryItem {
  id: string;
  toolsUsed?: string[];
}

const QUICK_SUGGESTIONS = [
  "¿Qué eventos hay disponibles?",
  "Mostrame eventos baratos (menos de $15.000)",
  "¿Hay algún evento gratis?",
  "¿Cuáles son los artistas más escuchados?",
];

export const AgentChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [sendAgentMessage, { isLoading }] = useSendAgentMessageMutation();
  const scrollAnchorRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    scrollAnchorRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const handleSend = async (rawText?: string) => {
    const trimmed = (rawText ?? input).trim();
    if (!trimmed || isLoading) return;

    setErrorMessage(null);
    if (!rawText) {
      setInput("");
    }

    const historyPayload: ChatHistoryItem[] = messages.slice(-20).map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    const userMsg: DisplayMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);

    try {
      const response = await sendAgentMessage({
        message: trimmed,
        history: historyPayload,
      }).unwrap();

      const assistantMsg: DisplayMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: response.reply,
        toolsUsed: response.toolsUsed,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setErrorMessage(getErrorMessage(err));
    }
  };

  const handleClear = () => {
    setMessages([]);
    setErrorMessage(null);
    setInput("");
  };

  return (
    <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
      {isOpen && (
        <section
          aria-label="Asistente IA de EventPass"
          className="mb-3 flex h-[32rem] max-h-[calc(100vh-6rem)] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 bg-brand-600 px-4 py-3 text-white">
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold">Asistente EventPass</h2>
              <p className="truncate text-xs text-white/80">
                Consultá la cartelera real con IA
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={isLoading}
                  className="rounded-md bg-white/15 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-white/25 disabled:opacity-50"
                >
                  Limpiar
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Cerrar asistente"
                className="rounded-md p-1 text-white/90 transition hover:bg-white/15 hover:text-white"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-4">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-700 shadow-xs">
                  <p className="font-semibold text-slate-900">¡Hola! Soy el asistente de EventPass.</p>
                  <p className="mt-1 text-xs text-slate-600">
                    Preguntame por recitales, obras de teatro, precios o entradas disponibles.
                    Consulto siempre la cartelera real en vivo.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-500">Sugerencias rápidas:</p>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        disabled={isLoading}
                        onClick={() => void handleSend(suggestion)}
                        className="rounded-full border border-brand-200 bg-white px-3 py-1.5 text-left text-xs font-medium text-brand-700 transition hover:border-brand-300 hover:bg-brand-50 disabled:opacity-50"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-xs ${
                      msg.role === "user"
                        ? "rounded-br-sm bg-brand-600 text-white"
                        : "rounded-bl-sm border border-slate-200 bg-white text-slate-800"
                    }`}
                  >
                    {msg.role === "assistant" ? (
                      <div className="prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0.5 prose-strong:text-slate-900">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    )}

                    {msg.role === "assistant" && msg.toolsUsed && msg.toolsUsed.length > 0 && (
                      <p className="mt-2 border-t border-slate-100 pt-1.5 text-[10px] text-slate-400">
                        Datos consultados: {msg.toolsUsed.join(", ")}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}

            {isLoading && (
              <div className="flex justify-start">
                <div
                  role="status"
                  aria-live="polite"
                  className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 shadow-xs"
                >
                  <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
                  Pensando...
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
              >
                {errorMessage}
              </div>
            )}

            <div ref={scrollAnchorRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void handleSend();
            }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              maxLength={1000}
              disabled={isLoading}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Preguntá sobre eventos, precios..."
              aria-label="Escribir mensaje para el asistente"
              className="flex-1 rounded-lg border border-slate-300 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:bg-white focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || input.trim().length === 0}
              className="rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Enviar
            </button>
          </form>
        </section>
      )}

      {/* Floating toggle button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Cerrar asistente IA" : "Abrir asistente IA de EventPass"}
        className="ml-auto flex items-center gap-2 rounded-full bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-brand-700 focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 focus:outline-none"
      >
        <svg
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8.625 9.75a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 0 1 .778-.332 48.294 48.294 0 0 0 5.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z"
          />
        </svg>
        <span className="hidden sm:inline">{isOpen ? "Cerrar chat" : "Asistente IA"}</span>
      </button>
    </div>
  );
};
