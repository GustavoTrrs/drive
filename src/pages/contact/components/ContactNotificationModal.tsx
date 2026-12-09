import { useEffect, useMemo, useState } from "react";
import { Bell, Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  getContactNotificationSettings,
  updateContactNotificationSettings,
  type ContactNotificationUser,
} from "@/services/contactNotifications.service";

type ContactNotificationModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (count: number) => void;
};

export function ContactNotificationModal({
  isOpen,
  onClose,
  onSaved,
}: ContactNotificationModalProps) {
  const [users, setUsers] = useState<ContactNotificationUser[] | null>(null);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    let active = true;

    getContactNotificationSettings()
      .then((data) => {
        if (!active) return;
        setUsers(data.available);
        setSelected(new Set(data.recipients.map((user) => user.id)));
      })
      .catch(() => {
        if (active) setError("Não foi possível carregar os usuários.");
      });

    return () => {
      active = false;
    };
  }, [isOpen]);

  const loading = isOpen && users === null && !error;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = users ?? [];
    if (!term) return list;
    return list.filter((user) =>
      `${user.nome} ${user.email}`.toLowerCase().includes(term)
    );
  }, [users, search]);

  function toggle(userId: number) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(userId)) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });
  }

  async function save() {
    setSaving(true);
    try {
      const data = await updateContactNotificationSettings([...selected]);
      if (data.recipients.length === 0) {
        toast.success("Sem membros selecionados: o aviso volta ao e-mail padrão.");
      } else {
        toast.success(
          `Aviso configurado para ${data.recipients.length} ${
            data.recipients.length === 1 ? "membro" : "membros"
          }.`
        );
      }
      onSaved?.(data.recipients.length);
      onClose();
    } catch {
      toast.error("Não foi possível salvar os destinatários.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Quem recebe os contatos"
      width="2xl"
    >
      <div className="space-y-4">
        <p className="text-sm leading-6 text-brand-950/80 dark:text-white/80">
          Selecione os membros que devem receber um e-mail quando o site receber
          um novo contato.
        </p>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/40 dark:text-white/40" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nome ou e-mail"
            className="h-10 pl-9"
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-brand-950/70 dark:text-white/70">
            <Loader2 className="size-4 animate-spin" />
            Carregando usuários...
          </div>
        ) : error ? (
          <p className="py-8 text-center text-sm font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        ) : filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-brand-950/70 dark:text-white/70">
            Nenhum usuário encontrado.
          </p>
        ) : (
          <div className="max-h-80 overflow-y-auto rounded-admin border border-brand-blue-100 dark:border-admin-border">
            {filtered.map((user) => (
              <label
                key={user.id}
                className="flex cursor-pointer items-center gap-3 border-b border-brand-blue-100 px-4 py-3 transition-colors last:border-b-0 hover:bg-brand-blue-50/60 dark:border-admin-border dark:hover:bg-admin-surface-soft"
              >
                <Checkbox
                  checked={selected.has(user.id)}
                  onCheckedChange={() => toggle(user.id)}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-brand-950 dark:text-white">
                    {user.nome}
                  </span>
                  <span className="block truncate text-xs text-brand-950/70 dark:text-white/70">
                    {user.email}
                  </span>
                </span>
              </label>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-medium text-brand-950/70 dark:text-white/70">
            {selected.size} selecionado{selected.size === 1 ? "" : "s"}
          </span>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSelected(new Set())}
              disabled={saving || selected.size === 0}
              className="inline-flex h-10 items-center justify-center rounded-admin border border-brand-blue-200 bg-white px-4 text-sm font-semibold text-brand-blue transition-colors hover:bg-brand-blue-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-admin-border dark:bg-admin-surface dark:text-brand-300 dark:hover:bg-admin-surface-soft"
            >
              Limpar
            </button>
            <button
              type="button"
              onClick={save}
              disabled={saving || loading || Boolean(error)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-admin bg-brand-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-deep disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Bell className="size-4" />
              )}
              {saving ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </div>

        <p className="rounded-admin border border-brand-blue-100 bg-brand-blue-50/70 px-4 py-3 text-xs leading-5 text-brand-950/80 dark:border-brand-electric/30 dark:bg-brand-electric/10 dark:text-white/80">
          Se nenhum membro for selecionado, o aviso continua indo para o e-mail
          padrão configurado no servidor.
        </p>
      </div>
    </Modal>
  );
}
