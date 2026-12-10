// Arbol de rutas centralizado (data router).
// Rutas publicas (/, /login, /register) y panel administrativo protegido por sesion y rol (/admin/*).
import { createBrowserRouter, Navigate } from "react-router";
import { Layout } from "../layouts/Layout";
import { AdminLayout } from "../layouts/AdminLayout";
import { ProtectedRoute } from "./ProtectedRoute";
import { Home } from "../pages/Home";
import { Login } from "../pages/Login";
import { Register } from "../pages/Register";
import { NotFound } from "../pages/NotFound";
import { AdminEvents } from "../pages/admin/AdminEvents";
import { AdminArtists } from "../pages/admin/AdminArtists";
import { AdminVenues } from "../pages/admin/AdminVenues";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      {
        element: <ProtectedRoute roles={["admin"]} redirectTo="/" />,
        children: [
          {
            path: "admin",
            element: <AdminLayout />,
            children: [
              { index: true, element: <Navigate to="/admin/eventos" replace /> },
              { path: "eventos", element: <AdminEvents /> },
              { path: "artistas", element: <AdminArtists /> },
              { path: "recintos", element: <AdminVenues /> },
              { path: "*", element: <NotFound /> },
            ],
          },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
