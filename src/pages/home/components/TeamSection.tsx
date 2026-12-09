import { useEffect, useMemo, useState } from "react";
import { Users } from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { CTAButton } from "@/components/shared/CTAButton";
import { Reveal } from "@/components/motion/Reveal";
import { MemberCard } from "@/pages/members/components/MemberCard";
import {
  getPublicMembers,
  type MemberPublicBackend,
} from "@/services/members.service";

const MAX_HOME_MEMBERS = 4;

export function TeamSection() {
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

  const highlighted = useMemo(() => {
    if (members.length === 0) return [];
    const withPhoto = members.filter((member) => member.fotoPerfil);
    const withoutPhoto = members.filter((member) => !member.fotoPerfil);
    return [...withPhoto, ...withoutPhoto].slice(0, MAX_HOME_MEMBERS);
  }, [members]);

  if (loading || highlighted.length === 0) return null;

  return (
    <section className="bg-white px-6 py-24 dark:bg-brand-navy">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              editorial
              align="left"
              eyebrow="Equipe"
              accent="blue"
              spectrumDark
              title="Quem faz acontecer"
              subtitle="Computação, design e visão acadêmica em um time que constrói cada projeto de perto."
            />
            <div className="flex shrink-0 items-center gap-3">
              <span className="hidden items-center gap-2 text-sm font-medium text-brand-950/60 dark:text-white/60 sm:flex">
                <Users className="size-4" />
                {members.length}{" "}
                {members.length === 1
                  ? "perfil publicado"
                  : "perfis publicados"}
              </span>
              <CTAButton to="/sobre-nos" accent="spectrum" variant="outline">
                Ver toda a equipe
              </CTAButton>
            </div>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {highlighted.map((member, index) => (
            <Reveal key={member.id} delay={index * 0.06}>
              <MemberCard member={member} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
