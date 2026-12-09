import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { AdminFormPage } from "@/pages/auth/components/AdminFormPage";
import { ServiceForm } from "@/pages/services/components/ServiceForm";
import {
  createService,
  getServiceById,
  toServicePayload,
  updateService,
  type ServicePayload,
} from "@/services/services.service";

const emptyService: ServicePayload = {
  nome: "",
  descricaoCurta: "",
  descricaoDetalhada: "",
  problemasQueResolve: "",
  beneficios: "",
  icone: "",
  ctaTexto: "Fale conosco",
  ctaLink: "/contato",
};

function ServiceFormContent({ id }: { id?: string }) {
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState<ServicePayload>(emptyService);
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;

    let active = true;
    getServiceById(Number(id))
      .then((service) => {
        if (active) setForm(toServicePayload(service));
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
      toast.error("Informe o nome do serviço.");
      return;
    }

    if (!form.descricaoCurta.trim()) {
      toast.error("Informe a descrição curta.");
      return;
    }

    const plainDescription = form.descricaoDetalhada
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .trim();

    if (!plainDescription) {
      toast.error("Informe a descrição detalhada.");
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit && id) {
        await updateService(Number(id), form);
        toast.success("Serviço atualizado com sucesso!");
      } else {
        await createService(form);
        toast.success("Serviço criado com sucesso!");
      }
      navigate("/admin/services");
    } catch {
      toast.error("Erro ao salvar serviço.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AdminFormPage
      title={isEdit ? "Editar serviço" : "Novo serviço"}
      description={
        isEdit
          ? "Atualize as informações, o ícone e os textos do serviço."
          : "Preencha os dados do serviço que será exibido no site."
      }
      breadcrumb={[
        { label: "Painel", to: "/admin/home" },
        { label: "Serviços", to: "/admin/services" },
        { label: isEdit ? "Editar serviço" : "Novo serviço" },
      ]}
      backTo="/admin/services"
      backLabel="Voltar para serviços"
      formId="service-form"
      onSubmit={handleSubmit}
      onCancel={() => navigate("/admin/services")}
      submitLabel={isEdit ? "Salvar alterações" : "Criar serviço"}
      submitting={submitting}
      loading={loading}
      notFound={notFound}
    >
      <ServiceForm value={form} onChange={setForm} disabled={submitting} />
    </AdminFormPage>
  );
}

export default function AdminServiceFormPage() {
  const { id } = useParams<{ id: string }>();
  return <ServiceFormContent key={id ?? "new"} id={id} />;
}
