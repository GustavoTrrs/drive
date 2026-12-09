import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Crown, Users } from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { MemberCard } from "@/pages/members/components/MemberCard";
import {
  getPublicMembers,
  type MemberPublicBackend,
} from "@/services/members.service";

type GroupKey = "diretoria" | "membros";

function isBoardMember(member: MemberPublicBackend) {
  return /\bdiretor(a)?\b/i.test(member.cargo ?? "");
}

export function TeamMembers() {
  const [members, setMembers] = useState<MemberPublicBackend[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getPublicMembers()
      .then((data) => {
        if (active) setMembers(data);
      })
      .catch(() => {
        if (active) setMembers([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const { board, regular } = useMemo(() => {
    const sorted = [...members].sort((a, b) =>
      a.nome.localeCompare(b.nome, "pt-BR")
    );
    return {
      board: sorted.filter(isBoardMember),
      regular: sorted.filter((member) => !isBoardMember(member)),
    };
  }, [members]);

  const groups: Array<{
    key: GroupKey;
    title: string;
    description: string;
    icon: typeof Crown;
    members: MemberPublicBackend[];
    empty: string;
  }> = [
    {
      key: "diretoria",
      title: "Diretoria",
      description: "Quem lidera as frentes da D3TEC.",
      icon: Crown,
      members: board,
      empty: "Nenhum membro da diretoria publicado no momento.",
    },
    {
      key: "membros",
      title: "Membros",
      description: "Quem constrói os projetos no dia a dia.",
      icon: Users,
      members: regular,
      empty: "Nenhum membro publicado no momento.",
    },
  ];

  return (
    <section className="border-t border-brand-blue-100/70 bg-brand-50/70 px-6 py-20 dark:border-white/10 dark:bg-brand-navy md:py-28">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          editorial
          editorialBackdrop="hex"
          align="center"
          accent="blue"
          spectrumDark
          eyebrow="Nosso time"
          title="Conheça nossa equipe"
          subtitle="Pessoas que unem tecnologia, design e visão acadêmica."
        />

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-80 animate-pulse rounded-md border border-brand-blue-100 bg-white/70 dark:border-white/10 dark:bg-white/[0.04]"
              />
            ))}
          </div>
        ) : members.length === 0 ? (
          <div className="rounded-md border border-dashed border-brand-blue-200 bg-white/70 p-10 text-center dark:border-white/15 dark:bg-white/[0.04]">
            <Users className="mx-auto size-8 text-brand-blue dark:text-brand-200" />
            <p className="mt-3 font-heading text-lg font-semibold text-brand-950 dark:text-white">
              Ainda não há perfis publicados
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-brand-950/70 dark:text-white/70">
              Cada membro pode publicar o próprio perfil em{" "}
              <span className="font-semibold">Meu perfil</span>, no painel.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {groups.map((group) => {
              const Icon = group.icon;
              return (
                <div
                  key={group.key}
                  className="overflow-hidden rounded-md border border-brand-blue-100 bg-white/85 shadow-card dark:border-white/10 dark:bg-white/[0.04]"
                >
                  <div className="flex items-center gap-3 border-b border-brand-blue-100 px-4 py-4 dark:border-white/10 sm:px-5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-brand-blue-100 bg-brand-blue-50 text-brand-electric dark:border-brand-electric/25 dark:bg-brand-electric/10 dark:text-brand-200">
                      <Icon className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
                          {group.title}
                        </span>
                        <span className="text-xs font-semibold text-brand-blue dark:text-brand-200">
                          {group.members.length}{" "}
                          {group.members.length === 1 ? "membro" : "membros"}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-xs text-brand-950/70 dark:text-white/70">
                        {group.description}
                      </span>
                    </span>
                  </div>

                  <div className="p-4 sm:p-5">
                    {group.members.length === 0 ? (
                      <p className="py-6 text-center text-sm text-brand-950/70 dark:text-white/70">
                        {group.empty}
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {group.members.map((member) => (
                          <MemberCard key={member.id} member={member} />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-10 flex justify-center">
          <Link
            to="/equipe"
            className="inline-flex items-center gap-2 text-[15px] font-semibold text-brand-blue transition-colors hover:text-brand-blue-deep dark:text-brand-200 dark:hover:text-white"
          >
            Ver equipe completa
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
