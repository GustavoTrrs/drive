import { useEffect, useMemo, useState } from "react";
import { Users } from "lucide-react";
import { GalleryImage } from "@/components/shared/GalleryImage";
import { TeamPhoto } from "@/components/shared/TeamPhoto";
import { useGalleryPage } from "@/hooks/useGallery";
import { MemberCard } from "@/pages/members/components/MemberCard";
import {
  getPublicMembers,
  type MemberPublicBackend,
} from "@/services/members.service";
import { Seo } from "@/components/seo/Seo";
import { breadcrumbJsonLd, pageTitle } from "@/lib/seo";

export default function MembersPage() {
  const [members, setMembers] = useState<MemberPublicBackend[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDirectorate, setSelectedDirectorate] = useState<number | null>(null);
  const { data: gallery } = useGalleryPage("TEAM");
  const heroPhoto = gallery?.hero?.[0] ?? null;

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

  const directorates = useMemo(() => {
    const map = new Map<number, string>();
    for (const member of members) {
      for (const diretoria of member.directorias ?? []) {
        map.set(diretoria.id, diretoria.nome);
      }
    }
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [members]);

  const filteredMembers = selectedDirectorate
    ? members.filter((member) =>
        member.directorias?.some((diretoria) => diretoria.id === selectedDirectorate)
      )
    : members;

  return (
    <div className="bg-white dark:bg-brand-navy">
      <Seo
        title={pageTitle("Equipe")}
        description="Conheça a equipe da D3TEC, empresa júnior de Ciência da Computação da UERN."
        jsonLd={breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Equipe", path: "/equipe" },
        ])}
      />
      <section className="relative isolate flex min-h-[480px] items-center overflow-hidden border-b border-brand-blue-100/70 dark:border-white/10 sm:min-h-[540px] lg:min-h-[620px]">
        {heroPhoto ? (
          <GalleryImage
            photo={heroPhoto}
            sizes="100vw"
            loading="eager"
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover object-[50%_45%]"
          />
        ) : (
          <TeamPhoto
            name="grupo"
            alt="Equipe D3TEC no evento Porto 2026"
            sizes="100vw"
            loading="eager"
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover object-[50%_45%]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-brand-navy/95 via-brand-navy/70 to-brand-navy/25 dark:from-brand-navy dark:via-brand-navy/90 dark:to-brand-navy/35" />

        <div className="relative mx-auto w-full max-w-7xl px-6 py-20 md:py-28">
          <span className="inline-block rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-bold uppercase tracking-widest text-white backdrop-blur">
            Equipe
          </span>
          <h1 className="mt-6 max-w-2xl font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl">
            Nosso time
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-white/85">
            Conheça as pessoas que constroem soluções digitais na D3TEC.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 md:py-20">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-80 animate-pulse rounded-md border border-brand-blue-100 bg-brand-blue-50/60 dark:border-white/10 dark:bg-white/[0.04]"
              />
            ))}
          </div>
        ) : members.length === 0 ? (
          <div className="mx-auto flex max-w-xl flex-col items-center rounded-md border border-brand-blue-100 bg-brand-blue-50/50 px-6 py-16 text-center dark:border-white/10 dark:bg-white/[0.04]">
            <span className="flex size-12 items-center justify-center border border-brand-blue-200 text-brand-electric dark:border-brand-electric/30 dark:text-brand-200">
              <Users className="size-6" />
            </span>
            <h2 className="mt-4 font-heading text-xl font-semibold text-brand-950 dark:text-white">
              Equipe em atualização
            </h2>
            <p className="mt-2 text-sm leading-6 text-brand-950/80 dark:text-white/80">
              Os perfis da equipe serão exibidos aqui em breve.
            </p>
          </div>
        ) : (
          <>
            {directorates.length > 0 && (
              <div className="mb-8 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedDirectorate(null)}
                  className={`border px-3 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors ${
                    selectedDirectorate === null
                      ? "border-brand-electric bg-brand-electric text-white"
                      : "border-brand-blue-200 bg-white text-brand-blue hover:bg-brand-blue-50 dark:border-white/15 dark:bg-transparent dark:text-brand-200 dark:hover:bg-white/5"
                  }`}
                >
                  Todas
                </button>
                {directorates.map(([id, nome]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedDirectorate(id)}
                    className={`border px-3 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors ${
                      selectedDirectorate === id
                        ? "border-brand-electric bg-brand-electric text-white"
                        : "border-brand-blue-200 bg-white text-brand-blue hover:bg-brand-blue-50 dark:border-white/15 dark:bg-transparent dark:text-brand-200 dark:hover:bg-white/5"
                    }`}
                  >
                    {nome}
                  </button>
                ))}
              </div>
            )}

            {filteredMembers.length === 0 ? (
              <p className="py-10 text-center text-sm text-brand-950/80 dark:text-white/80">
                Nenhum membro nesta diretoria.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredMembers.map((member) => (
                  <MemberCard key={member.id} member={member} />
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
