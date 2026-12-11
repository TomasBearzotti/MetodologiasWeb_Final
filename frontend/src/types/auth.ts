// Roles gestionados por el plugin admin de Better Auth.
export type UserRole = "admin" | "user";

export interface AdminNavItem {
  label: string;
  to: string;
  description: string;
}

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  createdAt: Date | string;
}

export interface UserSessionItem {
  id: string;
  token: string;
  userId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: Date | string;
  expiresAt: Date | string;
}
