import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { CalendarClock, FileText, FolderKanban, Wallet } from "lucide-react";
import { toast } from "sonner";
import {
  AdminField,
  AdminFormPage,
  adminInputClasses,
  adminSelectClasses,
} from "@/pages/auth/components/AdminFormPage";
import { Input } from "@/components/ui/input";
import { toAppErrorDetails } from "@/lib/appError";
import {
  contractFinancialStatuses,
  contractPaymentForms,
  contractStatuses,
  contractTypes,
  createContract,
  getContract,
  updateContract,
  type ContractFinancialStatus,
  type ContractPaymentForm,
  type ContractStatus,
  type ContractType,
} from "@/services/contracts.service";
import { getProjects, type ProjectSummary } from "@/services/projects.service";
import { ClientDataCard } from "./components/ClientDataCard";
import { ContractDocumentsSection } from "./components/ContractDocumentsSection";
import { InstallmentsSection } from "./components/InstallmentsSection";

type FormState = {
  projectId: string;
  tipo: ContractType;
  descricao: string;
  valor: string;
  formaPagamento: ContractPaymentForm;
  parcelas: string;
  inicio: string;
  fim: string;
  status: ContractStatus;
  statusFinanceiro: ContractFinancialStatus;
};

const emptyForm: FormState = {
  projectId: "",
  tipo: "DESENVOLVIMENTO",
  descricao: "",
  valor: "0",
  formaPagamento: "A_VISTA",
  parcelas: "",
  inicio: "",
  fim: "",
  status: "ATIVO",
  statusFinanceiro: "A_FATURAR",
};

function ContractFormContent({ id }: { id?: string }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const isEdit = Boolean(id);

  const [form, setForm] = useState<FormState>({
    ...emptyForm,
    projectId: params.get("projetoId") ?? "",
  });
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    getProjects()
      .then((data) => {
        if (active) setProjects(data.items);
      })
      .catch(() => undefined)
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

    getContract(Number(id))
      .then((contract) => {
        if (!active) return;
        setForm({
          projectId: contract.projectId ? String(contract.projectId) : "",
          tipo: contract.tipo,
          descricao: contract.descricao ?? "",
          valor: String(contract.valor ?? 0),
          formaPagamento: contract.formaPagamento,
          parcelas: contract.parcelas ? String(contract.parcelas) : "",
          inicio: contract.inicio ?? "",
          fim: contract.fim ?? "",
          status: contract.status,
          statusFinanceiro: contract.statusFinanceiro,
        });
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

  function update<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  const selectedProject = projects.find(
    (project) => String(project.id) === form.projectId
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.projectId) {
      toast.error("Selecione o projeto do contrato.");
      return;
    }
    const valor = Number(form.valor.replace(",", "."));
    if (Number.isNaN(valor) || valor < 0) {
      toast.error("Informe um valor válido.");
      return;
    }
    if (form.inicio && form.fim && form.fim < form.inicio) {
      toast.error("O fim da vigência não pode ser anterior ao início.");
      return;
    }

    const parcelas = form.parcelas.trim() ? Number(form.parcelas) : null;
    if (parcelas !== null && (Number.isNaN(parcelas) || parcelas < 1)) {
      toast.error("A quantidade de parcelas deve ser maior que zero.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        projectId: Number(form.projectId),
        tipo: form.tipo,
        descricao: form.descricao.trim(),
        valor,
        formaPagamento: form.formaPagamento,
        parcelas,
        inicio: form.inicio || null,
        fim: form.fim || null,
        status: form.status,
        statusFinanceiro: form.statusFinanceiro,
      };

      if (isEdit && id) {
        await updateContract(Number(id), payload);
        toast.success("Contrato atualizado.");
      } else {
        await createContract(payload);
        toast.success("Contrato criado.");
      }
      navigate("/admin/contratos");
    } catch (error: unknown) {
      toast.error(toAppErrorDetails(error, "Não foi possível salvar o contrato.").message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AdminFormPage
      title={isEdit ? "Editar contrato" : "Novo contrato"}
      description="Contrato sempre vinculado a um projeto. Manutenção e hospedagem têm vigência."
      breadcrumb={[
        { label: "Painel", to: "/admin/home" },
        { label: "Contratos", to: "/admin/contratos" },
        { label: isEdit ? "Editar contrato" : "Novo contrato" },
      ]}
      backTo="/admin/contratos"
      backLabel="Voltar para contratos"
      formId="contract-form"
      onSubmit={handleSubmit}
      onCancel={() => navigate("/admin/contratos")}
      submitLabel={isEdit ? "Salvar alterações" : "Criar contrato"}
      submitting={submitting}
      loading={loading}
      notFound={notFound}
    >
      <div className="space-y-6">
        <section className="rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface sm:p-6">
          <h2 className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
            Contrato
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AdminField icon={FolderKanban} label="Projeto" htmlFor="contract-project" className="sm:col-span-2">
              <select
                id="contract-project"
                value={form.projectId}
                onChange={(event) => update("projectId", event.target.value)}
                disabled={submitting}
                className={adminSelectClasses}
              >
                <option value="">Selecione o projeto</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.nome}
                    {project.clientNome ? ` · ${project.clientNome}` : ""}
                  </option>
                ))}
              </select>
            </AdminField>

            <AdminField icon={FileText} label="Tipo" htmlFor="contract-tipo">
              <select
                id="contract-tipo"
                value={form.tipo}
                onChange={(event) => update("tipo", event.target.value as ContractType)}
                disabled={submitting}
                className={adminSelectClasses}
              >
                {Object.entries(contractTypes).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </AdminField>

            <AdminField icon={FileText} label="Status" htmlFor="contract-status">
              <select
                id="contract-status"
                value={form.status}
                onChange={(event) => update("status", event.target.value as ContractStatus)}
                disabled={submitting}
                className={adminSelectClasses}
              >
                {Object.entries(contractStatuses).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </AdminField>

            <AdminField icon={FileText} label="Descrição" htmlFor="contract-descricao" className="sm:col-span-2">
              <Input
                id="contract-descricao"
                value={form.descricao}
                onChange={(event) => update("descricao", event.target.value)}
                placeholder="Manutenção mensal do site"
                maxLength={500}
                disabled={submitting}
                className={adminInputClasses}
              />
            </AdminField>
          </div>
        </section>

        <section className="rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface sm:p-6">
          <h2 className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
            Valores e vigência
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <AdminField icon={Wallet} label="Valor (R$)" htmlFor="contract-valor">
              <Input
                id="contract-valor"
                inputMode="decimal"
                value={form.valor}
                onChange={(event) => update("valor", event.target.value)}
                disabled={submitting}
                className={adminInputClasses}
              />
            </AdminField>

            <AdminField icon={Wallet} label="Forma de pagamento" htmlFor="contract-forma">
              <select
                id="contract-forma"
                value={form.formaPagamento}
                onChange={(event) =>
                  update("formaPagamento", event.target.value as ContractPaymentForm)
                }
                disabled={submitting}
                className={adminSelectClasses}
              >
                {Object.entries(contractPaymentForms).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </AdminField>

            <AdminField icon={Wallet} label="Parcelas" htmlFor="contract-parcelas">
              <Input
                id="contract-parcelas"
                inputMode="numeric"
                value={form.parcelas}
                onChange={(event) => update("parcelas", event.target.value.replace(/\D/g, ""))}
                placeholder="Opcional"
                disabled={submitting}
                className={adminInputClasses}
              />
            </AdminField>

            <AdminField icon={CalendarClock} label="Início" htmlFor="contract-inicio">
              <Input
                id="contract-inicio"
                type="date"
                value={form.inicio}
                onChange={(event) => update("inicio", event.target.value)}
                disabled={submitting}
                className={adminInputClasses}
              />
            </AdminField>

            <AdminField icon={CalendarClock} label="Fim" htmlFor="contract-fim">
              <Input
                id="contract-fim"
                type="date"
                value={form.fim}
                onChange={(event) => update("fim", event.target.value)}
                disabled={submitting}
                className={adminInputClasses}
              />
            </AdminField>

            <AdminField icon={Wallet} label="Status financeiro" htmlFor="contract-financeiro">
              <select
                id="contract-financeiro"
                value={form.statusFinanceiro}
                onChange={(event) =>
                  update("statusFinanceiro", event.target.value as ContractFinancialStatus)
                }
                disabled={submitting}
                className={adminSelectClasses}
              >
                {Object.entries(contractFinancialStatuses).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </AdminField>
          </div>
        </section>

        <ClientDataCard
          clientId={selectedProject?.clientId ?? null}
          clientName={selectedProject?.clientNome ?? null}
        />

        {isEdit && id && (
          <>
            <ContractDocumentsSection contractId={Number(id)} />
            <InstallmentsSection contractId={Number(id)} />
          </>
        )}
      </div>
    </AdminFormPage>
  );
}

export default function AdminContractFormPage() {
  const { id } = useParams<{ id: string }>();
  return <ContractFormContent key={id ?? "new"} id={id} />;
}
