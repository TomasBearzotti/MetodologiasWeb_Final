// Layout general con Navbar responsivo adaptado al estado de sesion y rol.
import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router";
import { AgentChatWidget } from "../components/AgentChatWidget";
import { signOut, useSession } from "../lib/auth-client";
import { useAppDispatch } from "../store";
import { baseApi } from "../store/api";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition ${
    isActive ? "bg-white/20 text-white" : "text-white/90 hover:bg-white/10 hover:text-white"
  }`;

export const Layout = () => {
  const { data: session, isPending } = useSession();
  const dispatch = useAppDispatch();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const user = session?.user;
  const isAdmin = user?.role === "admin";

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await signOut();
      dispatch(baseApi.util.resetApiState());
      window.location.replace("/");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <header className="bg-brand-600 text-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              to="/"
              onClick={closeMenu}
              className="text-xl font-bold tracking-tight hover:opacity-90"
            >
              EventPass
            </Link>

            <nav aria-label="Navegación principal" className="hidden items-center gap-1 md:flex">
              <NavLink to="/" end className={navLinkClass}>
                Inicio
              </NavLink>
              <NavLink to="/artists" className={navLinkClass}>
                Artistas
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={navLinkClass}>
                  Panel Admin
                </NavLink>
              )}
            </nav>
          </div>

          {/* Acciones de sesion en escritorio */}
          <div className="hidden items-center gap-2 md:flex">
            {isPending ? (
              <span className="px-3 py-2 text-xs text-white/75">Cargando...</span>
            ) : user ? (
              <>
                <span className="max-w-44 truncate text-sm text-white/90" title={user.email}>
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={signingOut}
                  className="rounded-md bg-white/15 px-3 py-2 text-sm font-medium text-white transition hover:bg-white/25 disabled:opacity-60"
                >
                  {signingOut ? "Saliendo..." : "Cerrar Sesión"}
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navLinkClass}>
                  Iniciar Sesión
                </NavLink>
                <NavLink
                  to="/register"
                  className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
                >
                  Registrarse
                </NavLink>
              </>
            )}
          </div>

          {/* Boton menu hamburguesa en movil */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
            className="inline-flex items-center justify-center rounded-md p-2 text-white hover:bg-white/10 focus:outline-none md:hidden"
          >
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              aria-hidden="true"
            >
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Menu desplegable en movil */}
        {menuOpen && (
          <nav
            id="mobile-nav"
            aria-label="Navegación móvil"
            className="border-t border-white/15 px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              <NavLink to="/" end onClick={closeMenu} className={navLinkClass}>
                Inicio / Cartelera
              </NavLink>
              <NavLink to="/artists" onClick={closeMenu} className={navLinkClass}>
                Artistas
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" onClick={closeMenu} className={navLinkClass}>
                  Panel Admin
                </NavLink>
              )}

              <div className="mt-2 border-t border-white/15 pt-2">
                {isPending ? (
                  <span className="block px-3 py-2 text-xs text-white/75">Cargando...</span>
                ) : user ? (
                  <div className="flex flex-col gap-2">
                    <span className="px-3 text-xs text-white/80">
                      Sesión iniciada como <strong>{user.name}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        closeMenu();
                        void handleLogout();
                      }}
                      disabled={signingOut}
                      className="w-full rounded-md bg-white/15 px-3 py-2 text-left text-sm font-medium text-white transition hover:bg-white/25 disabled:opacity-60"
                    >
                      {signingOut ? "Saliendo..." : "Cerrar Sesión"}
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1">
                    <NavLink to="/login" onClick={closeMenu} className={navLinkClass}>
                      Iniciar Sesión
                    </NavLink>
                    <NavLink to="/register" onClick={closeMenu} className={navLinkClass}>
                      Registrarse
                    </NavLink>
                  </div>
                )}
              </div>
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <Outlet />
      </main>

      <AgentChatWidget />
    </div>
  );
};
