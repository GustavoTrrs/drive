import { Plus, Trash2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MemberLinkPayload, MemberLinkType } from "@/services/members.service";
import {
  defaultMemberLinkLabel,
  memberLinkPlaceholder,
  memberLinkTypes,
} from "@/pages/members/memberLinks";

type MemberLinksEditorProps = {
  value: MemberLinkPayload[];
  onChange: (links: MemberLinkPayload[]) => void;
  disabled?: boolean;
};

export function MemberLinksEditor({
  value,
  onChange,
  disabled = false,
}: MemberLinksEditorProps) {
  function updateLink(index: number, patch: Partial<MemberLinkPayload>) {
    onChange(value.map((link, i) => (i === index ? { ...link, ...patch } : link)));
  }

  function removeLink(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  function addLink() {
    if (value.length >= 10) return;
    onChange([
      ...value,
      {
        tipo: "INSTAGRAM",
        label: "Instagram",
        url: "",
        exibirNoPerfil: false,
      },
    ]);
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-semibold text-brand-950 dark:text-white">
          Links do membro
        </p>
        <p className="mt-1 text-xs leading-5 text-brand-950/80 dark:text-white/80">
          Adicione Instagram, LinkedIn, GitHub, WhatsApp, e-mail ou site. Marque
          apenas os links autorizados para aparecer no perfil público.
        </p>
      </div>

      {value.map((link, index) => (
        <div
          key={index}
          className="rounded-admin border border-brand-blue-100 bg-brand-blue-50/40 p-3 dark:border-brand-electric/25 dark:bg-admin-surface-soft"
        >
          <div className="grid grid-cols-1 gap-3 md:grid-cols-[160px_1fr_1.4fr_auto]">
            <div>
              <Label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700 dark:text-brand-200">
                Tipo
              </Label>
              <select
                value={link.tipo}
                disabled={disabled}
                onChange={(event) => {
                  const tipo = event.target.value as MemberLinkType;
                  updateLink(index, {
                    tipo,
                    label: defaultMemberLinkLabel(tipo),
                  });
                }}
                className="h-10 w-full rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none transition-colors focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
              >
                {memberLinkTypes.map((tipo) => (
                  <option key={tipo.value} value={tipo.value}>
                    {tipo.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700 dark:text-brand-200">
                Rótulo
              </Label>
              <Input
                value={link.label}
                disabled={disabled}
                onChange={(event) =>
                  updateLink(index, { label: event.target.value })
                }
                placeholder="Ex: Portfólio"
                maxLength={60}
                className="h-10 border-brand-blue-100 bg-white text-brand-950 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
              />
            </div>

            <div>
              <Label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700 dark:text-brand-200">
                Link ou contato
              </Label>
              <Input
                value={link.url}
                disabled={disabled}
                onChange={(event) =>
                  updateLink(index, { url: event.target.value })
                }
                placeholder={memberLinkPlaceholder(link.tipo)}
                maxLength={255}
                className="h-10 border-brand-blue-100 bg-white text-brand-950 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
              />
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={() => removeLink(index)}
                disabled={disabled}
                aria-label="Remover link"
                className="flex size-10 items-center justify-center rounded-admin border border-brand-blue-100 text-brand-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-40 dark:border-brand-electric/25 dark:text-brand-200 dark:hover:border-red-500/30 dark:hover:bg-red-500/10 dark:hover:text-red-300"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>

          <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs font-medium text-brand-950 dark:text-white">
            <Checkbox
              checked={link.exibirNoPerfil}
              disabled={disabled}
              onCheckedChange={(checked) =>
                updateLink(index, { exibirNoPerfil: checked === true })
              }
            />
            Exibir este link no perfil público
          </label>
        </div>
      ))}

      <button
        type="button"
        onClick={addLink}
        disabled={disabled || value.length >= 10}
        className="inline-flex items-center gap-2 rounded-admin border border-brand-blue-200 px-3 py-2 text-sm font-semibold text-brand-blue transition-colors hover:bg-brand-blue-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-brand-electric/35 dark:text-brand-200 dark:hover:bg-brand-electric/10"
      >
        <Plus className="size-4" />
        Adicionar link
      </button>
    </div>
  );
}
