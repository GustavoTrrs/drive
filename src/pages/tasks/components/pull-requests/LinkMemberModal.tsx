import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { toAppErrorDetails } from "@/lib/appError";
import { getAllMembers, type MemberAdminBackend } from "@/services/members.service";
import {
  linkGithubMember,
  type GithubPullRequest,
} from "@/services/github.service";

type Props = {
  pr: GithubPullRequest;
  onClose: () => void;
  onLinked: () => void;
};

export function LinkMemberModal({ pr, onClose, onLinked }: Props) {
  const [membros, setMembros] = useState<MemberAdminBackend[]>([]);
  const [escolhido, setEscolhido] = useState(pr.membroId ? String(pr.membroId) : "");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let active = true;
    getAllMembers()
      .then((lista) => {
        if (active) setMembros(lista);
      })
      .catch(() => {
        if (active) toast.error("Não foi possível carregar os membros.");
      })
      .finally(() => {
        if (active) setCarregando(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function salvar() {
    if (!escolhido) return;
    setSalvando(true);
    try {
      await linkGithubMember(pr.id, Number(escolhido));
      toast.success("Membro vinculado à PR.");
      onLinked();
    } catch (error: unknown) {
      toast.error(toAppErrorDetails(error, "Não foi possível vincular.").message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Modal isOpen onClose={onClose} title="Vincular autor ao membro" width="lg">
      <div className="space-y-4">
        <p className="text-sm text-brand-950/70 dark:text-white/70">
          PR <strong>#{pr.numero}</strong> — {pr.titulo}
          {pr.autorLogin ? ` (autor @${pr.autorLogin})` : ""}
        </p>

        <div>
          <label
            htmlFor="pr-membro"
            className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60"
          >
            Membro
          </label>
          <select
            id="pr-membro"
            value={escolhido}
            disabled={carregando}
            onChange={(event) => setEscolhido(event.target.value)}
            className="mt-1 h-10 w-full rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 disabled:opacity-60 dark:border-admin-border dark:bg-admin-surface dark:text-white"
          >
            <option value="">{carregando ? "Carregando…" : "Selecione…"}</option>
            {membros.map((membro) => (
              <option key={membro.id} value={membro.id}>
                {membro.nome} {membro.email ? `· ${membro.email}` : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-admin border border-brand-blue-100 px-4 py-2 text-sm font-semibold text-brand-950 dark:border-admin-border dark:text-white"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => void salvar()}
            disabled={!escolhido || salvando || carregando}
            className="inline-flex items-center gap-2 rounded-admin bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-deep disabled:opacity-50 dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            {salvando && <Loader2 className="size-4 animate-spin" />}
            Vincular
          </button>
        </div>
      </div>
    </Modal>
  );
}
