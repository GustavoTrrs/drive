import { useState } from "react";
import type { FormEvent } from "react";
import {
  Boxes,
  CalendarClock,
  Database,
  FileText,
  Globe,
  Loader2,
  Radar,
  Server,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AdminField,
  adminInputClasses,
  adminSelectClasses,
} from "@/pages/auth/components/AdminFormPage";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import {
  createServerDatabase,
  discoverDumpTargets,
  updateServerDatabase,
  type DbConnectionMode,
  type InfraDumpTarget,
  type ServerDatabase,
  type ServerDatabasePayload,
} from "@/services/infra.service";

type FormState = {
  modo: DbConnectionMode;
  containerName: string;
  nome: string;
  dbName: string;
  dbUser: string;
  dbHost: string;
  dbPort: string;
  retentionCount: string;
  ativo: boolean;
  scheduleEnabled: boolean;
  scheduleDow: string;
  scheduleHour: string;
  scheduleMinute: string;
  observacoes: string;
};

type Props = {
  serverId: number;
  database: ServerDatabase | null;
  onClose: () => void;
  onSaved: () => void;
};

function toFormState(database: ServerDatabase | null): FormState {
  return {
    modo: database?.modo ?? "CONTAINER",
    containerName: database?.containerName ?? "",
    nome: database?.nome ?? "Projeto Jessica",
    dbName: database?.dbName ?? "",
    dbUser: database?.dbUser ?? "d3tec_backup",
    dbHost: database?.dbHost ?? "127.0.0.1",
    dbPort: database ? String(database.dbPort) : "5432",
    retentionCount: database ? String(database.retentionCount) : "10",
    ativo: database?.ativo ?? true,
    scheduleEnabled: database?.scheduleEnabled ?? false,
    scheduleDow: database ? String(database.scheduleDow) : "7",
    scheduleHour: database
      ? String(database.scheduleHour).padStart(2, "0")
      : "03",
    scheduleMinute: database
      ? String(database.scheduleMinute).padStart(2, "0")
      : "00",
    observacoes: database?.observacoes ?? "",
  };
}

const diasSemana = [
  { value: "1", label: "Segunda-feira" },
  { value: "2", label: "Terça-feira" },
  { value: "3", label: "Quarta-feira" },
  { value: "4", label: "Quinta-feira" },
  { value: "5", label: "Sexta-feira" },
  { value: "6", label: "Sábado" },
  { value: "7", label: "Domingo" },
];

const horas = Array.from({ length: 24 }, (_, index) =>
  String(index).padStart(2, "0")
);

const minutos = Array.from({ length: 60 }, (_, index) =>
  String(index).padStart(2, "0")
);

const modos: Array<{
  value: DbConnectionMode;
  label: string;
  description: string;
  icon: typeof Boxes;
}> = [
  {
    value: "CONTAINER",
    label: "Container Docker",
    description: "Postgres em container, dump via wrapper no servidor.",
    icon: Boxes,
  },
  {
    value: "NATIVO",
    label: "Postgres nativo",
    description: "Postgres no host, dump com .pgpass.",
    icon: Server,
  },
];

export function DatabaseFormModal({
  serverId,
  database,
  onClose,
  onSaved,
}: Props) {
  const [form, setForm] = useState<FormState>(() => toFormState(database));
  const [saving, setSaving] = useState(false);
  const [discovering, setDiscovering] = useState(false);
  const [targets, setTargets] = useState<InfraDumpTarget[] | null>(null);

  function update<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function discover() {
    setDiscovering(true);
    try {
      const found = await discoverDumpTargets(serverId);
      setTargets(found);
      if (found.length === 0) {
        toast.info(
          "Nenhum container habilitado. Adicione o label d3tec.backup=true no compose do Postgres."
        );
      } else {
        toast.success(
          `${found.length} container(s) encontrado(s). Escolha o banco abaixo.`
        );
      }
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível detectar os bancos.").message
      );
    } finally {
      setDiscovering(false);
    }
  }

  function pickTarget(value: string) {
    const [container, banco] = value.split("|");
    if (!container || !banco) return;
    setForm((current) => ({
      ...current,
      modo: "CONTAINER",
      containerName: container,
      dbName: banco,
    }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const porta = Number(form.dbPort);
    const retencao = Number(form.retentionCount);
    if (!form.nome.trim()) {
      toast.error("Informe um nome para identificar o banco.");
      return;
    }
    if (!form.dbName.trim()) {
      toast.error("Informe o nome do banco.");
      return;
    }
    if (!form.dbUser.trim()) {
      toast.error("Informe o usuário do banco.");
      return;
    }
    if (form.modo === "CONTAINER") {
      if (!form.containerName.trim()) {
        toast.error("Informe o nome do container do PostgreSQL.");
        return;
      }
    } else {
      if (!form.dbHost.trim()) {
        toast.error("Informe o host do banco.");
        return;
      }
      if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
        toast.error("Informe uma porta válida.");
        return;
      }
    }
    if (!Number.isInteger(retencao) || retencao < 1 || retencao > 100) {
      toast.error("A retenção deve ficar entre 1 e 100 dumps.");
      return;
    }
    if (form.scheduleEnabled) {
      const hora = Number(form.scheduleHour);
      const minuto = Number(form.scheduleMinute);
      if (!Number.isInteger(hora) || hora < 0 || hora > 23) {
        toast.error("Informe uma hora válida para o backup automático.");
        return;
      }
      if (!Number.isInteger(minuto) || minuto < 0 || minuto > 59) {
        toast.error("Informe um minuto válido para o backup automático.");
        return;
      }
    }

    const payload: ServerDatabasePayload = {
      projectId: database?.projectId ?? null,
      modo: form.modo,
      containerName: form.modo === "CONTAINER" ? form.containerName.trim() : "",
      nome: form.nome.trim(),
      dbName: form.dbName.trim(),
      dbUser: form.dbUser.trim(),
      dbHost: form.modo === "NATIVO" ? form.dbHost.trim() : "127.0.0.1",
      dbPort: form.modo === "NATIVO" ? porta : 5432,
      ativo: form.ativo,
      retentionCount: retencao,
      scheduleEnabled: form.scheduleEnabled,
      scheduleDow: Number(form.scheduleDow),
      scheduleHour: Number(form.scheduleHour),
      scheduleMinute: Number(form.scheduleMinute),
      observacoes: form.observacoes.trim(),
    };

    setSaving(true);
    try {
      if (database) {
        await updateServerDatabase(database.id, payload);
        toast.success("Banco atualizado.");
      } else {
        await createServerDatabase(serverId, payload);
        toast.success("Banco cadastrado.");
      }
      onSaved();
      onClose();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível salvar o banco.").message
      );
    } finally {
      setSaving(false);
    }
  }

  const targetsDisponiveis = (targets ?? []).filter(
    (target) => target.bancos.length > 0
  );

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={database ? "Editar banco" : "Cadastrar banco"}
      width="2xl"
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {modos.map((item) => {
            const Icon = item.icon;
            const active = form.modo === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => update("modo", item.value)}
                disabled={saving}
                aria-pressed={active}
                className={cn(
                  "flex items-start gap-3 rounded-admin border px-3.5 py-3 text-left transition-colors",
                  active
                    ? "border-brand-blue bg-brand-blue-50/70 dark:border-brand-electric dark:bg-brand-electric/10"
                    : "border-brand-blue-100 hover:bg-brand-blue-50/40 dark:border-admin-border dark:hover:bg-admin-surface-hover"
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-admin border",
                    active
                      ? "border-brand-blue bg-white text-brand-blue dark:border-brand-electric/50 dark:bg-brand-navy dark:text-brand-200"
                      : "border-brand-blue-100 text-brand-950/70 dark:border-admin-border dark:text-white/70"
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-brand-950 dark:text-white">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-4 text-brand-950/60 dark:text-white/60">
                    {item.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {form.modo === "CONTAINER" && (
          <div className="rounded-admin border border-brand-blue-100 bg-brand-blue-50/40 p-3 dark:border-admin-border dark:bg-brand-electric/5">
            <div className="flex flex-wrap items-end gap-2">
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="database-container"
                  className="flex items-center gap-1.5 text-xs font-semibold text-brand-950 dark:text-white"
                >
                  <Boxes className="size-3.5 text-brand-blue dark:text-brand-300" />
                  Container do PostgreSQL
                </label>
                <Input
                  id="database-container"
                  value={form.containerName}
                  onChange={(event) =>
                    update("containerName", event.target.value)
                  }
                  placeholder="jessica-postgres"
                  disabled={saving}
                  autoComplete="off"
                  className={cn(adminInputClasses, "mt-1.5 font-mono")}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => void discover()}
                disabled={saving || discovering}
                className="h-11 border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
              >
                {discovering ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Radar className="size-4" />
                )}
                Detectar
              </Button>
            </div>

            {targetsDisponiveis.length > 0 && (
              <div className="mt-3">
                <label
                  htmlFor="database-target"
                  className="text-xs font-semibold text-brand-950 dark:text-white"
                >
                  Bancos encontrados no servidor
                </label>
                <select
                  id="database-target"
                  value=""
                  onChange={(event) => pickTarget(event.target.value)}
                  disabled={saving}
                  className={cn(adminInputClasses, "mt-1.5 w-full")}
                >
                  <option value="">Selecione para preencher…</option>
                  {targetsDisponiveis.flatMap((target) =>
                    target.bancos.map((banco) => (
                      <option
                        key={`${target.nome}|${banco}`}
                        value={`${target.nome}|${banco}`}
                      >
                        {target.nome} — {banco}
                        {target.imagem ? ` (${target.imagem})` : ""}
                      </option>
                    ))
                  )}
                </select>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <AdminField
            icon={Database}
            label="Nome para identificar"
            htmlFor="database-nome"
            className="sm:col-span-2"
          >
            <Input
              id="database-nome"
              value={form.nome}
              onChange={(event) => update("nome", event.target.value)}
              placeholder="Projeto Jessica"
              disabled={saving}
              className={adminInputClasses}
            />
          </AdminField>

          <AdminField icon={Database} label="Nome do banco" htmlFor="database-db">
            <Input
              id="database-db"
              value={form.dbName}
              onChange={(event) => update("dbName", event.target.value)}
              placeholder="jessica"
              disabled={saving}
              autoComplete="off"
              className={cn(adminInputClasses, "font-mono")}
            />
          </AdminField>

          <AdminField
            icon={UserRound}
            label="Usuário do banco"
            htmlFor="database-user"
          >
            <Input
              id="database-user"
              value={form.dbUser}
              onChange={(event) => update("dbUser", event.target.value)}
              placeholder="d3tec_backup"
              disabled={saving}
              autoComplete="off"
              className={cn(adminInputClasses, "font-mono")}
            />
          </AdminField>

          {form.modo === "NATIVO" && (
            <>
              <AdminField
                icon={Server}
                label="Host do banco"
                htmlFor="database-host"
              >
                <Input
                  id="database-host"
                  value={form.dbHost}
                  onChange={(event) => update("dbHost", event.target.value)}
                  placeholder="127.0.0.1"
                  disabled={saving}
                  autoComplete="off"
                  className={adminInputClasses}
                />
              </AdminField>

              <AdminField icon={Globe} label="Porta" htmlFor="database-port">
                <Input
                  id="database-port"
                  type="number"
                  min={1}
                  max={65535}
                  value={form.dbPort}
                  onChange={(event) => update("dbPort", event.target.value)}
                  disabled={saving}
                  className={adminInputClasses}
                />
              </AdminField>
            </>
          )}

          <AdminField
            icon={ShieldCheck}
            label="Manter últimos dumps"
            htmlFor="database-retention"
          >
            <Input
              id="database-retention"
              type="number"
              min={1}
              max={100}
              value={form.retentionCount}
              onChange={(event) =>
                update("retentionCount", event.target.value)
              }
              disabled={saving}
              className={adminInputClasses}
            />
          </AdminField>

          <label className="flex items-center gap-3 rounded-admin border border-brand-blue-100 bg-brand-blue-50/40 px-4 py-3 text-sm text-brand-950 dark:border-admin-border dark:bg-brand-electric/5 dark:text-white">
            <input
              type="checkbox"
              checked={form.ativo}
              onChange={(event) => update("ativo", event.target.checked)}
              disabled={saving}
              className="size-4 accent-brand-blue"
            />
            Banco ativo para dumps
          </label>
        </div>

        <div className="rounded-admin border border-brand-blue-100 bg-white p-4 dark:border-admin-border dark:bg-admin-surface">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="flex items-center gap-2 font-heading text-sm font-semibold text-brand-950 dark:text-white">
                <CalendarClock className="size-4 text-brand-blue dark:text-brand-violet" />
                Backup automático
              </p>
              <p className="mt-0.5 text-xs leading-5 text-brand-950/65 dark:text-white/65">
                Um dump por semana. Se o servidor estiver ocupado com outro
                dump, a execução espera e tenta de novo.
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-brand-950 dark:text-white">
              <input
                type="checkbox"
                checked={form.scheduleEnabled}
                onChange={(event) =>
                  update("scheduleEnabled", event.target.checked)
                }
                disabled={saving}
                className="size-4 accent-brand-blue"
              />
              Ativar
            </label>
          </div>

          {form.scheduleEnabled && (
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60">
                  Dia
                </span>
                <select
                  value={form.scheduleDow}
                  onChange={(event) => update("scheduleDow", event.target.value)}
                  disabled={saving}
                  className={cn(adminSelectClasses, "mt-1")}
                >
                  {diasSemana.map((dia) => (
                    <option key={dia.value} value={dia.value}>
                      {dia.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60">
                  Hora
                </span>
                <select
                  value={form.scheduleHour}
                  onChange={(event) => update("scheduleHour", event.target.value)}
                  disabled={saving}
                  className={cn(adminSelectClasses, "mt-1")}
                >
                  {horas.map((hora) => (
                    <option key={hora} value={hora}>
                      {hora}h
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60">
                  Minuto
                </span>
                <select
                  value={form.scheduleMinute}
                  onChange={(event) =>
                    update("scheduleMinute", event.target.value)
                  }
                  disabled={saving}
                  className={cn(adminSelectClasses, "mt-1")}
                >
                  {minutos.map((minuto) => (
                    <option key={minuto} value={minuto}>
                      {minuto}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>

        <AdminField
          icon={FileText}
          label="Observações"
          htmlFor="database-observacoes"
        >
          <textarea
            id="database-observacoes"
            value={form.observacoes}
            onChange={(event) => update("observacoes", event.target.value)}
            rows={2}
            maxLength={4000}
            placeholder="Detalhes do banco, contatos, observações..."
            disabled={saving}
            className={cn(adminInputClasses, "h-auto w-full py-2")}
          />
        </AdminField>

        {form.modo === "CONTAINER" ? (
          <div className="rounded-admin border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs leading-5 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
            <p className="font-semibold">No servidor, antes do primeiro dump:</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              <li>
                O container precisa do label{" "}
                <code className="font-mono">d3tec.backup=true</code> no compose.
              </li>
              <li>
                O wrapper <code className="font-mono">/usr/local/bin/d3tec-dump</code>{" "}
                precisa estar instalado e liberado no sudoers para o usuário
                dedicado do servidor.
              </li>
              <li>
                A role <code className="font-mono">d3tec_backup</code> é criada
                automaticamente na primeira execução, com{" "}
                <code className="font-mono">pg_read_all_data</code>.
              </li>
            </ul>
          </div>
        ) : (
          <div className="rounded-admin border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs leading-5 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
            <p className="font-semibold">Antes do primeiro dump, no servidor:</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              <li>
                <code className="font-mono">pg_dump --version</code> precisa ser
                16 ou superior.
              </li>
              <li>
                O usuário <code className="font-mono">backup</code> deve ter{" "}
                <code className="font-mono">/home/backup/.pgpass</code> com
                permissão 600.
              </li>
              <li>
                O usuário do banco precisa de leitura:{" "}
                <code className="font-mono">GRANT pg_read_all_data</code>.
              </li>
            </ul>
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={saving}
            className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={saving}
            className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            {saving ? "Salvando..." : database ? "Salvar banco" : "Cadastrar banco"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
