// Shell/layout base del Panel de Administracion (/admin).
// Ofrece navegacion comun para que los 3 integrantes conecten Eventos, Artistas y Recintos.
import { NavLink, Outlet } from "react-router";
import type { AdminNavItem } from "../types/auth";

const ADMIN_SECTIONS: AdminNavItem[] = [
  {
    label: "Eventos",
    to: "/admin/events",
    description: "Administración de cartelera y fechas",
  },
  {
    label: "Artistas",
    to: "/admin/artistas",
    description: "Catálogo de artistas y bandas",
  },
  {
    label: "Recintos",
    to: "/admin/recintos",
    description: "Espacios, sedes y capacidades",
  },
  {
    label: "Usuarios",
    to: "/admin/usuarios",
    description: "Roles y sesiones activas",
  },
];

export const AdminLayout = () => {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-2xl font-bold text-slate-900">Panel de Administración</h2>
        <p className="mt-1 text-sm text-slate-600">
          Seleccioná una sección para gestionar los recursos de la plataforma.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-[240px_1fr]">
        <aside aria-label="Secciones de administración">
          <nav className="flex gap-2 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0">
            {ADMIN_SECTIONS.map((section) => (
              <NavLink
                key={section.to}
                to={section.to}
                className={({ isActive }) =>
                  `shrink-0 rounded-lg border px-4 py-3 text-left transition ${
                    isActive
                      ? "border-brand-600 bg-brand-50 text-brand-700 shadow-xs"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                  }`
                }
              >
                <span className="block text-sm font-semibold">{section.label}</span>
                <span className="mt-0.5 hidden text-xs text-slate-500 md:block">
                  {section.description}
                </span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
