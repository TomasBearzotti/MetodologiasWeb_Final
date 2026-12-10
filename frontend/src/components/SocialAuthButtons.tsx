import { useState } from "react";
import { getAuthErrorMessage, signIn } from "../lib/auth-client";

type SocialProvider = "google" | "github";

interface SocialAuthButtonsProps {
  callbackURL?: string;
  disabled?: boolean;
  onError: (message: string) => void;
}

export const SocialAuthButtons = ({
  callbackURL = "/",
  disabled = false,
  onError,
}: SocialAuthButtonsProps) => {
  const [loadingProvider, setLoadingProvider] = useState<SocialProvider | null>(null);

  const handleSocialLogin = async (provider: SocialProvider) => {
    setLoadingProvider(provider);
    try {
      const { error } = await signIn.social({
        provider,
        callbackURL,
      });

      if (error) {
        onError(
          getAuthErrorMessage(
            error,
            `No pudimos continuar con ${provider === "google" ? "Google" : "GitHub"}. Intentá nuevamente.`,
          ),
        );
        setLoadingProvider(null);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : undefined;
      onError(
        getAuthErrorMessage(
          { message },
          `No pudimos conectarnos con ${provider === "google" ? "Google" : "GitHub"}. Verificá tu conexión.`,
        ),
      );
      setLoadingProvider(null);
    }
  };

  const isBusy = disabled || loadingProvider !== null;

  return (
    <div className="mt-5">
      <div className="relative flex items-center py-2">
        <div className="grow border-t border-slate-200" />
        <span className="mx-3 shrink-0 text-xs font-medium text-slate-500">o continuá con</span>
        <div className="grow border-t border-slate-200" />
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => void handleSocialLogin("google")}
          disabled={isBusy}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3a7.17 7.17 0 0 1-10.68-3.77H1.39v3.1A12 12 0 0 0 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.38 14.32a7.2 7.2 0 0 1 0-4.64v-3.1H1.39a12 12 0 0 0 0 10.84l3.99-3.1Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.39 6.58l3.99 3.1A7.16 7.16 0 0 1 12 4.75Z"
            />
          </svg>
          {loadingProvider === "google" ? "Conectando..." : "Google"}
        </button>

        <button
          type="button"
          onClick={() => void handleSocialLogin("github")}
          disabled={isBusy}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
            />
          </svg>
          {loadingProvider === "github" ? "Conectando..." : "GitHub"}
        </button>
      </div>
    </div>
  );
};
