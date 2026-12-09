import { useState } from "react";
import { Check, Copy, Mail, MailWarning } from "lucide-react";
import { Modal } from "@/components/shared/Modal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { InviteResponse } from "@/services/members.service";
import { toast } from "sonner";

interface Props {
  result: InviteResponse | null;
  onClose: () => void;
}

export function InviteResultModal({ result, onClose }: Props) {
  const [copied, setCopied] = useState(false);

  if (!result) return null;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(result!.inviteUrl);
      setCopied(true);
      toast.success("Link copiado!");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Não foi possível copiar. Selecione o link manualmente.");
    }
  }

  return (
    <Modal isOpen onClose={onClose} title="Convite gerado" width="2xl">
      <div className="space-y-5">
        <div
          className={`flex items-start gap-3 rounded-admin border px-4 py-3 text-sm font-medium ${
            result.emailSent
              ? "border-brand-blue-200 bg-brand-blue-50 text-brand-950 dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-white"
              : "border-brand-200 bg-brand-50 text-brand-950 dark:border-brand-violet/40 dark:bg-brand-magenta/15 dark:text-white"
          }`}
        >
          {result.emailSent ? (
            <Mail className="mt-0.5 size-4 shrink-0 text-brand-blue dark:text-brand-blue-200" />
          ) : (
            <MailWarning className="mt-0.5 size-4 shrink-0 text-brand-700 dark:text-brand-300" />
          )}
          <p>
            {result.emailSent
              ? `Convite enviado para ${result.email}.`
              : `O envio automático não foi concluído. Copie o link abaixo e envie para ${result.email}.`}
          </p>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-200">
            Link de cadastro
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              readOnly
              value={result.inviteUrl}
              onFocus={(event) => event.currentTarget.select()}
              className="h-11 flex-1 rounded-admin border-brand-blue-100 bg-brand-blue-50/50 font-mono text-xs text-brand-950 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
            />
            <Button
              type="button"
              onClick={copyLink}
              className="h-11 gap-2 rounded-admin bg-brand-blue px-5 font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? "Copiado" : "Copiar link"}
            </Button>
          </div>
          <p className="mt-2 text-xs font-medium text-brand-950/80 dark:text-white/90">
            Expira em {new Date(result.expiresAt).toLocaleString("pt-BR")}. O link é de uso único.
          </p>
        </div>

        <div className="flex justify-end border-t border-brand-blue-100 pt-4 dark:border-admin-border">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-10 rounded-admin border-brand-blue-200 px-5 font-semibold text-brand-950 hover:bg-brand-blue-50 dark:border-brand-electric/30 dark:text-white dark:hover:bg-brand-electric/20"
          >
            Fechar
          </Button>
        </div>
      </div>
    </Modal>
  );
}
