import { Fragment, useCallback, useEffect, useState } from "react";
import { ConfirmModal } from "../../components/ConfirmModal";
import { UserSessionsPanel } from "../../components/admin/UserSessionsPanel";
import { authClient, getAuthErrorMessage, useSession } from "../../lib/auth-client";
import { formatEventDate } from "../../lib/format";
import { useAppDispatch } from "../../store";
import { baseApi } from "../../store/api";
import type { ManagedUser, UserRole, UserSessionItem } from "../../types/auth";

type PendingRevoke =
  | { type: "single"; user: ManagedUser; session: UserSessionItem }
  | { type: "all"; user: ManagedUser };

export const AdminUsers = () => {
  const { data: currentSession } = useSession();
  const dispatch = useAppDispatch();
  const currentUserId = currentSession?.user?.id;
  const currentSessionToken = currentSession?.session?.token;

  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);

  const [updatingRoleUserId, setUpdatingRoleUserId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const [selectedUser, setSelectedUser] = useState<ManagedUser | null>(null);
  const [sessions, setSessions] = useState<UserSessionItem[]>([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const [sessionsError, setSessionsError] = useState<string | null>(null);

  const [pendingRevoke, setPendingRevoke] = useState<PendingRevoke | null>(null);
  const [isRevoking, setIsRevoking] = useState(false);

  const fetchUsers = useCallback(async () => {
    setIsLoadingUsers(true);
    setUsersError(null);
    try {
      const { data, error } = await authClient.admin.listUsers({
        query: { limit: 100 },
      });

      if (error) {
        setUsersError(getAuthErrorMessage(error, "No se pudieron cargar los usuarios."));
        return;
      }

      setUsers((data?.users ?? []) as ManagedUser[]);
    } catch (err) {
      const message = err instanceof Error ? err.message : undefined;
      setUsersError(
        getAuthErrorMessage({ message }, "Error de conexión al consultar los usuarios."),
      );
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  const fetchUserSessions = useCallback(async (user: ManagedUser) => {
    setSelectedUser(user);
    setIsLoadingSessions(true);
    setSessionsError(null);
    try {
      const { data, error } = await authClient.admin.listUserSessions({
        userId: user.id,
      });

      if (error) {
        setSessionsError(
          getAuthErrorMessage(error, "No se pudieron cargar las sesiones del usuario."),
        );
        setSessions([]);
        return;
      }

      setSessions((data?.sessions ?? []) as UserSessionItem[]);
    } catch (err) {
      const message = err instanceof Error ? err.message : undefined;
      setSessionsError(
        getAuthErrorMessage({ message }, "Error de conexión al consultar las sesiones."),
      );
      setSessions([]);
    } finally {
      setIsLoadingSessions(false);
    }
  }, []);

  const handleToggleSessions = (user: ManagedUser) => {
    if (selectedUser?.id === user.id) {
      setSelectedUser(null);
      setSessions([]);
      setSessionsError(null);
      return;
    }
    void fetchUserSessions(user);
  };

  useEffect(() => {
    let active = true;

    const loadInitialUsers = async () => {
      try {
        const { data, error } = await authClient.admin.listUsers({
          query: { limit: 100 },
        });
        if (!active) return;

        if (error) {
          setUsersError(getAuthErrorMessage(error, "No se pudieron cargar los usuarios."));
          return;
        }

        setUsers((data?.users ?? []) as ManagedUser[]);
      } catch (err) {
        if (!active) return;
        const message = err instanceof Error ? err.message : undefined;
        setUsersError(
          getAuthErrorMessage({ message }, "Error de conexión al consultar los usuarios."),
        );
      } finally {
        if (active) setIsLoadingUsers(false);
      }
    };

    void loadInitialUsers();
    return () => {
      active = false;
    };
  }, []);

  const handleRoleChange = async (targetUser: ManagedUser, nextRole: UserRole) => {
    setFeedback(null);

    if (targetUser.id === currentUserId && nextRole !== "admin") {
      setFeedback({
        type: "error",
        message: "No podés quitarte el rol de administrador a vos mismo.",
      });
      return;
    }

    setUpdatingRoleUserId(targetUser.id);
    try {
      const { error } = await authClient.admin.setRole({
        userId: targetUser.id,
        role: nextRole,
      });

      if (error) {
        setFeedback({
          type: "error",
          message: getAuthErrorMessage(error, "No se pudo actualizar el rol del usuario."),
        });
        return;
      }

      setFeedback({
        type: "success",
        message: `Rol de ${targetUser.email} actualizado a "${nextRole}".`,
      });
      await fetchUsers();
    } catch (err) {
      const message = err instanceof Error ? err.message : undefined;
      setFeedback({
        type: "error",
        message: getAuthErrorMessage({ message }, "Error al intentar cambiar el rol."),
      });
    } finally {
      setUpdatingRoleUserId(null);
    }
  };

  const handleConfirmRevoke = async () => {
    if (!pendingRevoke) return;
    setIsRevoking(true);
    setFeedback(null);

    try {
      if (pendingRevoke.type === "single") {
        const { error } = await authClient.admin.revokeUserSession({
          sessionToken: pendingRevoke.session.token,
        });

        if (error) {
          setFeedback({
            type: "error",
            message: getAuthErrorMessage(error, "No se pudo revocar la sesión seleccionada."),
          });
          setPendingRevoke(null);
          return;
        }

        setFeedback({
          type: "success",
          message: `Sesión revocada correctamente para ${pendingRevoke.user.email}.`,
        });
      } else {
        const { error } = await authClient.admin.revokeUserSessions({
          userId: pendingRevoke.user.id,
        });

        if (error) {
          setFeedback({
            type: "error",
            message: getAuthErrorMessage(
              error,
              "No se pudieron revocar las sesiones del usuario.",
            ),
          });
          setPendingRevoke(null);
          return;
        }

        setFeedback({
          type: "success",
          message: `Todas las sesiones de ${pendingRevoke.user.email} fueron revocadas.`,
        });
      }

      const revokedOwnCurrentSession =
        (pendingRevoke.type === "all" && pendingRevoke.user.id === currentUserId) ||
        (pendingRevoke.type === "single" &&
          Boolean(currentSessionToken) &&
          pendingRevoke.session.token === currentSessionToken);

      const targetUser = pendingRevoke.user;
      setPendingRevoke(null);

      if (revokedOwnCurrentSession) {
        dispatch(baseApi.util.resetApiState());
        window.location.replace("/login");
        return;
      }

      await fetchUserSessions(targetUser);
    } catch (err) {
      const message = err instanceof Error ? err.message : undefined;
      setFeedback({
        type: "error",
        message: getAuthErrorMessage({ message }, "Error de conexión al revocar sesiones."),
      });
      setPendingRevoke(null);
    } finally {
      setIsRevoking(false);
    }
  };

  const isRevokingOwnAccount = pendingRevoke?.user.id === currentUserId;

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Usuarios, Roles y Sesiones</h3>
          <p className="text-sm text-slate-600">
            Administrá los permisos de las cuentas registradas y revocá sesiones activas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchUsers()}
          disabled={isLoadingUsers}
          className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
        >
          Actualizar lista
        </button>
      </div>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded-lg border px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {isLoadingUsers && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-sm">
          Cargando usuarios registrados...
        </div>
      )}

      {!isLoadingUsers && usersError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700"
        >
          <p className="font-semibold">No pudimos cargar los usuarios.</p>
          <p className="mt-1 text-sm">{usersError}</p>
          <button
            type="button"
            onClick={() => void fetchUsers()}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Reintentar
          </button>
        </div>
      )}

      {!isLoadingUsers && !usersError && users.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-sm">
          No hay usuarios registrados.
        </div>
      )}

      {!isLoadingUsers && !usersError && users.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full table-fixed divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
              <tr>
                <th className="w-[42%] px-3 py-3 sm:px-4">Usuario</th>
                <th className="w-[22%] px-2 py-3 sm:px-3">Rol</th>
                <th className="hidden w-[18%] px-2 py-3 md:table-cell">Registro</th>
                <th className="w-[18%] px-3 py-3 text-right sm:px-4">Sesiones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((user) => {
                const isSelf = user.id === currentUserId;
                const roleValue: UserRole = user.role === "admin" ? "admin" : "user";
                const isAdminRole = roleValue === "admin";
                const isUpdatingThis = updatingRoleUserId === user.id;
                const isExpanded = selectedUser?.id === user.id;

                const roleSelectClass = isAdminRole
                  ? "border-red-300 bg-red-50 text-red-700 focus:border-red-500"
                  : "border-blue-300 bg-blue-50 text-blue-700 focus:border-blue-500";

                return (
                  <Fragment key={user.id}>
                    <tr className={isExpanded ? "bg-slate-50/90" : "hover:bg-slate-50/70"}>
                      <td className="px-3 py-3 sm:px-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate font-semibold text-slate-900">
                            {user.name}
                          </span>
                          {isSelf && (
                            <span className="inline-flex shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                              Tu cuenta
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-slate-500" title={user.email}>
                          {user.email}
                        </p>
                      </td>

                      <td className="px-2 py-3 sm:px-3">
                        <div className="flex flex-col gap-1">
                          <select
                            aria-label={`Rol de ${user.email}`}
                            value={roleValue}
                            disabled={isSelf || isUpdatingThis}
                            onChange={(e) =>
                              void handleRoleChange(user, e.target.value as UserRole)
                            }
                            className={`w-full max-w-28 rounded-md border px-2 py-1 text-xs font-semibold focus:outline-none disabled:cursor-not-allowed disabled:opacity-75 ${roleSelectClass}`}
                          >
                            <option value="user" className="bg-white text-blue-700">
                              user
                            </option>
                            <option value="admin" className="bg-white text-red-700">
                              admin
                            </option>
                          </select>
                          {isSelf && (
                            <span className="text-[10px] leading-tight text-slate-500">
                              Bloqueado
                            </span>
                          )}
                          {isUpdatingThis && (
                            <span className="text-[10px] text-brand-600">Guardando...</span>
                          )}
                        </div>
                      </td>

                      <td className="hidden px-2 py-3 text-xs text-slate-600 md:table-cell">
                        {formatEventDate(String(user.createdAt))}
                      </td>

                      <td className="px-3 py-3 text-right sm:px-4">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => handleToggleSessions(user)}
                          className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${
                            isExpanded
                              ? "border-brand-600 bg-brand-600 text-white"
                              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span>Sesiones</span>
                          <span aria-hidden="true">{isExpanded ? "▴" : "▾"}</span>
                        </button>
                      </td>
                    </tr>

                    {isExpanded && selectedUser && (
                      <tr className="bg-slate-50/40">
                        <td colSpan={4} className="px-3 pb-4 pt-1 sm:px-4">
                          <UserSessionsPanel
                            user={selectedUser}
                            sessions={sessions}
                            isLoading={isLoadingSessions}
                            error={sessionsError}
                            onRefresh={() => void fetchUserSessions(selectedUser)}
                            onClose={() => {
                              setSelectedUser(null);
                              setSessions([]);
                              setSessionsError(null);
                            }}
                            onRequestRevokeSingle={(sessionItem) =>
                              setPendingRevoke({
                                type: "single",
                                user: selectedUser,
                                session: sessionItem,
                              })
                            }
                            onRequestRevokeAll={() =>
                              setPendingRevoke({ type: "all", user: selectedUser })
                            }
                          />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={Boolean(pendingRevoke)}
        title={
          pendingRevoke?.type === "all"
            ? "Revocar todas las sesiones"
            : "Revocar sesión activa"
        }
        description={
          pendingRevoke?.type === "all"
            ? `¿Seguro que querés cerrar todas las sesiones activas de ${pendingRevoke.user.email}?${
                isRevokingOwnAccount
                  ? " Atención: es tu propia cuenta y también cerrarás tu sesión actual."
                  : " El usuario deberá volver a iniciar sesión en todos sus dispositivos."
              }`
            : `¿Querés revocar la sesión ${pendingRevoke?.session.id.slice(0, 10) ?? ""}… de ${
                pendingRevoke?.user.email ?? ""
              }?${
                isRevokingOwnAccount
                  ? " Si corresponde a tu navegador actual, perderás la sesión inmediatamente."
                  : ""
              }`
        }
        confirmLabel={
          pendingRevoke?.type === "all" ? "Revocar todas" : "Confirmar revocación"
        }
        cancelLabel="Cancelar"
        variant={pendingRevoke?.type === "all" ? "danger" : "warning"}
        isLoading={isRevoking}
        onConfirm={() => void handleConfirmRevoke()}
        onCancel={() => setPendingRevoke(null)}
      />
    </section>
  );
};
