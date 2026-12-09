import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  RefreshCw,
  RotateCcw,
  ScrollText,
  Search,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/shared/Modal";
import {
  adminInputClasses,
  adminSelectClasses,
} from "@/pages/auth/components/AdminFormPage";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import {
  getAuditLog,
  getAuditLogs,
  type AuditFilters,
  type AuditLog,
  type AuditLogSummary,
} from "@/services/audit.service";

const PAGE_SIZE = 20;

const actions = [
  { value: "", label: "Todas as ações" },
  { value: "CRIAR", label: "Criações" },
  { value: "ATUALIZAR", label: "Atualizações" },
  { value: "EXCLUIR", label: "Exclusões" },
  { value: "CONV", label: "Convites" },
  { value: "ATRIBUIR", label: "Atribuições" },
  { value: "VINCULAR", label: "Vínculos" },
  { value: "TAG", label: "Tags" },
  { value: "LOGIN", label: "Logins" },
  { value: "LOGOUT", label: "Logouts" },
  { value: "MFA", label: "MFA" },
  { value: "RECUPERACAO", label: "Recuperação de senha" },
  { value: "REGISTRAR", label: "Cadastros" },
  { value: "VERIFICAR", label: "Verificações" },
];

const entities = [
  { value: "", label: "Todas as entidades" },
  { value: "Post", label: "Post" },
  { value: "Case", label: "Case" },
  { value: "Servico", label: "Serviço" },
  { value: "Parceiro", label: "Parceiro" },
  { value: "Indicador", label: "Indicador" },
  { value: "Membro", label: "Membro" },
  { value: "Diretoria", label: "Diretoria" },
  { value: "Tarefa", label: "Tarefa" },
  { value: "Usuario", label: "Usuário" },
  { value: "Categoria", label: "Categoria" },
  { value: "Tag", label: "Tag" },
  { value: "Contato", label: "Contato" },
  { value: "Autenticacao", label: "Autenticação" },
  { value: "Sistema", label: "Sistema" },
];

const entityLabels: Record<string, string> = {
  Post: "Post",
  Case: "Case",
  Servico: "Serviço",
  Parceiro: "Parceiro",
  Indicador: "Indicador",
  Membro: "Membro",
  Diretoria: "Diretoria",
  Tarefa: "Tarefa",
  Usuario: "Usuário",
  Categoria: "Categoria",
  Tag: "Tag",
  Contato: "Contato",
  Autenticacao: "Autenticação",
  Sistema: "Sistema",
};

function fmtDateTime(value: string) {
  return new Date(value).toLocaleString("pt-BR");
}

function actionLabel(acao: string) {
  return acao
    .toLowerCase()
    .split("_")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : part))
    .join(" ")
    .replace(/\bMfa\b/g, "MFA");
}

function entityLabel(entidade?: string) {
  if (!entidade) return "—";
  return entityLabels[entidade] ?? entidade;
}

function actionClasses(acao: string) {
  if (acao.endsWith("_ERRO") || acao === "ERRO_SISTEMA") {
    return "border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400";
  }
  if (
    acao.startsWith("CRIAR") ||
    acao.startsWith("CONVIDAR") ||
    acao.startsWith("VINCULAR")
  ) {
    return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400";
  }
  if (acao.startsWith("EXCLUIR")) {
    return "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-400";
  }
  if (acao.startsWith("ATUALIZAR") || acao.startsWith("ATRIBUIR")) {
    return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400";
  }
  return "border-brand-blue-200 bg-brand-blue-50 text-brand-blue dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-brand-blue-200";
}

function ActionBadge({ acao }: { acao: string }) {
  return (
    <span
      title={acao}
      className={cn(
        "inline-flex rounded-admin border px-2 py-0.5 text-[11px] font-semibold",
        actionClasses(acao)
      )}
    >
      {actionLabel(acao)}
    </span>
  );
}

function prettyJson(value?: string) {
  if (!value) return "";
  try {
    return JSON.stringify(JSON.parse(value), null, 2);
  } catch {
    return value;
  }
}

function Detail({
  label,
  value,
  mono,
}: {
  label: string;
  value: ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-200">
        {label}
      </dt>
      <dd
        className={cn(
          "mt-1 break-words text-sm text-brand-950 dark:text-white/90",
          mono && "font-mono text-xs"
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function JsonBlock({ title, value }: { title: string; value?: string }) {
  const formatted = prettyJson(value);

  return (
    <section className="min-w-0">
      <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-200">
        {title}
      </h3>
      {formatted ? (
        <pre className="mt-2 max-h-72 overflow-auto rounded-admin border border-brand-blue-100 bg-brand-blue-50/40 p-3 text-xs leading-5 text-brand-950 dark:border-admin-border dark:bg-admin-surface-soft dark:text-white/90">
          {formatted}
        </pre>
      ) : (
        <p className="mt-2 rounded-admin border border-dashed border-brand-blue-100 px-3 py-6 text-center text-xs text-brand-950/70 dark:border-white/15 dark:text-white/70">
          Sem dados registrados.
        </p>
      )}
    </section>
  );
}

export default function AdminAuditPage() {
  const { isAdmin } = useAuth();

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="rounded-admin border border-brand-blue-100 bg-white p-8 text-center shadow-card dark:border-admin-border dark:bg-admin-surface">
          <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
            <ShieldAlert className="size-6" />
          </span>
          <h1 className="mt-4 font-heading text-2xl font-bold text-brand-950 dark:text-white">
            Logs de auditoria
          </h1>
          <p className="mt-2 text-sm text-brand-950/80 dark:text-white/90">
            A consulta de auditoria está disponível apenas para administradores.
          </p>
        </div>
      </div>
    );
  }

  return <AuditBoard />;
}

function AuditBoard() {
  const [draft, setDraft] = useState<AuditFilters>({
    somenteErros: false,
  });
  const [applied, setApplied] = useState<AuditFilters>({
    somenteErros: false,
  });
  const [logs, setLogs] = useState<AuditLogSummary[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reload, setReload] = useState(0);
  const [selected, setSelected] = useState<AuditLog | null>(null);

  useEffect(() => {
    let active = true;

    getAuditLogs({ ...applied, page, size: PAGE_SIZE })
      .then((data) => {
        if (!active) return;
        setLogs(data.content);
        setTotalPages(Math.max(1, data.totalPages));
        setTotalElements(data.totalElements);
      })
      .catch(() => {
        if (!active) return;
        setLoadError(true);
        setLogs([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applied, page, reload]);

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      draft.dataInicio &&
      draft.dataFim &&
      draft.dataInicio > draft.dataFim
    ) {
      toast.error("A data inicial não pode ser posterior à data final.");
      return;
    }

    setLoading(true);
    setLoadError(false);
    setPage(0);
    setApplied({ ...draft });
    setReload((current) => current + 1);
  }

  function clearFilters() {
    const empty = { somenteErros: false };
    setDraft(empty);
    setApplied(empty);
    setLoading(true);
    setLoadError(false);
    setPage(0);
    setReload((current) => current + 1);
  }

  function goToPage(nextPage: number) {
    if (nextPage < 0 || nextPage >= totalPages || nextPage === page) return;
    setLoading(true);
    setLoadError(false);
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function reloadData() {
    setLoading(true);
    setLoadError(false);
    setReload((current) => current + 1);
  }

  async function openDetails(log: AuditLogSummary) {
    setSelected(log);
    try {
      const full = await getAuditLog(log.id);
      setSelected((current) => (current?.id === log.id ? full : current));
    } catch {
      // Mantém os dados que já vieram na listagem.
    }
  }

  const hasFilters = Boolean(
    applied.usuarioEmail ||
      applied.requestId ||
      applied.acao ||
      applied.entidade ||
      applied.dataInicio ||
      applied.dataFim ||
      applied.somenteErros
  );

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8">
        <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
          Logs de auditoria
        </h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/90">
          Acompanhe quem alterou cada área do sistema, quando a ação ocorreu e
          quais dados foram modificados.
        </p>
      </div>

      <form
        onSubmit={applyFilters}
        className="mb-6 rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface sm:p-5"
      >
        <div className="mb-4 flex items-center gap-2">
          <Filter className="size-4 text-brand-blue dark:text-brand-300" />
          <h2 className="font-heading text-sm font-semibold text-brand-950 dark:text-white">
            Filtros
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <Label
              htmlFor="audit-usuario"
              className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-200"
            >
              Usuário
            </Label>
            <Input
              id="audit-usuario"
              type="text"
              inputMode="email"
              value={draft.usuarioEmail ?? ""}
              onChange={(event) =>
                setDraft({ ...draft, usuarioEmail: event.target.value })
              }
              placeholder="E-mail do usuário"
              className={adminInputClasses}
            />
          </div>

          <div>
            <Label
              htmlFor="audit-request-id"
              className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-200"
            >
              Request ID
            </Label>
            <Input
              id="audit-request-id"
              value={draft.requestId ?? ""}
              onChange={(event) =>
                setDraft({ ...draft, requestId: event.target.value })
              }
              placeholder="ID da requisição"
              className={adminInputClasses}
            />
          </div>

          <div>
            <Label
              htmlFor="audit-acao"
              className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-200"
            >
              Ação
            </Label>
            <select
              id="audit-acao"
              value={draft.acao ?? ""}
              onChange={(event) =>
                setDraft({ ...draft, acao: event.target.value })
              }
              className={adminSelectClasses}
            >
              {actions.map((action) => (
                <option key={action.value} value={action.value}>
                  {action.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label
              htmlFor="audit-entidade"
              className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-200"
            >
              Entidade
            </Label>
            <select
              id="audit-entidade"
              value={draft.entidade ?? ""}
              onChange={(event) =>
                setDraft({ ...draft, entidade: event.target.value })
              }
              className={adminSelectClasses}
            >
              {entities.map((entity) => (
                <option key={entity.value} value={entity.value}>
                  {entity.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label
              htmlFor="audit-data-inicio"
              className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-200"
            >
              Data inicial
            </Label>
            <Input
              id="audit-data-inicio"
              type="date"
              value={draft.dataInicio ?? ""}
              onChange={(event) =>
                setDraft({ ...draft, dataInicio: event.target.value })
              }
              className={adminInputClasses}
            />
          </div>

          <div>
            <Label
              htmlFor="audit-data-fim"
              className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-200"
            >
              Data final
            </Label>
            <Input
              id="audit-data-fim"
              type="date"
              value={draft.dataFim ?? ""}
              onChange={(event) =>
                setDraft({ ...draft, dataFim: event.target.value })
              }
              className={adminInputClasses}
            />
          </div>

          <div className="flex items-end xl:col-span-2">
            <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-brand-950 dark:text-white">
                <Checkbox
                  checked={draft.somenteErros === true}
                  onCheckedChange={(checked) =>
                    setDraft({ ...draft, somenteErros: checked === true })
                  }
                />
                Somente erros
              </label>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={clearFilters}
                  className="rounded-admin"
                >
                  <RotateCcw className="size-4" />
                  Limpar
                </Button>
                <Button
                  type="submit"
                  className="rounded-admin bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
                >
                  <Search className="size-4" />
                  Filtrar
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>

      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-brand-950/80 dark:text-white/80">
          {loading
            ? "Carregando registros..."
            : `${totalElements} ${
                totalElements === 1 ? "registro encontrado" : "registros encontrados"
              }`}
        </p>
        <button
          type="button"
          onClick={reloadData}
          disabled={loading}
          title="Atualizar"
          aria-label="Atualizar registros"
          className="flex size-9 items-center justify-center rounded-admin text-brand-950/80 transition-colors hover:bg-brand-blue-50 hover:text-brand-blue disabled:opacity-50 dark:text-white/90 dark:hover:bg-brand-electric/20 dark:hover:text-brand-300"
        >
          <RefreshCw className={cn("size-4", loading && "animate-spin")} />
        </button>
      </div>

      {loading ? (
        <div className="space-y-2" aria-busy="true">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-14 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
            />
          ))}
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-admin border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
        >
          Não foi possível carregar os logs de auditoria.{" "}
          <button
            type="button"
            onClick={reloadData}
            className="font-semibold underline"
          >
            Tentar novamente
          </button>
        </div>
      ) : logs.length === 0 ? (
        <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center shadow-card dark:border-admin-border dark:bg-admin-surface">
          <ScrollText className="mx-auto size-8 text-brand-blue dark:text-brand-300" />
          <p className="mt-3 font-heading text-lg font-semibold text-brand-950 dark:text-white">
            Nenhum registro encontrado
          </p>
          <p className="mt-1 text-sm text-brand-950/80 dark:text-white/90">
            {hasFilters
              ? "Tente ajustar os filtros ou ampliar o período consultado."
              : "As ações administrativas aparecerão aqui conforme forem realizadas."}
          </p>
          {hasFilters && (
            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              className="mt-4 rounded-admin"
            >
              <RotateCcw className="size-4" />
              Limpar filtros
            </Button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-admin border border-brand-blue-100 bg-white shadow-card dark:border-admin-border dark:bg-admin-surface">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-brand-blue-50/70 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-700 dark:bg-admin-surface-soft dark:text-brand-200">
              <tr>
                <th className="px-4 py-3">Data</th>
                <th className="px-4 py-3">Usuário</th>
                <th className="px-4 py-3">Ação</th>
                <th className="px-4 py-3">Entidade</th>
                <th className="px-4 py-3">Detalhes</th>
                <th className="hidden px-4 py-3 xl:table-cell">IP</th>
                <th className="px-4 py-3 text-right">Ver</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr
                  key={log.id}
                  className="border-t border-brand-blue-100 transition-colors hover:bg-brand-blue-50/40 dark:border-admin-border dark:hover:bg-white/[0.03]"
                >
                  <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-brand-950/80 dark:text-white/80">
                    {fmtDateTime(log.criadoEm)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-blue-50 text-[10px] font-bold uppercase text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
                        {log.usuarioEmail.slice(0, 2)}
                      </span>
                      <span className="max-w-[190px] truncate text-xs font-medium text-brand-950 dark:text-white/90">
                        {log.usuarioEmail}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <ActionBadge acao={log.acao} />
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-medium text-brand-950 dark:text-white/90">
                      {entityLabel(log.entidade)}
                    </span>
                    {log.entidadeId && (
                      <span className="ml-1 text-[11px] text-brand-950/60 dark:text-white/50">
                        #{log.entidadeId}
                      </span>
                    )}
                  </td>
                  <td className="max-w-[260px] px-4 py-3">
                    <span
                      title={log.detalhes ?? undefined}
                      className="block truncate text-xs text-brand-950/80 dark:text-white/80"
                    >
                      {log.detalhes || "—"}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 font-mono text-[11px] text-brand-950/70 dark:text-white/60 xl:table-cell">
                    {log.ipOrigem || "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => void openDetails(log)}
                      aria-label={`Ver detalhes de ${log.acao}`}
                      title="Ver detalhes"
                      className="inline-flex size-8 items-center justify-center rounded-admin text-brand-950/80 transition-colors hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/90 dark:hover:bg-brand-electric/20 dark:hover:text-brand-300"
                    >
                      <Eye className="size-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !loadError && totalPages > 1 && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => goToPage(page - 1)}
            disabled={page === 0}
            aria-label="Página anterior"
            className="flex size-9 items-center justify-center rounded-admin text-brand-950/80 transition-colors hover:bg-brand-blue-50 disabled:cursor-not-allowed disabled:opacity-30 dark:text-white/90 dark:hover:bg-brand-electric/20"
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="text-sm font-medium text-brand-950/80 dark:text-white/80">
            Página {page + 1} de {totalPages}
          </span>
          <button
            type="button"
            onClick={() => goToPage(page + 1)}
            disabled={page + 1 >= totalPages}
            aria-label="Próxima página"
            className="flex size-9 items-center justify-center rounded-admin text-brand-950/80 transition-colors hover:bg-brand-blue-50 disabled:cursor-not-allowed disabled:opacity-30 dark:text-white/90 dark:hover:bg-brand-electric/20"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}

      <Modal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title="Detalhes da auditoria"
        width="3xl"
      >
        {selected && (
          <div className="space-y-5">
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Detail label="Data" value={fmtDateTime(selected.criadoEm)} />
              <Detail label="Usuário" value={selected.usuarioEmail} />
              <Detail
                label="Ação"
                value={<ActionBadge acao={selected.acao} />}
              />
              <Detail
                label="Entidade"
                value={`${entityLabel(selected.entidade)}${
                  selected.entidadeId ? ` #${selected.entidadeId}` : ""
                }`}
              />
              <Detail label="IP de origem" value={selected.ipOrigem || "—"} mono />
              <Detail label="Request ID" value={selected.requestId || "—"} mono />
              <Detail label="ID do log" value={selected.id} mono />
            </dl>

            {selected.detalhes && (
              <div>
                <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-200">
                  Detalhes
                </h3>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm text-brand-950 dark:text-white/90">
                  {selected.detalhes}
                </p>
              </div>
            )}

            <div className="grid gap-4 lg:grid-cols-2">
              <JsonBlock title="Dados anteriores" value={selected.dadosAntes} />
              <JsonBlock title="Dados posteriores" value={selected.dadosDepois} />
            </div>

            {selected.acao === "ERRO_SISTEMA" && (
              <p className="flex items-start gap-2 rounded-admin border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                Este registro representa um erro interno não tratado pelo
                sistema.
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
