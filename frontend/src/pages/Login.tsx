import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { getAuthErrorMessage, signIn, useSession } from "../lib/auth-client";
import { loginSchema, type LoginFormValues } from "../schemas/auth.schema";
import { SocialAuthButtons } from "../components/SocialAuthButtons";

interface LocationState {
  from?: { pathname?: string };
}

export const Login = () => {
  const { data: session, isPending } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  if (!isPending && session) {
    return <Navigate to="/" replace />;
  }

  const from = (location.state as LocationState | null)?.from?.pathname || "/";

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const { error } = await signIn.email({
        email: values.email,
        password: values.password,
      });

      if (error) {
        setServerError(getAuthErrorMessage(error, "El email o la contraseña son incorrectos."));
        return;
      }

      navigate(from, { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : undefined;
      setServerError(
        getAuthErrorMessage(
          { message },
          "No pudimos iniciar sesión. Verificá tu conexión e intentá nuevamente.",
        ),
      );
    }
  };

  return (
    <section className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Iniciar Sesión</h2>
        <p className="mt-1 text-sm text-slate-600">
          Ingresá tus credenciales para acceder a tu cuenta.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none aria-[invalid=true]:border-red-500"
            placeholder="tu@email.com"
          />
          {errors.email && (
            <p role="alert" className="mt-1 text-xs font-medium text-red-600">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="login-password" className="block text-sm font-medium text-slate-700">
            Contraseña
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none aria-[invalid=true]:border-red-500"
            placeholder="••••••••"
          />
          {errors.password && (
            <p role="alert" className="mt-1 text-xs font-medium text-red-600">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Ingresando..." : "Iniciar Sesión"}
        </button>
      </form>

      <SocialAuthButtons
        callbackURL={from}
        disabled={isSubmitting}
        onError={(message) => setServerError(message)}
      />

      <p className="mt-6 text-center text-sm text-slate-600">
        ¿Todavía no tenés cuenta?{" "}
        <Link to="/register" className="font-medium text-brand-600 hover:underline">
          Registrate acá
        </Link>
      </p>
    </section>
  );
};
