import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import {
  Eye,
  FileText,
  Heading,
  ImageIcon,
  Layers,
  Tag,
  Upload,
  User,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { TextEditor } from "@/components/shared/TextEditor";
import { TagSelector } from "@/components/shared/TagSelector";
import {
  AdminField,
  adminInputClasses,
  adminSelectClasses,
} from "@/pages/auth/components/AdminFormPage";
import { fileUrl, http } from "@/services/api";
import { uploadImage } from "@/services/images.service";
import type { PostPayload } from "@/services/posts.service";

type CategoriaType = { id: number; nome: string; slug: string };
type TagOption = { id: number; nome: string };

type PostFormProps = {
  value: PostPayload;
  onChange: (next: PostPayload) => void;
  disabled?: boolean;
};

export function PostForm({ value, onChange, disabled = false }: PostFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [categorias, setCategorias] = useState<CategoriaType[]>([]);
  const [tags, setTags] = useState<TagOption[]>([]);
  const [uploading, setUploading] = useState(false);

  function loadTags() {
    http
      .get<TagOption[]>("/admin/tags")
      .then((response) => setTags(response.data))
      .catch(() => {});
  }

  useEffect(() => {
    http
      .get<CategoriaType[]>("/categorias")
      .then((response) => setCategorias(response.data))
      .catch(() => {});
    loadTags();
  }, []);

  function handleChange(field: keyof PostPayload, next: unknown) {
    onChange({ ...value, [field]: next });
  }

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      handleChange("imagemCapa", url);
    } catch {
      // silencioso
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <AdminField icon={ImageIcon} label="Imagem de capa" className="md:col-span-2">
        <div className="mb-2 flex items-center justify-end">
          {value.imagemCapa && (
            <button
              type="button"
              onClick={() => handleChange("imagemCapa", "")}
              disabled={disabled}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 transition-colors hover:text-red-700 disabled:opacity-50 dark:text-red-400 dark:hover:text-red-300"
            >
              <X className="size-3.5" />
              Remover capa
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={handleUpload}
        />

        <button
          type="button"
          disabled={disabled || uploading}
          onClick={() => fileInputRef.current?.click()}
          className="group relative flex h-52 w-full cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-admin border-2 border-dashed border-brand-blue-200 bg-brand-blue-50/50 text-sm transition-colors hover:border-brand-blue/50 hover:bg-brand-blue-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-brand-electric/30 dark:bg-admin-surface-soft dark:hover:border-brand-magenta/60 dark:hover:bg-admin-surface-hover"
        >
          {value.imagemCapa ? (
            <>
              <img
                src={fileUrl(value.imagemCapa)}
                alt="Capa do post"
                className="absolute inset-0 size-full object-cover"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-brand-navy/0 text-white opacity-0 transition-all group-hover:bg-brand-navy/50 group-hover:opacity-100">
                <span className="inline-flex items-center gap-1.5 rounded-admin bg-brand-navy/70 px-3 py-2 text-sm font-semibold">
                  <Upload className="size-4" />
                  Trocar imagem
                </span>
              </span>
            </>
          ) : uploading ? (
            <>
              <span className="size-6 animate-spin rounded-full border-2 border-brand-blue border-t-transparent" />
              <span className="text-sm font-medium text-brand-blue dark:text-brand-300">
                Enviando...
              </span>
            </>
          ) : (
            <>
              <span className="flex size-12 items-center justify-center rounded-admin bg-brand-blue-100 text-brand-blue transition-colors group-hover:bg-brand-blue-200 dark:bg-brand-electric/15 dark:text-brand-300">
                <Upload className="size-6" />
              </span>
              <span className="text-center">
                <span className="block text-sm font-semibold text-brand-950 dark:text-white">
                  Clique para fazer upload
                </span>
                <span className="mt-1 block text-xs text-brand-950/80 dark:text-white/90">
                  PNG, JPG ou WebP
                </span>
              </span>
            </>
          )}
        </button>
      </AdminField>

      <AdminField icon={Heading} label="Título" htmlFor="titulo" className="md:col-span-2">
        <Input
          id="titulo"
          value={value.titulo}
          onChange={(event) => handleChange("titulo", event.target.value)}
          placeholder="Digite o título do post"
          disabled={disabled}
          className={adminInputClasses}
        />
      </AdminField>

      <AdminField icon={User} label="Autor" htmlFor="autor">
        <Input
          id="autor"
          value={value.autor}
          onChange={(event) => handleChange("autor", event.target.value)}
          disabled={disabled}
          className={adminInputClasses}
        />
      </AdminField>

      <AdminField icon={Layers} label="Categoria" htmlFor="categoriaId">
        <select
          id="categoriaId"
          value={value.categoriaId ?? ""}
          onChange={(event) =>
            handleChange(
              "categoriaId",
              event.target.value ? Number(event.target.value) : null
            )
          }
          disabled={disabled}
          className={adminSelectClasses}
        >
          <option value="">Sem categoria</option>
          {categorias.map((categoria) => (
            <option key={categoria.id} value={categoria.id}>
              {categoria.nome}
            </option>
          ))}
        </select>
      </AdminField>

      <AdminField icon={Tag} label="Tags">
        <TagSelector
          tags={tags}
          selectedIds={value.tagIds ?? []}
          onChange={(ids) => handleChange("tagIds", ids)}
          onTagCreated={loadTags}
        />
      </AdminField>

      <AdminField icon={Eye} label="Publicação">
        <div className="flex h-11 items-center gap-3 rounded-admin border border-brand-blue-100 bg-brand-blue-50/50 px-4 dark:border-brand-electric/30 dark:bg-admin-surface-soft">
          <Checkbox
            id="exibirAoPublico"
            checked={value.exibirAoPublico}
            onCheckedChange={(checked) =>
              handleChange("exibirAoPublico", !!checked)
            }
            disabled={disabled}
          />
          <Label
            htmlFor="exibirAoPublico"
            className="cursor-pointer text-sm font-medium text-brand-950 dark:text-white"
          >
            Exibir ao público
          </Label>
        </div>
      </AdminField>

      <AdminField icon={FileText} label="Descrição" className="md:col-span-2">
        <TextEditor
          value={value.descricao}
          onChange={(html) => handleChange("descricao", html)}
        />
      </AdminField>
    </div>
  );
}
