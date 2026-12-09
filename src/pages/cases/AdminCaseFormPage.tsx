import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { AdminFormPage } from "@/pages/auth/components/AdminFormPage";
import { CaseForm } from "@/pages/cases/components/CaseForm";
import { CaseImagesManager } from "@/pages/cases/components/CaseImagesManager";
import {
  createCase,
  getCaseById,
  toCasePayload,
  updateCase,
  type CasePayload,
} from "@/services/cases.service";

const emptyCase: CasePayload = {
  nomeProjeto: "",
  cliente: "",
  imagemCapa: "",
  siteUrl: "",
  descricao: "",
  depoimento: "",
  exibirAoPublico: false,
  featured: false,
  tagIds: [],
};

function CaseFormContent({ id }: { id?: string }) {
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState<CasePayload>(emptyCase);
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;

    let active = true;
    getCaseById(Number(id))
      .then((item) => {
        if (active) setForm(toCasePayload(item));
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

    if (!form.nomeProjeto.trim()) {
      toast.error("Informe o nome do projeto.");
      return;
    }

    const plainDescription = form.descricao
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .trim();

    if (!plainDescription) {
      toast.error("Informe a descrição do case.");
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit && id) {
        await updateCase(Number(id), form);
        toast.success("Case atualizado com sucesso!");
      } else {
        await createCase(form);
        toast.success("Case criado com sucesso!");
      }
      navigate("/admin/cases");
    } catch {
      toast.error("Erro ao salvar case.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AdminFormPage
      title={isEdit ? "Editar case" : "Novo case"}
      description={
        isEdit
          ? "Atualize as informações, a capa e a publicação do case."
          : "Preencha os dados do projeto e defina se ele já deve ficar visível no site."
      }
      breadcrumb={[
        { label: "Painel", to: "/admin/home" },
        { label: "Cases de sucesso", to: "/admin/cases" },
        { label: isEdit ? "Editar case" : "Novo case" },
      ]}
      backTo="/admin/cases"
      backLabel="Voltar para cases"
      formId="case-form"
      onSubmit={handleSubmit}
      onCancel={() => navigate("/admin/cases")}
      submitLabel={isEdit ? "Salvar alterações" : "Criar case"}
      submitting={submitting}
      loading={loading}
      notFound={notFound}
    >
      <CaseForm value={form} onChange={setForm} disabled={submitting} />

      {isEdit && id && (
        <CaseImagesManager
          caseId={Number(id)}
          currentCover={form.imagemCapa}
          onCoverChanged={(url) =>
            setForm((current) => ({ ...current, imagemCapa: url }))
          }
        />
      )}
    </AdminFormPage>
  );
}

export default function AdminCaseFormPage() {
  const { id } = useParams<{ id: string }>();
  return <CaseFormContent key={id ?? "new"} id={id} />;
}
