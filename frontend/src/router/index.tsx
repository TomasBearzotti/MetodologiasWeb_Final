// Arbol de rutas centralizado (data router).
import { createBrowserRouter, Navigate } from "react-router";
import { Layout } from "../layouts/Layout";
import { AdminLayout } from "../layouts/AdminLayout";
import { ProtectedRoute } from "./ProtectedRoute";
import { Home } from "../pages/Home";
import { EventDetail } from "../pages/EventDetail";
import { Artists } from "../pages/Artists";
import { ArtistDetail } from "../pages/ArtistDetail";
import { Venues } from "../pages/Venues";
import { VenueDetail } from "../pages/VenueDetail";
import { Login } from "../pages/Login";
import { Register } from "../pages/Register";
import { NotFound } from "../pages/NotFound";
import { AdminEvents } from "../pages/admin/AdminEvents";
import { AdminArtists } from "../pages/admin/AdminArtists";
import { AdminVenues } from "../pages/admin/AdminVenues";
import { AdminUsers } from "../pages/admin/AdminUsers";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: "events/:id", element: <EventDetail /> },
      { path: "artists", element: <Artists /> },
      { path: "artists/:id", element: <ArtistDetail /> },
      { path: "venues", element: <Venues /> },
      { path: "venues/:id", element: <VenueDetail /> },
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      {
        element: <ProtectedRoute roles={["admin"]} redirectTo="/" />,
        children: [
          {
            path: "admin",
            element: <AdminLayout />,
            children: [
              { index: true, element: <Navigate to="/admin/events" replace /> },
              { path: "events", element: <AdminEvents /> },
              { path: "eventos", element: <Navigate to="/admin/events" replace /> },
              { path: "artistas", element: <AdminArtists /> },
              { path: "recintos", element: <AdminVenues /> },
              { path: "usuarios", element: <AdminUsers /> },
              { path: "sesiones", element: <Navigate to="/admin/usuarios" replace /> },
              { path: "*", element: <NotFound /> },
            ],
          },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
