import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  Building2,
  ChevronDown,
  ChevronUp,
  CircleDot,
  FileText,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import {
  AdminField,
  AdminFormPage,
  adminInputClasses,
} from "@/pages/auth/components/AdminFormPage";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import {
  createClient,
  createProject,
  getClients,
  getProject,
  getProjectMembers,
  projectStatuses,
  updateProject,
  type Client,
  type ProjectMember,
  type ProjectPayload,
  type ProjectStatus,
} from "@/services/projects.service";
import { ClientPicker } from "./components/ClientPicker";

type FormState = {
  nome: string;
  clientId: string;
  descricao: string;
  status: ProjectStatus;
  // Campos fora do formulário simplificado. Mantidos para não apagar dados
  // de projetos antigos ao editar.
  diretoriaId: string;
  responsavelId: string;
  inicio: string;
  prazo: string;
  entrega: string;
  siteUrl: string;
  repoUrl: string;
  painelUrl: string;
  cor: string;
  memberIds: number[];
};

const emptyForm: FormState = {
  nome: "",
  clientId: "",
  descricao: "",
  status: "PLANEJAMENTO",
  diretoriaId: "",
  responsavelId: "",
  inicio: "",
  prazo: "",
  entrega: "",
  siteUrl: "",
  repoUrl: "",
  painelUrl: "",
  cor: "#6366F1",
  memberIds: [],
};

type NewClientForm = {
  nome: string;
  documento: string;
  email: string;
  telefone: string;
};

const emptyClient: NewClientForm = {
  nome: "",
  documento: "",
  email: "",
  telefone: "",
};

function ProjectFormContent({ id }: { id?: string }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEdit = Boolean(id);

  const [form, setForm] = useState<FormState>(emptyForm);
  const [clients, setClients] = useState<Client[]>([]);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [memberSearch, setMemberSearch] = useState("");
  const [descricaoOpen, setDescricaoOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [clientModalOpen, setClientModalOpen] = useState(false);
  const [newClient, setNewClient] = useState<NewClientForm>(emptyClient);
  const [savingClient, setSavingClient] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.all([getClients(), getProjectMembers()])
      .then(([clientList, memberList]) => {
        if (!active) return;
        setClients(clientList);
        setMembers(memberList);
      })
      .catch(() => {
        if (active) toast.error("Não foi possível carregar os dados do formulário.");
      })
      .finally(() => {
        if (active && !isEdit) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isEdit]);

  useEffect(() => {
    if (!id) return;
    let active = true;

    getProject(Number(id))
      .then((project) => {
        if (!active) return;
        setForm({
          nome: project.nome,
          clientId: project.client ? String(project.client.id) : "",
          descricao: project.descricao ?? "",
          status: project.status,
          diretoriaId: project.diretoriaId ? String(project.diretoriaId) : "",
          responsavelId: project.responsavelId ? String(project.responsavelId) : "",
          inicio: project.inicio ?? "",
          prazo: project.prazo ?? "",
          entrega: project.entrega ?? "",
          siteUrl: project.siteUrl ?? "",
          repoUrl: project.repoUrl ?? "",
          painelUrl: project.painelUrl ?? "",
          cor: project.cor ?? "#6366F1",
          memberIds: project.membros.map((member) => member.memberId),
        });
        if (project.descricao?.trim()) {
          setDescricaoOpen(true);
        }
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  // Pré-seleciona o cliente quando o formulário é aberto a partir do cliente.
  const clienteIdParam = searchParams.get("clienteId");
  const prefillClientId =
    !isEdit &&
    clienteIdParam &&
    clients.some((client) => String(client.id) === clienteIdParam)
      ? clienteIdParam
      : "";
  const selectedClientId = form.clientId || prefillClientId;

  const filteredMembers = useMemo(() => {
    const term = memberSearch.trim().toLowerCase();
    if (!term) return members;
    return members.filter((member) =>
      `${member.nome} ${member.email}`.toLowerCase().includes(term)
    );
  }, [members, memberSearch]);

  const selectedMembers = useMemo(
    () =>
      form.memberIds
        .map((memberId) => members.find((member) => member.memberId === memberId))
        .filter((member): member is ProjectMember => Boolean(member)),
    [form.memberIds, members]
  );

  function update<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function toggleMember(memberId: number, checked: boolean) {
    setForm((current) => ({
      ...current,
      memberIds: checked
        ? [...new Set([...current.memberIds, memberId])]
        : current.memberIds.filter((value) => value !== memberId),
    }));
  }

  function selectFilteredMembers() {
    setForm((current) => ({
      ...current,
      memberIds: [
        ...new Set([
          ...current.memberIds,
          ...filteredMembers.map((member) => member.memberId),
        ]),
      ],
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.nome.trim()) {
      toast.error("Informe o nome do projeto.");
      return;
    }
    if (!selectedClientId) {
      toast.error("Selecione o cliente do projeto.");
      return;
    }
    if (form.inicio && form.prazo && form.prazo < form.inicio) {
      toast.error("O prazo não pode ser anterior ao início.");
      return;
    }

    const payload: ProjectPayload = {
      nome: form.nome.trim(),
      clientId: Number(selectedClientId),
      descricao: form.descricao.trim(),
      status: form.status,
      diretoriaId: form.diretoriaId ? Number(form.diretoriaId) : null,
      responsavelId: form.responsavelId ? Number(form.responsavelId) : null,
      inicio: form.inicio || null,
      prazo: form.prazo || null,
      entrega: form.entrega || null,
      siteUrl: form.siteUrl.trim(),
      repoUrl: form.repoUrl.trim(),
      painelUrl: form.painelUrl.trim(),
      cor: form.cor,
      memberIds: form.memberIds,
    };

    setSubmitting(true);
    try {
      if (isEdit && id) {
        await updateProject(Number(id), payload);
        toast.success("Projeto atualizado.");
        navigate(`/admin/projetos/${id}`);
      } else {
        const created = await createProject(payload);
        toast.success("Projeto criado.");
        navigate(`/admin/projetos/${created.id}`);
      }
    } catch (error: unknown) {
      toast.error(toAppErrorDetails(error, "Não foi possível salvar o projeto.").message);
    } finally {
      setSubmitting(false);
    }
  }

  async function saveNewClient() {
    if (!newClient.nome.trim()) {
      toast.error("Informe o nome do cliente.");
      return;
    }
    setSavingClient(true);
    try {
      const created = await createClient({
        nome: newClient.nome.trim(),
        documento: newClient.documento.trim(),
        email: newClient.email.trim(),
        telefone: newClient.telefone.trim(),
      });
      setClients((current) => [...current, created].sort((a, b) => a.nome.localeCompare(b.nome)));
      update("clientId", String(created.id));
      setNewClient(emptyClient);
      setClientModalOpen(false);
      toast.success("Cliente cadastrado.");
    } catch (error: unknown) {
      toast.error(toAppErrorDetails(error, "Não foi possível cadastrar o cliente.").message);
    } finally {
      setSavingClient(false);
    }
  }

  return (
    <AdminFormPage
      title={isEdit ? "Editar projeto" : "Novo projeto"}
      description={
        isEdit
          ? "Atualize os dados do projeto e a equipe responsável."
          : "Informe o nome, o cliente e a equipe. Os demais dados são opcionais."
      }
      breadcrumb={[
        { label: "Painel", to: "/admin/home" },
        { label: "Projetos", to: "/admin/projetos" },
        { label: isEdit ? "Editar projeto" : "Novo projeto" },
      ]}
      backTo="/admin/projetos"
      backLabel="Voltar para projetos"
      formId="project-form"
      onSubmit={handleSubmit}
      onCancel={() => navigate("/admin/projetos")}
      submitLabel={isEdit ? "Salvar alterações" : "Criar projeto"}
      submitting={submitting}
      loading={loading}
      notFound={notFound}
    >
      <div className="space-y-6">
        <section className="rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface sm:p-6">
          <h2 className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
            Dados do projeto
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AdminField
              icon={Building2}
              label="Nome do projeto"
              htmlFor="project-nome"
              className="sm:col-span-2"
            >
              <Input
                id="project-nome"
                value={form.nome}
                onChange={(event) => update("nome", event.target.value)}
                placeholder="Site institucional ACME"
                disabled={submitting}
                className={adminInputClasses}
              />
            </AdminField>

            <AdminField
              icon={Building2}
              label="Cliente"
              className="sm:col-span-2"
            >
              <div className="flex gap-2">
                <ClientPicker
                  clients={clients}
                  value={selectedClientId}
                  onChange={(value) => update("clientId", value)}
                  disabled={submitting}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setClientModalOpen(true)}
                  disabled={submitting}
                  className="h-11 shrink-0 border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
                >
                  Novo
                </Button>
              </div>
            </AdminField>

            <AdminField
              icon={CircleDot}
              label="Status"
              className="sm:col-span-2"
            >
              <div
                role="group"
                aria-label="Status do projeto"
                className="grid grid-cols-2 gap-2 sm:grid-cols-5"
              >
                {(Object.entries(projectStatuses) as Array<[ProjectStatus, string]>).map(
                  ([value, label]) => {
                    const isActive = form.status === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => update("status", value)}
                        disabled={submitting}
                        className={cn(
                          "h-10 rounded-admin border px-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                          isActive
                            ? "border-brand-blue bg-brand-blue text-white shadow-sm dark:border-brand-violet dark:bg-brand-violet"
                            : "border-brand-blue-100 bg-white text-brand-950 hover:border-brand-blue-200 hover:bg-brand-blue-50 dark:border-admin-border dark:bg-admin-surface dark:text-white dark:hover:bg-admin-surface-hover"
                        )}
                      >
                        {label}
                      </button>
                    );
                  }
                )}
              </div>
            </AdminField>

            <div className="sm:col-span-2">
              <button
                type="button"
                onClick={() => setDescricaoOpen((current) => !current)}
                aria-expanded={descricaoOpen}
                aria-controls="project-descricao-wrap"
                className="flex w-full items-center justify-between gap-2 rounded-admin border border-brand-blue-100 px-3 py-3 text-left text-sm font-medium text-brand-950 transition-colors hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
              >
                <span className="flex items-center gap-2">
                  <FileText className="size-4 text-brand-blue dark:text-brand-300" />
                  Descrição
                  <span className="text-xs font-normal text-brand-950/50 dark:text-white/50">
                    (opcional)
                  </span>
                </span>
                {descricaoOpen ? (
                  <ChevronUp className="size-4 text-brand-950/60 dark:text-white/60" />
                ) : (
                  <ChevronDown className="size-4 text-brand-950/60 dark:text-white/60" />
                )}
              </button>

              {descricaoOpen && (
                <div id="project-descricao-wrap" className="mt-2">
                  <textarea
                    id="project-descricao"
                    value={form.descricao}
                    onChange={(event) => update("descricao", event.target.value)}
                    rows={3}
                    maxLength={2000}
                    placeholder="Escopo resumido do projeto"
                    disabled={submitting}
                    className={cn(
                      adminInputClasses,
                      "h-auto min-h-[88px] w-full py-2"
                    )}
                  />
                  <span className="mt-1 block text-right text-xs text-brand-950/50 dark:text-white/50">
                    {form.descricao.length}/2000
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
              Equipe do projeto
            </h2>
            <span className="text-xs font-medium text-brand-950/60 dark:text-white/60">
              {form.memberIds.length} selecionado(s)
            </span>
          </div>

          {selectedMembers.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {selectedMembers.map((member) => (
                <span
                  key={member.memberId}
                  className="inline-flex items-center gap-1 rounded-full border border-brand-blue-200 bg-brand-blue-50 px-2.5 py-1 text-xs font-medium text-brand-950 dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-white"
                >
                  {member.nome}
                  <button
                    type="button"
                    onClick={() => toggleMember(member.memberId, false)}
                    aria-label={`Remover ${member.nome} da equipe`}
                    disabled={submitting}
                    className="rounded-full p-0.5 hover:bg-brand-blue-100 disabled:opacity-60 dark:hover:bg-brand-electric/20"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              value={memberSearch}
              onChange={(event) => setMemberSearch(event.target.value)}
              placeholder="Buscar membro"
              disabled={submitting}
              className={cn(adminInputClasses, "sm:flex-1")}
            />
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={selectFilteredMembers}
                disabled={submitting || filteredMembers.length === 0}
                className="h-11 shrink-0 border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
              >
                Selecionar todos
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => update("memberIds", [])}
                disabled={submitting || form.memberIds.length === 0}
                className="h-11 shrink-0 border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
              >
                Limpar
              </Button>
            </div>
          </div>

          <div className="mt-3 grid max-h-64 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
            {filteredMembers.map((member) => {
              const checked = form.memberIds.includes(member.memberId);
              return (
                <label
                  key={member.memberId}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-admin border px-3 py-2 text-sm transition-colors",
                    checked
                      ? "border-brand-blue bg-brand-blue-50 text-brand-950 dark:border-brand-electric/50 dark:bg-brand-electric/10 dark:text-white"
                      : "border-brand-blue-100 text-brand-950/80 hover:border-brand-blue-200 dark:border-admin-border dark:text-white/80 dark:hover:border-brand-magenta/40"
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(event) => toggleMember(member.memberId, event.target.checked)}
                    disabled={submitting}
                    className="size-4 rounded border-brand-blue-200 text-brand-blue focus:ring-brand-blue/30"
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{member.nome}</span>
                    <span className="block truncate text-xs text-brand-950/60 dark:text-white/60">
                      {member.email}
                    </span>
                  </span>
                </label>
              );
            })}
            {filteredMembers.length === 0 && (
              <p className="col-span-full py-6 text-center text-sm text-brand-950/60 dark:text-white/60">
                Nenhum membro encontrado.
              </p>
            )}
          </div>
        </section>
      </div>

      <Modal
        isOpen={clientModalOpen}
        onClose={() => setClientModalOpen(false)}
        title="Novo cliente"
        width="lg"
      >
        <div className="space-y-4">
          <AdminField icon={Building2} label="Nome" htmlFor="client-nome">
            <Input
              id="client-nome"
              value={newClient.nome}
              onChange={(event) =>
                setNewClient((current) => ({ ...current, nome: event.target.value }))
              }
              placeholder="ACME Ltda"
              className={adminInputClasses}
            />
          </AdminField>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <AdminField icon={Building2} label="CNPJ / CPF" htmlFor="client-documento">
              <Input
                id="client-documento"
                value={newClient.documento}
                onChange={(event) =>
                  setNewClient((current) => ({ ...current, documento: event.target.value }))
                }
                className={adminInputClasses}
              />
            </AdminField>
            <AdminField icon={Building2} label="Telefone" htmlFor="client-telefone">
              <Input
                id="client-telefone"
                value={newClient.telefone}
                onChange={(event) =>
                  setNewClient((current) => ({ ...current, telefone: event.target.value }))
                }
                className={adminInputClasses}
              />
            </AdminField>
          </div>

          <AdminField icon={Building2} label="E-mail" htmlFor="client-email">
            <Input
              id="client-email"
              type="email"
              value={newClient.email}
              onChange={(event) =>
                setNewClient((current) => ({ ...current, email: event.target.value }))
              }
              className={adminInputClasses}
            />
          </AdminField>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setClientModalOpen(false)}
              disabled={savingClient}
              className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={() => void saveNewClient()}
              disabled={savingClient}
              className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              {savingClient ? "Salvando..." : "Criar cliente"}
            </Button>
          </div>
        </div>
      </Modal>
    </AdminFormPage>
  );
}

export default function AdminProjectFormPage() {
  const { id } = useParams<{ id: string }>();
  return <ProjectFormContent key={id ?? "new"} id={id} />;
}
