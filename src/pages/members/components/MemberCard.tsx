import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { fileUrl } from "@/services/api";
import type { MemberPublicBackend } from "@/services/members.service";
import { CardTrident } from "@/components/shared/CardTrident";
import { MemberLinkIcon } from "@/pages/members/MemberLinkIcon";
import { MemberProfileModal } from "@/pages/members/components/MemberProfileModal";
import {
  memberLinkHref,
  memberLinkLabel,
} from "@/pages/members/memberLinks";

export function MemberCard({ member }: { member: MemberPublicBackend }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const links = (member.links ?? [])
    .map((link) => ({ link, href: memberLinkHref(link) }))
    .filter((item): item is { link: (typeof member.links)[number]; href: string } =>
      Boolean(item.href)
    );

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-md border border-brand-blue-100 bg-white shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-blue-200 hover:shadow-card-hover dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-brand-electric/40">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-brand-blue-50 dark:bg-brand-electric/10">
        {member.fotoPerfil ? (
          <img
            src={fileUrl(member.fotoPerfil)}
            alt={member.nome}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="relative flex h-full w-full items-center justify-center">
            <CardTrident className="absolute inset-x-0 -bottom-10 mx-auto h-[85%] w-auto rotate-[-8deg] opacity-[0.12] transition-opacity duration-300 group-hover:opacity-[0.2] dark:opacity-[0.16] dark:group-hover:opacity-[0.26]" />
            <span className="relative flex size-24 items-center justify-center border border-brand-blue-200 bg-white font-heading text-3xl font-bold text-brand-electric dark:border-brand-electric/30 dark:bg-brand-navy dark:text-brand-200">
              {member.nome.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
      </div>

      <div className="relative flex flex-1 flex-col p-5">
        <CardTrident className="absolute -bottom-10 -right-10 h-48 w-auto rotate-[-12deg] opacity-[0.08] transition-opacity duration-300 group-hover:opacity-[0.14] dark:opacity-[0.12] dark:group-hover:opacity-[0.2]" />

        <div className="relative z-10 flex flex-1 flex-col">
          <h3 className="font-heading text-xl font-semibold tracking-tight text-brand-950 dark:text-white">
            {member.nome}
          </h3>
          {member.cargo && (
            <p className="mt-1 text-sm font-medium text-brand-electric dark:text-brand-200">
              {member.cargo}
            </p>
          )}

          {member.directorias?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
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

          {member.bio && (
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-brand-950/70 dark:text-white/70">
              {member.bio}
            </p>
          )}

          {links.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-1.5 pt-1">
              {links.map(({ link, href }) => (
                <a
                  key={`${link.tipo}-${link.url}`}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noreferrer" : undefined}
                  aria-label={`${memberLinkLabel(link)} de ${member.nome}`}
                  title={memberLinkLabel(link)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-brand-blue-100 bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-brand-950/80 transition-colors hover:border-brand-blue-200 hover:bg-brand-blue-50 hover:text-brand-blue dark:border-white/15 dark:bg-white/5 dark:text-white/80 dark:hover:border-brand-electric/50 dark:hover:bg-brand-electric/10 dark:hover:text-white"
                >
                  <MemberLinkIcon tipo={link.tipo} className="size-3.5" />
                  {memberLinkLabel(link)}
                </a>
              ))}
            </div>
          )}

          {member.bio && (
            <div className="mt-auto pt-4">
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue transition-colors hover:text-brand-blue-deep dark:text-brand-200 dark:hover:text-white"
              >
                Ver perfil completo
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {profileOpen && (
        <MemberProfileModal
          member={member}
          onClose={() => setProfileOpen(false)}
        />
      )}
    </article>
  );
}
