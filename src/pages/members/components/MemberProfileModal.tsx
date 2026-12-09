import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { fileUrl } from "@/services/api";
import type { MemberPublicBackend } from "@/services/members.service";
import { MemberLinkIcon } from "@/pages/members/MemberLinkIcon";
import {
  memberLinkHref,
  memberLinkLabel,
} from "@/pages/members/memberLinks";

type Props = {
  member: MemberPublicBackend;
  onClose: () => void;
};

export function MemberProfileModal({ member, onClose }: Props) {
  const links = (member.links ?? [])
    .map((link) => ({ link, href: memberLinkHref(link) }))
    .filter(
      (item): item is { link: (typeof member.links)[number]; href: string } =>
        Boolean(item.href)
    );

  return (
    <Modal isOpen onClose={onClose} title={member.nome} width="lg">
      <div className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="size-24 shrink-0 overflow-hidden rounded-full border border-brand-blue-100 bg-brand-blue-50 dark:border-admin-border dark:bg-brand-electric/10">
            {member.fotoPerfil ? (
              <img
                src={fileUrl(member.fotoPerfil)}
                alt={member.nome}
                className="size-full object-cover object-top"
              />
            ) : (
              <div className="flex size-full items-center justify-center font-heading text-2xl font-bold text-brand-electric dark:text-brand-200">
                {member.nome.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          <div className="min-w-0">
            <h3 className="font-heading text-xl font-semibold text-brand-950 dark:text-white">
              {member.nome}
            </h3>
            {member.cargo && (
              <p className="mt-1 text-sm font-medium text-brand-blue dark:text-brand-200">
                {member.cargo}
              </p>
            )}
            {member.directorias?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {member.directorias.map((diretoria) => (
                  <span
                    key={diretoria.id}
                    className="rounded-none border border-brand-blue-100 bg-brand-blue-50/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-blue dark:border-brand-electric/25 dark:bg-brand-electric/10 dark:text-brand-200"
                  >
                    {diretoria.nome}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {member.bio && (
          <p className="whitespace-pre-line text-sm leading-6 text-brand-950/80 dark:text-white/80">
            {member.bio}
          </p>
        )}

        {links.length > 0 && (
          <div className="border-t border-brand-blue-100 pt-4 dark:border-admin-border">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-950/50 dark:text-white/50">
              Redes sociais
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {links.map(({ link, href }) => (
                <a
                  key={`${link.tipo}-${link.url}`}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noreferrer" : undefined}
                  className="inline-flex items-center gap-2 rounded-admin border border-brand-blue-100 bg-white px-3 py-1.5 text-xs font-semibold text-brand-950 transition-colors hover:border-brand-blue-200 hover:bg-brand-blue-50 dark:border-admin-border dark:bg-admin-surface dark:text-white dark:hover:border-brand-magenta/50 dark:hover:bg-admin-surface-hover"
                >
                  <MemberLinkIcon tipo={link.tipo} className="size-3.5" />
                  {memberLinkLabel(link)}
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
          >
            Fechar
          </Button>
        </div>
      </div>
    </Modal>
  );
}
