import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { AdminFormPage } from "@/pages/auth/components/AdminFormPage";
import { PartnerForm } from "@/pages/partners/components/PartnerForm";
import {
  createPartner,
  getPartnerById,
  toPartnerPayload,
  updatePartner,
  type PartnerPayload,
} from "@/services/partners.service";

const emptyPartner: PartnerPayload = {
  nome: "",
  logo: "",
  link: "",
  tipo: "CLIENTE",
  ativo: true,
  autorizacaoExibicao: false,
};

function PartnerFormContent({ id }: { id?: string }) {
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState<PartnerPayload>(emptyPartner);
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    if (!id) return;

    let active = true;
    getPartnerById(Number(id))
      .then((partner) => {
        if (active) setForm(toPartnerPayload(partner));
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

    if (uploadingLogo) {
      toast.info("Aguarde o upload da logo terminar.");
      return;
    }

    if (!form.nome.trim()) {
      toast.error("Informe o nome do parceiro.");
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit && id) {
        await updatePartner(Number(id), form);
        toast.success("Parceiro atualizado com sucesso!");
      } else {
        await createPartner(form);
        toast.success("Parceiro criado com sucesso!");
      }
      navigate("/admin/partners");
    } catch {
      toast.error("Erro ao salvar parceiro.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AdminFormPage
      title={isEdit ? "Editar parceiro" : "Novo parceiro"}
      description={
        isEdit
          ? "Atualize os dados, a logo e a exibição do parceiro."
          : "Cadastre um cliente, parceiro ou instituição para exibir no site."
      }
      breadcrumb={[
        { label: "Painel", to: "/admin/home" },
        { label: "Parceiros", to: "/admin/partners" },
        { label: isEdit ? "Editar parceiro" : "Novo parceiro" },
      ]}
      backTo="/admin/partners"
      backLabel="Voltar para parceiros"
      formId="partner-form"
      onSubmit={handleSubmit}
      onCancel={() => navigate("/admin/partners")}
      submitLabel={isEdit ? "Salvar alterações" : "Criar parceiro"}
      submitting={submitting}
      loading={loading}
      notFound={notFound}
    >
      <PartnerForm
        value={form}
        onChange={setForm}
        onUploadingChange={setUploadingLogo}
        disabled={submitting}
      />
    </AdminFormPage>
  );
}

export default function AdminPartnerFormPage() {
  const { id } = useParams<{ id: string }>();
  return <PartnerFormContent key={id ?? "new"} id={id} />;
}
