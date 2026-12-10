// Roles gestionados por el plugin admin de Better Auth.
export type UserRole = "admin" | "user";

export interface AdminNavItem {
  label: string;
  to: string;
  description: string;
}
