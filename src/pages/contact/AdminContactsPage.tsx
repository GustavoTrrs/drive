import { useState, useEffect } from "react";
import { getContacts, deleteContact, type ContactMessage } from "@/services/contacts.service";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { ContactNotificationModal } from "@/pages/contact/components/ContactNotificationModal";
import { useAuth } from "@/contexts/AuthContext";
import { Bell, Mail, Phone, Building2, MapPin, Trash2, Eye } from "lucide-react";
import { toast } from "sonner";

function fmtDate(d: string) {
  return new Date(d).toLocaleString("pt-BR");
}

export default function AdminContactsPage() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission("CONTACTS_MANAGE");
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reloadToken, setReloadToken] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [notificationOpen, setNotificationOpen] = useState(false);

  useEffect(() => {
    let active = true;
    getContacts(page, 10)
      .then((data) => {
        if (!active) return;
        setContacts(data.content);
        setTotalPages(data.totalPages || 1);
      })
      .catch(() => {
        /* */
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, reloadToken]);

  function changePage(nextPage: number) {
    if (nextPage === page) return;
    setLoading(true);
    setPage(nextPage);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    await deleteContact(deleteTarget.id);
    toast.success("Mensagem excluída com sucesso!");
    setDeleteTarget(null);
    setLoading(true);
    setReloadToken((token) => token + 1);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="mt-2 font-heading text-3xl font-bold text-brand-950 dark:text-white sm:text-4xl">
            Mensagens de contato
          </h1>
          <p className="mt-2 text-base text-brand-950/80 dark:text-white/90">
            Mensagens recebidas pelo formulário do site.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => setNotificationOpen(true)}
            className="inline-flex items-center gap-2 rounded-admin border border-brand-blue-200 bg-white px-4 py-2.5 text-sm font-semibold text-brand-blue transition-colors hover:bg-brand-blue-50 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-brand-300 dark:hover:bg-brand-electric/20"
          >
            <Bell className="size-4" />
            Quem recebe
          </button>
        )}
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="space-y-3" aria-busy="true">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-24 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
              />
            ))}
          </div>
        ) : contacts.length === 0 ? (
          <p className="py-10 text-center text-sm text-brand-950/80 dark:text-white/90">
            Nenhuma mensagem recebida.
          </p>
        ) : (
          contacts.map((msg) => (
            <div
              key={msg.id}
              className="rounded-admin border border-brand-blue-100 bg-white shadow-card transition-all hover:border-brand-blue-200 dark:border-admin-border dark:bg-admin-surface dark:hover:border-brand-magenta/50"
            >
              <div className="flex items-center justify-between px-5 py-4">
                <div
                  className="min-w-0 flex-1 cursor-pointer"
                  onClick={() =>
                    setExpandedId(expandedId === msg.id ? null : msg.id)
                  }
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-heading text-base font-semibold text-brand-950 dark:text-white">
                      {msg.nome}
                    </span>
                    <span className="text-sm text-brand-950/80 dark:text-white/90">
                      {msg.email}
                    </span>
                    <span className="rounded-admin border border-brand-blue-200 bg-brand-blue-50 px-2 py-0.5 text-xs font-medium text-brand-blue dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-brand-blue-200">
                      {msg.assunto}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-4">
                    <span className="flex items-center gap-1 text-[11px] font-medium text-brand-950/80 dark:text-white/90">
                      <Mail className="size-3" /> {msg.email}
                    </span>
                    {msg.telefone && (
                      <span className="flex items-center gap-1 text-[11px] font-medium text-brand-950/80 dark:text-white/90">
                        <Phone className="size-3" /> {msg.telefone}
                      </span>
                    )}
                    {msg.empresa && (
                      <span className="flex items-center gap-1 text-[11px] font-medium text-brand-950/80 dark:text-white/90">
                        <Building2 className="size-3" /> {msg.empresa}
                      </span>
                    )}
                    {msg.endereco && (
                      <span className="flex items-center gap-1 text-[11px] font-medium text-brand-950/80 dark:text-white/90">
                        <MapPin className="size-3" /> {msg.endereco}
                      </span>
                    )}
                    <span className="ml-auto text-[11px] font-medium text-brand-700 dark:text-brand-200">
                      {fmtDate(msg.createdAt)}
                    </span>
                  </div>
                </div>
                <div className="ml-4 flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedId(expandedId === msg.id ? null : msg.id)
                    }
                    aria-label="Ver mensagem"
                    className="flex size-9 items-center justify-center rounded-admin text-brand-950/80 transition-colors hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/90 dark:hover:bg-brand-electric/20 dark:hover:text-brand-300"
                  >
                    <Eye className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(msg)}
                    aria-label="Excluir mensagem"
                    className="flex size-9 items-center justify-center rounded-admin text-brand-950/80 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-white/90 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
              {expandedId === msg.id && (
                <div className="border-t border-brand-blue-100 px-5 pb-4 dark:border-admin-border">
                  <p className="mt-3 whitespace-pre-wrap text-sm text-brand-950/90 dark:text-white/90">
                    {msg.mensagem}
                  </p>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => changePage(index)}
              className={`flex size-9 items-center justify-center rounded-admin text-sm font-semibold ${
                page === index
                  ? "bg-brand-blue text-white dark:bg-brand-violet"
                  : "text-brand-950/80 hover:bg-brand-blue-50 dark:text-white/90 dark:hover:bg-brand-electric/20"
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Excluir mensagem"
        message={`Tem certeza que deseja excluir a mensagem de ${deleteTarget?.nome ?? ""}?`}
      />

      {notificationOpen && (
        <ContactNotificationModal
          isOpen
          onClose={() => setNotificationOpen(false)}
        />
      )}
    </div>
  );
}
