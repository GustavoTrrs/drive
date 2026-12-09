import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { AdminFormPage } from "@/pages/auth/components/AdminFormPage";
import { IndicadorForm } from "@/pages/indicadores/components/IndicadorForm";
import {
  createIndicador,
  getIndicadorById,
  toIndicadorPayload,
  updateIndicador,
  type IndicadorPayload,
} from "@/services/indicadores.service";

const emptyIndicador: IndicadorPayload = {
  nome: "",
  valor: "",
  descricao: "",
};

function IndicadorFormContent({ id }: { id?: string }) {
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState<IndicadorPayload>(emptyIndicador);
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;

    let active = true;
    getIndicadorById(Number(id))
      .then((indicador) => {
        if (active) setForm(toIndicadorPayload(indicador));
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

    if (!form.nome.trim()) {
      toast.error("Informe o nome do indicador.");
      return;
    }

    if (!form.valor.trim()) {
      toast.error("Informe o valor do indicador.");
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit && id) {
        await updateIndicador(Number(id), form);
        toast.success("Indicador atualizado com sucesso!");
      } else {
        await createIndicador(form);
        toast.success("Indicador criado com sucesso!");
      }
      navigate("/admin/indicadores");
    } catch {
      toast.error("Erro ao salvar indicador.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AdminFormPage
      title={isEdit ? "Editar indicador" : "Novo indicador"}
      description={
        isEdit
          ? "Atualize o número e a descrição exibidos no site."
          : "Cadastre uma métrica ou número institucional para exibir no site."
      }
      breadcrumb={[
        { label: "Painel", to: "/admin/home" },
        { label: "Indicadores", to: "/admin/indicadores" },
        { label: isEdit ? "Editar indicador" : "Novo indicador" },
      ]}
      backTo="/admin/indicadores"
      backLabel="Voltar para indicadores"
      formId="indicador-form"
      onSubmit={handleSubmit}
      onCancel={() => navigate("/admin/indicadores")}
      submitLabel={isEdit ? "Salvar alterações" : "Criar indicador"}
      submitting={submitting}
      loading={loading}
      notFound={notFound}
    >
      <IndicadorForm value={form} onChange={setForm} disabled={submitting} />
    </AdminFormPage>
  );
}

export default function AdminIndicadorFormPage() {
  const { id } = useParams<{ id: string }>();
  return <IndicadorFormContent key={id ?? "new"} id={id} />;
}
