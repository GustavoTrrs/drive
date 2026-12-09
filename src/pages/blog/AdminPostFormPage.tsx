import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { AdminFormPage } from "@/pages/auth/components/AdminFormPage";
import { PostForm } from "@/pages/blog/components/PostForm";
import {
  createPost,
  getPostById,
  toPostPayload,
  updatePost,
  type PostPayload,
} from "@/services/posts.service";

const emptyPost: PostPayload = {
  titulo: "",
  autor: "Equipe D3TEC",
  imagemCapa: "",
  descricao: "",
  exibirAoPublico: false,
  categoriaId: null,
  tagIds: [],
};

function PostFormContent({ id }: { id?: string }) {
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState<PostPayload>(emptyPost);
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;

    let active = true;
    getPostById(Number(id))
      .then((post) => {
        if (active) setForm(toPostPayload(post));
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

    if (!form.titulo.trim()) {
      toast.error("Informe o título do post.");
      return;
    }

    const plainDescription = form.descricao
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .trim();

    if (!plainDescription) {
      toast.error("Informe a descrição do post.");
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit && id) {
        await updatePost(Number(id), form);
        toast.success("Post atualizado com sucesso!");
      } else {
        await createPost(form);
        toast.success("Post criado com sucesso!");
      }
      navigate("/admin/blog");
    } catch {
      toast.error("Erro ao salvar post.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AdminFormPage
      title={isEdit ? "Editar post" : "Novo post"}
      description={
        isEdit
          ? "Atualize o conteúdo, a capa e a publicação do post."
          : "Preencha os dados do post e defina se ele já deve ficar visível no site."
      }
      breadcrumb={[
        { label: "Painel", to: "/admin/home" },
        { label: "Blog", to: "/admin/blog" },
        { label: isEdit ? "Editar post" : "Novo post" },
      ]}
      backTo="/admin/blog"
      backLabel="Voltar para publicações"
      formId="post-form"
      onSubmit={handleSubmit}
      onCancel={() => navigate("/admin/blog")}
      submitLabel={isEdit ? "Salvar alterações" : "Criar post"}
      submitting={submitting}
      loading={loading}
      notFound={notFound}
    >
      <PostForm value={form} onChange={setForm} disabled={submitting} />
    </AdminFormPage>
  );
}

export default function AdminPostFormPage() {
  const { id } = useParams<{ id: string }>();
  return <PostFormContent key={id ?? "new"} id={id} />;
}
