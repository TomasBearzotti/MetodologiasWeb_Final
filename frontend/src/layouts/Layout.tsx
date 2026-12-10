// Layout general: cabecera comun y contenedor principal con <Outlet /> para las vistas hijas.
import { Link, Outlet } from "react-router";

export const Layout = () => {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <header className="bg-brand-600 px-6 py-4 text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <Link to="/" className="text-2xl font-bold tracking-tight hover:opacity-90">
            Proyecto Base
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl p-6">
        <Outlet />
      </main>
    </div>
  );
};
