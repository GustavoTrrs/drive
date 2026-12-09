import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { AdminFormPage } from "@/pages/auth/components/AdminFormPage";
import { TaskForm } from "@/pages/tasks/components/TaskForm";
import {
  categoriesForType,
  createTask,
  getTaskById,
  updateTask,
  type TaskCategory,
  type TaskPayload,
  type TaskType,
} from "@/services/tasks.service";
import { getPublicDirectorates } from "@/services/directorates.service";
import type { Directorate } from "@/services/members.service";

function resolveTipo(value: string | null, taskTipo?: TaskType): TaskType {
  if (taskTipo) return taskTipo;
  return value === "PROJETOS" ? "PROJETOS" : "EMPRESA";
}

function resolveCategory(
  value: string | null,
  tipo: TaskType
): TaskCategory {
  const categorias = categoriesForType(tipo);
  const found = categorias.find((category) => category.value === value);
  return found ? found.value : categorias[0].value;
}

function TaskFormContent({ id }: { id?: string }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEdit = Boolean(id);
  const tipoInicial = resolveTipo(searchParams.get("tipo"));

  const [directorates, setDirectorates] = useState<Directorate[]>([]);
  const [form, setForm] = useState<TaskPayload>(() => ({
    title: "",
    description: "",
    tipo: tipoInicial,
    category: resolveCategory(searchParams.get("category"), tipoInicial),
    status: "TODO",
    prioridade: "MEDIA",
    criarIssueGithub: false,
    scoringTypeId: null,
  }));
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getPublicDirectorates().then(setDirectorates).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!id) return;

    let active = true;
    getTaskById(Number(id))
      .then((task) => {
        if (active) {
          setForm({
            title: task.title,
            description: task.description,
            tipo: task.tipo,
            category: task.category,
            status: task.status,
            colunaId: task.colunaId,
            projetoId: task.projetoId,
            diretoriaId: task.diretoriaId,
            prazo: task.prazo,
            prioridade: task.prioridade,
            repoFullName: task.repoFullName,
            criarIssueGithub: false,
            scoringTypeId: task.scoringTypeId,
          });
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.title.trim()) {
      toast.error("Informe o título da tarefa.");
      return;
    }
    if (form.tipo === "EMPRESA" && !form.diretoriaId) {
      toast.error("Selecione a diretoria da tarefa.");
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit && id) {
        await updateTask(Number(id), form);
        toast.success("Tarefa atualizada com sucesso!");
      } else {
        await createTask(form);
        toast.success("Tarefa criada com sucesso!");
      }
      navigate(
        form.tipo === "PROJETOS" ? "/admin/tasks/projetos" : "/admin/tasks"
      );
    } catch {
      toast.error("Erro ao salvar tarefa.");
    } finally {
      setSubmitting(false);
    }
  }

  const voltarPara =
    form.tipo === "PROJETOS" ? "/admin/tasks/projetos" : "/admin/tasks";

  return (
    <AdminFormPage
      title={isEdit ? "Editar tarefa" : "Nova tarefa"}
      description={
        isEdit
          ? "Atualize as informações e o andamento da tarefa."
          : form.tipo === "PROJETOS"
            ? "Cadastre uma tarefa da diretoria de Projetos."
            : "Cadastre uma tarefa operacional da empresa e escolha a diretoria."
      }
      breadcrumb={[
        { label: "Painel", to: "/admin/home" },
        {
          label: form.tipo === "PROJETOS" ? "Tarefas de Projetos" : "Tarefas da Empresa",
          to: voltarPara,
        },
        { label: isEdit ? "Editar tarefa" : "Nova tarefa" },
      ]}
      backTo={voltarPara}
      backLabel="Voltar para tarefas"
      formId="task-form"
      onSubmit={handleSubmit}
      onCancel={() => navigate(voltarPara)}
      submitLabel={isEdit ? "Salvar alterações" : "Criar tarefa"}
      submitting={submitting}
      loading={loading}
      notFound={notFound}
    >
      <TaskForm
        value={form}
        onChange={setForm}
        tipo={form.tipo}
        directorates={directorates}
        disabled={submitting}
      />
    </AdminFormPage>
  );
}

export default function AdminTaskFormPage() {
  const { id } = useParams<{ id: string }>();
  return <TaskFormContent key={id ?? "new"} id={id} />;
}
