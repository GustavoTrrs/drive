import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  AtSign,
  Camera,
  ChevronRight,
  Link2,
  Loader2,
  Save,
  TriangleAlert,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { AdminField } from "@/pages/auth/components/AdminFormPage";
import { MemberLinksEditor } from "@/pages/members/components/MemberLinksEditor";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import { fileUrl } from "@/services/api";
import { uploadMyProfilePhoto } from "@/services/images.service";
import {
  getMyMemberProfile,
  updateMyMemberProfile,
  type MemberLinkPayload,
  type MyMemberProfile,
} from "@/services/members.service";

function toPayloadLinks(profile: MyMemberProfile): MemberLinkPayload[] {
  return profile.links.map((link) => ({
    tipo: link.tipo,
    label: link.label,
    url: link.url,
    exibirNoPerfil: link.exibirNoPerfil,
  }));
}

export default function MyProfilePage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<MyMemberProfile | null>(null);
  const [bio, setBio] = useState("");
  const [foto, setFoto] = useState("");
  const [links, setLinks] = useState<MemberLinkPayload[]>([]);
  const [exibirAoPublico, setExibirAoPublico] = useState(false);

  const [loading, setLoading] = useState(true);
  const [noProfile, setNoProfile] = useState(false);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let active = true;

    getMyMemberProfile()
      .then((data) => {
        if (!active) return;
        setProfile(data);
        setBio(data.bio ?? "");
        setFoto(data.fotoPerfil ?? "");
        setLinks(toPayloadLinks(data));
        setExibirAoPublico(data.exibirAoPublico);
        setNoProfile(false);
        setError(false);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        const details = toAppErrorDetails(
          loadError,
          "Não foi possível carregar seu perfil."
        );
        if (details.status === 404) setNoProfile(true);
        else setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reload]);

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      setFoto(await uploadMyProfilePhoto(file));
      toast.success("Foto enviada. Salve para confirmar.");
    } catch {
      toast.error("Não foi possível enviar a foto.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (bio.length > 1000) {
      toast.error("A bio deve ter no máximo 1.000 caracteres.");
      return;
    }

    const emptyLink = links.find((link) => !link.url.trim());
    if (emptyLink) {
      toast.error("Preencha o link ou remova a linha vazia.");
      return;
    }

    setSaving(true);
    try {
      const updated = await updateMyMemberProfile({
        bio,
        fotoPerfil: foto,
        links,
        exibirAoPublico,
      });
      setProfile(updated);
      setBio(updated.bio ?? "");
      setFoto(updated.fotoPerfil ?? "");
      setLinks(toPayloadLinks(updated));
      setExibirAoPublico(updated.exibirAoPublico);
      toast.success("Perfil atualizado.");
    } catch (saveError: unknown) {
      toast.error(
        toAppErrorDetails(saveError, "Não foi possível salvar seu perfil.")
          .message
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Link
        to="/admin/home"
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-blue transition-colors hover:text-brand-blue-deep dark:text-brand-300 dark:hover:text-brand-200"
      >
        <ArrowLeft className="size-4" />
        Voltar para o painel
      </Link>

      <nav
        aria-label="Breadcrumb"
        className="mt-5 flex flex-wrap items-center gap-1.5 text-sm text-brand-950/80 dark:text-white/90"
      >
        <Link to="/admin/home" className="hover:text-brand-blue dark:hover:text-brand-300">
          Painel
        </Link>
        <ChevronRight className="size-3.5 text-brand-700/60 dark:text-brand-200" />
        <span className="font-semibold text-brand-950 dark:text-white">Meu perfil</span>
      </nav>

      <div className="mt-4">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
          Meu perfil
        </h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/90">
          Atualize sua bio, foto e redes sociais. Cargo e diretorias são
          definidos por um administrador; se seu perfil aparece no site, você
          decide aqui.
        </p>
      </div>

      <div className="mt-8">
        {loading ? (
          <div
            aria-busy="true"
            className="space-y-5 rounded-admin border border-brand-blue-100 bg-white p-6 shadow-card dark:border-admin-border dark:bg-admin-surface sm:p-8"
          >
            <div className="h-24 w-24 animate-pulse rounded-full bg-brand-blue-50 dark:bg-brand-electric/15" />
            <div className="h-11 w-full animate-pulse rounded-admin bg-brand-blue-50 dark:bg-brand-electric/15" />
            <div className="h-44 w-full animate-pulse rounded-admin bg-brand-blue-50 dark:bg-brand-electric/15" />
          </div>
        ) : noProfile ? (
          <div className="rounded-admin border border-brand-blue-100 bg-white p-8 text-center shadow-card dark:border-admin-border dark:bg-admin-surface">
            <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300">
              <Users className="size-6" />
            </span>
            <h2 className="mt-4 font-heading text-xl font-semibold text-brand-950 dark:text-white">
              Seu usuário ainda não tem perfil de membro
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-brand-950/80 dark:text-white/90">
              Peça a um administrador para vincular seu usuário a um perfil de
              membro. Depois disso, você poderá editar sua bio, foto e links aqui.
            </p>
            <Link
              to="/admin/home"
              className="mt-6 inline-flex items-center gap-2 rounded-admin bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              <ArrowLeft className="size-4" />
              Voltar para o painel
            </Link>
          </div>
        ) : error || !profile ? (
          <div className="rounded-admin border border-brand-blue-100 bg-white p-8 text-center shadow-card dark:border-admin-border dark:bg-admin-surface">
            <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400">
              <TriangleAlert className="size-6" />
            </span>
            <h2 className="mt-4 font-heading text-xl font-semibold text-brand-950 dark:text-white">
              Não foi possível carregar seu perfil
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-brand-950/80 dark:text-white/90">
              Verifique sua conexão e tente novamente.
            </p>
            <Button
              type="button"
              onClick={() => {
                setLoading(true);
                setError(false);
                setReload((token) => token + 1);
              }}
              className="mt-6 bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              Tentar novamente
            </Button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-admin border border-brand-blue-100 bg-white shadow-card dark:border-admin-border dark:bg-admin-surface"
          >
            <div className="space-y-6 p-6 sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleUpload}
                  />
                  <button
                    type="button"
                    disabled={uploading || saving}
                    onClick={() => fileInputRef.current?.click()}
                    className="group relative flex size-24 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-brand-blue-200 bg-brand-blue-50 text-brand-blue transition-colors hover:border-brand-blue/50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-brand-300"
                  >
                    {foto ? (
                      <>
                        <img
                          src={fileUrl(foto)}
                          alt="Sua foto de perfil"
                          className="size-full object-cover"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-brand-navy/0 text-white opacity-0 transition-all group-hover:bg-brand-navy/50 group-hover:opacity-100">
                          <Camera className="size-5" />
                        </span>
                      </>
                    ) : uploading ? (
                      <span className="size-5 animate-spin rounded-full border-2 border-brand-blue border-t-transparent" />
                    ) : (
                      <Camera className="size-8" />
                    )}
                  </button>
                  {foto && (
                    <button
                      type="button"
                      onClick={() => setFoto("")}
                      disabled={uploading || saving}
                      aria-label="Remover foto"
                      className="absolute right-0 top-0 flex size-7 items-center justify-center rounded-full border border-brand-blue-100 bg-white text-brand-950/80 shadow-sm transition-colors hover:text-red-600 disabled:opacity-50 dark:border-brand-electric/30 dark:bg-brand-navy dark:text-white/90 dark:hover:text-red-400"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="font-heading text-xl font-semibold text-brand-950 dark:text-white">
                    {profile.nome}
                  </p>
                  <p className="text-sm text-brand-950/70 dark:text-white/70">
                    {profile.email}
                  </p>
                  {profile.cargo && (
                    <p className="mt-1 text-sm font-medium text-brand-blue dark:text-brand-200">
                      {profile.cargo}
                    </p>
                  )}
                  <p className="mt-2 text-xs text-brand-950/50 dark:text-white/50">
                    Clique na foto para enviar ou trocar.
                  </p>
                </div>
              </div>

              <AdminField icon={AtSign} label="Bio" htmlFor="profile-bio">
                <textarea
                  id="profile-bio"
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  maxLength={1000}
                  rows={5}
                  disabled={saving}
                  placeholder="Conte um pouco sobre você, o que faz na D3TEC e seus interesses."
                  className="w-full rounded-admin border border-brand-blue-100 bg-white px-3 py-2 text-sm text-brand-950 placeholder:text-brand-950/50 outline-none transition-colors focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 disabled:opacity-60 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60"
                />
                <p className="mt-1 text-right text-[11px] text-brand-950/50 dark:text-white/50">
                  {bio.length}/1000
                </p>
              </AdminField>

              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Link2 className="size-4 text-brand-blue dark:text-brand-300" />
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-200">
                    Redes sociais
                  </p>
                </div>
                <MemberLinksEditor
                  value={links}
                  onChange={setLinks}
                  disabled={saving || uploading}
                />
              </div>

              {profile.directorias.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-200">
                    Diretorias
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {profile.directorias.map((diretoria) => (
                      <span
                        key={diretoria.id}
                        className="rounded-none border border-brand-blue-100 bg-brand-blue-50/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-blue dark:border-brand-electric/25 dark:bg-brand-electric/10 dark:text-brand-200"
                      >
                        {diretoria.nome}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] text-brand-950/50 dark:text-white/50">
                    As diretorias são gerenciadas por um administrador.
                  </p>
                </div>
              )}

              <div className="rounded-admin border border-brand-blue-100 bg-brand-blue-50/40 p-4 dark:border-admin-border dark:bg-brand-electric/5">
                <label
                  htmlFor="profile-publico"
                  className="flex cursor-pointer items-start gap-3"
                >
                  <Checkbox
                    id="profile-publico"
                    checked={exibirAoPublico}
                    onCheckedChange={(checked) =>
                      setExibirAoPublico(!!checked)
                    }
                    disabled={saving || uploading}
                    className="mt-0.5"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-brand-950 dark:text-white">
                      Exibir meu perfil no site
                    </span>
                    <span className="mt-0.5 block text-xs leading-5 text-brand-950/70 dark:text-white/70">
                      Seu nome, cargo, bio, foto e links aparecem na seção da
                      equipe na home e na página Sobre nós. Desmarque para sair
                      do site sem perder o perfil.
                    </span>
                  </span>
                </label>
                {exibirAoPublico && (
                  <Link
                    to="/sobre-nos"
                    className="mt-2 inline-flex items-center gap-1.5 pl-7 text-xs font-semibold text-brand-blue hover:underline dark:text-brand-300"
                  >
                    Ver como aparece no site
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                )}
              </div>
            </div>

            <div
              className={cn(
                "flex flex-col-reverse gap-3 border-t border-brand-blue-100 px-6 py-5 dark:border-admin-border sm:flex-row sm:items-center sm:justify-end sm:px-8"
              )}
            >
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/admin/home")}
                disabled={saving}
                className="h-11 rounded-admin border-brand-blue-200 px-5 font-semibold text-brand-950 hover:bg-brand-blue-50 dark:border-brand-electric/30 dark:text-white dark:hover:bg-brand-electric/20"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={saving || uploading}
                className="h-11 gap-2 rounded-admin bg-brand-blue px-6 font-semibold text-white shadow-lg shadow-brand-blue/20 hover:bg-brand-blue-deep dark:bg-brand-violet dark:shadow-brand-magenta/20 dark:hover:bg-brand-magenta"
              >
                {saving ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}
                {saving ? "Salvando..." : "Salvar perfil"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
