import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, ExternalLink, Trash2, X } from "lucide-react";
import {
  deleteUser,
  getAllUsers,
  updateUserRole,
  type UserBackend,
} from "@/services/users.service";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("pt-BR");
}

function getErrorMessage(error: unknown, fallback: string) {
  const maybe = error as { response?: { data?: { message?: string } } };
  return maybe?.response?.data?.message || fallback;
}

function primaryRole(user: UserBackend) {
  return user.roles.includes("ADMIN") ? "ADMIN" : user.roles[0] ?? "BASIC";
}

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserBackend[]>([]);
  const [loading, setLoading] = useState(false);
  const [roleBusy, setRoleBusy] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserBackend | null>(null);

  const load = useCallback(async () => {
    try {
      setUsers(await getAllUsers());
    } catch {
      /* */
    }
  }, []);

  useEffect(() => {
    let active = true;
    getAllUsers()
      .then((data) => {
        if (active) setUsers(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleRoleChange(target: UserBackend, role: string) {
    if (primaryRole(target) === role) return;
    setRoleBusy(target.id);
    try {
      await updateUserRole(target.id, role);
      toast.success("Role atualizada!");
      await load();
    } catch (e: unknown) {
      toast.error(getErrorMessage(e, "Erro ao atualizar role."));
    } finally {
      setRoleBusy(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteUser(deleteTarget.id);
      toast.success("Usuario excluido!");
      setDeleteTarget(null);
      await load();
    } catch (e: unknown) {
      toast.error(getErrorMessage(e, "Erro ao excluir usuario."));
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-10 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-d3-navy dark:text-white">
          Usuarios
        </h1>
        <p className="mt-1 text-base text-brand-950/80 dark:text-white/90">
          Contas de acesso, permissoes e vinculo com o perfil publico.
        </p>
      </div>

      <div className="space-y-3">
        {loading && (
          <p className="py-10 text-center text-sm text-brand-950/80 dark:text-white/90">
            Carregando...
          </p>
        )}
        {!loading && users.length === 0 && (
          <p className="py-10 text-center text-sm text-brand-950/80 dark:text-white/90">
            Nenhum usuario encontrado.
          </p>
        )}
        {users.map((userItem) => {
          const self = userItem.email === currentUser?.email;
          const role = primaryRole(userItem);
          return (
            <div
              key={userItem.id}
              className="flex flex-col gap-4 rounded-admin border border-gray-100 bg-white px-5 py-4 transition-all hover:border-d3-purple/30 dark:border-admin-border dark:bg-admin-surface dark:hover:border-brand-electric/40 md:flex-row md:items-center md:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-semibold text-d3-navy dark:text-white">
                    {userItem.nome || "Sem nome"}
                  </span>
                  {self && (
                    <span className="rounded-admin border border-brand-blue-200 bg-brand-blue-50 px-2 py-0.5 text-[10px] font-semibold text-brand-blue dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-brand-blue-200">
                      voce
                    </span>
                  )}
                  {userItem.hasMember && (
                    <span className="rounded-admin border border-violet-200 bg-violet-50 px-2 py-0.5 text-[10px] font-semibold text-violet-700 dark:border-brand-magenta/40 dark:bg-brand-magenta/15 dark:text-brand-200">
                      membro
                    </span>
                  )}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-3">
                  <span className="text-xs text-brand-950/80 dark:text-white/90">
                    {userItem.email}
                  </span>
                  <span className="text-xs text-brand-700 dark:text-white/90">
                    {userItem.emailVerified ? (
                      <Check className="inline h-3 w-3 text-emerald-500" />
                    ) : (
                      <X className="inline h-3 w-3 text-red-400" />
                    )}{" "}
                    {userItem.emailVerified ? "Verificado" : "Nao verificado"}
                  </span>
                  <span className="text-xs text-brand-700 dark:text-white/90">
                    Criado {fmtDate(userItem.createdAt)}
                  </span>
                  {userItem.hasMember && userItem.memberId != null && (
                    <Link
                      to="/admin/members"
                      className="inline-flex items-center gap-1 text-xs font-medium text-brand-blue hover:underline"
                    >
                      Ver membro
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={role}
                  disabled={self || roleBusy === userItem.id}
                  onChange={(event) =>
                    handleRoleChange(userItem, event.target.value)
                  }
                  title={
                    self
                      ? "Nao e possivel alterar sua propria role"
                      : role === "ADMIN"
                        ? "Admin"
                        : "Basico"
                  }
                  className="h-9 rounded-admin border border-gray-200 bg-white px-2 text-xs font-semibold text-d3-navy disabled:cursor-not-allowed disabled:opacity-50 dark:border-brand-electric/30 dark:bg-brand-electric/15 dark:text-white/90"
                >
                  <option value="BASIC">BASIC</option>
                  <option value="ADMIN">ADMIN</option>
                </select>

                <button
                  onClick={() => {
                    if (userItem.hasMember) {
                      toast.error(
                        "Este usuario possui membro. Exclua o perfil em Membros."
                      );
                      return;
                    }
                    if (self) {
                      toast.error("Nao e possivel excluir a propria conta.");
                      return;
                    }
                    setDeleteTarget(userItem);
                  }}
                  disabled={userItem.hasMember || self}
                  title={
                    userItem.hasMember
                      ? "Exclua o perfil em Membros"
                      : self
                        ? "Nao e possivel excluir a propria conta"
                        : "Excluir usuario"
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-admin text-brand-950/80 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Excluir usuario"
        message={`Excluir "${deleteTarget?.nome || deleteTarget?.email}"?`}
      />
    </div>
  );
}
