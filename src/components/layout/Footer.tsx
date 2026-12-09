import { Link } from "react-router-dom";
import { Mail, MapPin, ArrowUpRight } from "lucide-react";
import { InstagramIcon } from "@/components/shared/InstagramIcon";
import { IconTile } from "@/components/shared/IconTile";

export function Footer() {
  const currentYear = new Date().getFullYear();

  const links = [
    { to: "/", label: "Home" },
    { to: "/sobre-nos", label: "Sobre nós" },
    { to: "/servicos", label: "Serviços" },
    { to: "/cases", label: "Cases de sucesso" },
    { to: "/blog", label: "Publicações" },
    { to: "/contato", label: "Contato" },
    { to: "/equipe", label: "Equipe" },
    { to: "/politica-de-privacidade", label: "Privacidade" },
  ];

  return (
    <footer className="border-t border-brand-blue-100 bg-brand-blue-50 text-brand-950 dark:border-white/10 dark:bg-brand-navy dark:text-white">
      <div className="container mx-auto px-6 py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
          <div className="space-y-5">
            <img
              src="/logoFooter.svg"
              alt="D3TEC"
              className="h-10 w-auto invert dark:invert-0 sm:h-11"
            />
            <p className="max-w-sm text-[17px] leading-7 text-text-muted dark:text-white/80">
              Transformando conhecimento acadêmico em soluções tecnológicas
              reais.
            </p>
            <p className="text-[15px] font-medium leading-6 text-brand-electric dark:text-brand-300">
              Empresa Júnior de Ciência da Computação · UERN
            </p>
            <div className="flex items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.16em] text-brand-electric dark:text-brand-200">
              <span className="size-2 rounded-none bg-brand-electric dark:bg-brand-magenta" />
              Disponível para novos projetos
            </div>
          </div>

          <div>
            <h2 className="mb-5 text-base font-semibold uppercase tracking-[0.18em] text-brand-electric dark:text-brand-blue-200">
              Navegação
            </h2>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3">
              {links.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  className="group flex w-fit items-center gap-1.5 text-[16px] leading-6 text-brand-950 transition-colors hover:text-brand-electric dark:text-white/90 dark:hover:text-white"
                >
                  {l.label}
                  <ArrowUpRight className="size-4 text-brand-electric opacity-0 transition-opacity group-hover:opacity-100 dark:text-brand-300" />
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="mb-5 text-base font-semibold uppercase tracking-[0.18em] text-brand-electric dark:text-brand-blue-200">
              Contato
            </h2>
            <div className="space-y-3">
              <a
                href="mailto:d3tec.ej@uern.br"
                className="flex items-center gap-3 text-[16px] text-brand-950 transition-colors hover:text-brand-electric dark:text-white/90 dark:hover:text-white"
              >
                <IconTile tone="blue">
                  <Mail className="size-4" />
                </IconTile>
                d3tec.ej@uern.br
              </a>
              <div className="flex items-center gap-3 text-[16px] text-brand-950 dark:text-white/90">
                <IconTile tone="blue">
                  <MapPin className="size-4" />
                </IconTile>
                Rio Grande do Norte, Brasil
              </div>
              <a
                href="https://www.instagram.com/d3tec.ej/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 text-[16px] text-brand-950 transition-colors hover:text-brand-electric dark:text-white/90 dark:hover:text-white"
              >
                <IconTile tone="magenta">
                  <InstagramIcon className="size-4" />
                </IconTile>
                @d3tec.ej
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-brand-blue-100 pt-6 text-[15px] text-text-muted dark:border-white/10 dark:text-white/70 sm:flex-row">
          <p>© {currentYear} D3TEC. Todos os direitos reservados.</p>
          <p>Tecnologia que transforma.</p>
        </div>
      </div>
    </footer>
  );
}
