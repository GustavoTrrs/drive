import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { AdminFormPage } from "@/pages/auth/components/AdminFormPage";
import {
  MemberForm,
  type MemberFormErrors,
} from "@/pages/members/components/MemberForm";
import {
  createMember,
  getMemberById,
  updateMember,
  type MemberAdminBackend,
  type MemberCreatePayload,
} from "@/services/members.service";

const emptyMember: MemberCreatePayload = {
  nome: "",
  email: "",
  password: "",
  role: "BASIC",
  cargo: "",
  fotoPerfil: "",
  links: [],
  diretoriaIds: [],
  exibirAoPublico: false,
};

function toFormPayload(member: MemberAdminBackend): MemberCreatePayload {
  return {
    nome: member.nome ?? "",
    email: member.email ?? "",
    password: "",
    role: member.role ?? "BASIC",
    cargo: member.cargo ?? "",
    fotoPerfil: member.fotoPerfil ?? "",
    links: (member.links ?? []).map((link) => ({
      tipo: link.tipo,
      label: link.label,
      url: link.url,
      exibirNoPerfil: link.exibirNoPerfil,
    })),
    diretoriaIds: (member.directorias ?? []).map((directoria) => directoria.id),
    exibirAoPublico: member.exibirAoPublico ?? false,
  };
}

function getErrorMessage(error: unknown, fallback: string) {
  const maybe = error as { response?: { data?: { message?: string } } };
  return maybe?.response?.data?.message || fallback;
}

function MemberFormContent({ id }: { id?: string }) {
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState<MemberCreatePayload>(emptyMember);
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [errors, setErrors] = useState<MemberFormErrors>({});

  useEffect(() => {
    if (!id) return;

    let active = true;
    getMemberById(Number(id))
      .then((member) => {
        if (active) setForm(toFormPayload(member));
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

  function validate() {
    const nextErrors: MemberFormErrors = {};

    if (!form.nome.trim()) {
      nextErrors.nome = "Informe o nome do membro.";
    }

    if (!form.email.trim()) {
      nextErrors.email = "Informe o e-mail.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = "Informe um e-mail válido.";
    }

    if (!isEdit && !form.password) {
      nextErrors.password = "A senha é obrigatória.";
    } else if (form.password && form.password.length < 6) {
      nextErrors.password = "A senha deve ter no mínimo 6 caracteres.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (uploadingPhoto) {
      toast.info("Aguarde o upload da foto terminar.");
      return;
    }

    if (!validate()) return;

    setSubmitting(true);
    try {
      if (isEdit && id) {
        await updateMember(Number(id), {
          nome: form.nome.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          cargo: form.cargo,
          fotoPerfil: form.fotoPerfil,
          links: (form.links ?? []).filter((link) => link.url.trim()),
          diretoriaIds: form.diretoriaIds ?? [],
          exibirAoPublico: form.exibirAoPublico,
        });
        toast.success("Membro atualizado com sucesso!");
      } else {
        await createMember({
          ...form,
          nome: form.nome.trim(),
          email: form.email.trim().toLowerCase(),
          links: (form.links ?? []).filter((link) => link.url.trim()),
          diretoriaIds: form.diretoriaIds ?? [],
        });
        toast.success("Membro criado com sucesso!");
      }
      navigate("/admin/members");
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Erro ao salvar. Verifique os dados."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AdminFormPage
      title={isEdit ? "Editar membro" : "Novo membro"}
      description={
        isEdit
          ? "Atualize o perfil público, o contato e o acesso do membro."
          : "Crie o perfil público e a conta de acesso do novo membro."
      }
      breadcrumb={[
        { label: "Painel", to: "/admin/home" },
        { label: "Membros", to: "/admin/members" },
        { label: isEdit ? "Editar membro" : "Novo membro" },
      ]}
      backTo="/admin/members"
      backLabel="Voltar para membros"
      formId="member-form"
      onSubmit={handleSubmit}
      onCancel={() => navigate("/admin/members")}
      submitLabel={isEdit ? "Salvar alterações" : "Criar membro"}
      submitting={submitting}
      loading={loading}
      notFound={notFound}
    >
      <MemberForm
        value={form}
        onChange={setForm}
        errors={errors}
        onClearErrors={() => setErrors({})}
        isEdit={isEdit}
        onUploadingChange={setUploadingPhoto}
        disabled={submitting}
      />
    </AdminFormPage>
  );
}

export default function AdminMemberFormPage() {
  const { id } = useParams<{ id: string }>();
  return <MemberFormContent key={id ?? "new"} id={id} />;
}
