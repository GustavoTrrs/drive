import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Check, Copy, Download, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { toAppErrorDetails } from "@/lib/appError";
import {
  downloadSetupScript,
  getServerPublicKey,
  type InfraServer,
} from "@/services/infra.service";

type Props = {
  server: InfraServer;
  onClose: () => void;
};

function CodeBlock({ children }: { children: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(children);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Não foi possível copiar. Selecione o texto manualmente.");
    }
  }

  return (
    <div className="relative">
      <pre className="overflow-x-auto rounded-admin border border-brand-blue-100 bg-brand-950 p-3 pr-11 font-mono text-[11px] leading-5 text-brand-50 dark:border-admin-border dark:bg-black/40">
        <code>{children}</code>
      </pre>
      <button
        type="button"
        onClick={() => void copy()}
        aria-label="Copiar comando"
        title="Copiar"
        className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-admin border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20"
      >
        {copied ? (
          <Check className="size-3.5 text-emerald-300" />
        ) : (
          <Copy className="size-3.5" />
        )}
      </button>
    </div>
  );
}

function Step({
  number,
  title,
  description,
  children,
}: {
  number: number;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-admin border border-brand-blue-100 bg-white p-4 dark:border-admin-border dark:bg-admin-surface">
      <div className="flex items-start gap-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-blue text-xs font-bold text-white dark:bg-brand-violet">
          {number}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-heading text-sm font-semibold text-brand-950 dark:text-white">
            {title}
          </h3>
          <p className="mt-0.5 text-xs leading-5 text-brand-950/70 dark:text-white/70">
            {description}
          </p>
          <div className="mt-3 space-y-2">{children}</div>
        </div>
      </div>
    </section>
  );
}

export function InfraSetupGuide({ server, onClose }: Props) {
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    getServerPublicKey(server.id)
      .then((key) => {
        if (active) setPublicKey(key);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [server.id]);

  async function download(nome: string) {
    try {
      await downloadSetupScript(nome);
    } catch (downloadError: unknown) {
      toast.error(
        toAppErrorDetails(downloadError, "Não foi possível baixar o script.")
          .message
      );
    }
  }

  const usuario = server.usuario;

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Passo a passo do servidor"
      width="3xl"
    >
      <div className="space-y-3">
        <p className="text-xs leading-5 text-brand-950/70 dark:text-white/70">
          Siga os passos uma vez por servidor. Para cada projeto novo, só o
          passo 3 se repete.
        </p>

        <Step
          number={1}
          title="Usuário e chave SSH"
          description="Usuário dedicado, sem senha, com a chave pública do painel."
        >
          {loading ? (
            <div className="flex items-center gap-2 text-xs text-brand-950/60 dark:text-white/60">
              <Loader2 className="size-3.5 animate-spin" />
              Carregando chave pública...
            </div>
          ) : error || !publicKey ? (
            <p className="text-xs text-red-600 dark:text-red-300">
              Não foi possível ler a chave pública do servidor.
            </p>
          ) : (
            <>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
                Chave pública (authorized_keys)
              </p>
              <CodeBlock>{publicKey}</CodeBlock>
              <CodeBlock>{`sudo useradd --create-home --shell /bin/bash ${usuario}
sudo passwd -l ${usuario}
sudo install -d -m 700 -o ${usuario} -g ${usuario} /home/${usuario}/.ssh
sudo tee /home/${usuario}/.ssh/authorized_keys >/dev/null <<'EOF'
${publicKey}
EOF
sudo chown ${usuario}:${usuario} /home/${usuario}/.ssh/authorized_keys
sudo chmod 600 /home/${usuario}/.ssh/authorized_keys`}</CodeBlock>
              <p className="text-[11px] leading-5 text-brand-950/60 dark:text-white/60">
                Pule o <code>useradd</code> só se o usuário já existir com home
                próprio e shell de login. Usuários de sistema (como{" "}
                <code>backup</code>, que já vem no Ubuntu com{" "}
                <code>/var/backups</code> e <code>nologin</code>) não servem:
                nesse caso use outro nome. Depois volte na tela do servidor e
                clique em “Testar conexão”.
              </p>
            </>
          )}
        </Step>

        <Step
          number={2}
          title="Scripts e sudoers"
          description="O painel instala e confere a versão dos scripts."
        >
          <div className="rounded-admin border border-brand-blue-100 bg-brand-blue-50/40 px-3 py-2 text-[11px] leading-5 text-brand-950/70 dark:border-admin-border dark:bg-brand-electric/5 dark:text-white/70">
            <p className="font-semibold text-brand-950 dark:text-white">
              Forma rápida
            </p>
            <p className="mt-0.5">
              Na tela do servidor, no card <strong>Scripts de backup</strong>,
              clique em <strong>Instalar/atualizar</strong> e cole o comando
              gerado no servidor como root. O card compara o hash e mostra
              “atualizado” ou “desatualizado” — o mesmo botão serve para
              atualizar depois.
            </p>
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
            Instalação manual (alternativa)
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => void download("d3tec-dump")}
              className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              <Download className="size-4" />
              Baixar d3tec-dump
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void download("d3tec-docker-inventory")}
              className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              <Download className="size-4" />
              Baixar d3tec-docker-inventory
            </Button>
          </div>
          <p className="text-[11px] leading-5 text-brand-950/60 dark:text-white/60">
            Baixe os dois, envie para <code>/home/{usuario}/</code> no servidor
            (scp, Termius ou editor) e rode:
          </p>
          <CodeBlock>{`sudo install -o root -g root -m 0755 /home/${usuario}/d3tec-dump /usr/local/bin/d3tec-dump
sudo install -o root -g root -m 0755 /home/${usuario}/d3tec-docker-inventory /usr/local/bin/d3tec-docker-inventory
sudo tee /etc/sudoers.d/d3tec-dump >/dev/null <<'EOF'
${usuario} ALL=(root) NOPASSWD: /usr/local/bin/d3tec-dump, /usr/local/bin/d3tec-docker-inventory
EOF
sudo chmod 0440 /etc/sudoers.d/d3tec-dump`}</CodeBlock>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
            Conferir
          </p>
          <CodeBlock>{`sudo -l -U ${usuario}
sudo -u ${usuario} sudo -n /usr/local/bin/d3tec-dump list`}</CodeBlock>
        </Step>

        <Step
          number={3}
          title="Label no PostgreSQL do projeto"
          description="Marca qual container pode ser copiado. Repita para cada projeto."
        >
          <p className="text-[11px] leading-5 text-brand-950/60 dark:text-white/60">
            Descubra o compose do banco:
          </p>
          <CodeBlock>{`sudo docker inspect NOME_DO_CONTAINER --format '{{index .Config.Labels "com.docker.compose.project.config_files"}}'`}</CodeBlock>
          <p className="text-[11px] leading-5 text-brand-950/60 dark:text-white/60">
            No serviço do Postgres, adicione:
          </p>
          <CodeBlock>{`services:
  postgres:
    labels:
      d3tec.backup: "true"`}</CodeBlock>
          <p className="text-[11px] leading-5 text-brand-950/60 dark:text-white/60">
            Se o projeto tem deploy automático, coloque o label no compose do
            repositório e deixe o pipeline aplicar. Não edite o arquivo direto
            no servidor: além de poder ser sobrescrito, a edição muda o dono do
            arquivo e pode quebrar o deploy.
          </p>
          <p className="text-[11px] leading-5 text-brand-950/60 dark:text-white/60">
            Recrie só o Postgres. O volume preserva os dados; a queda é de
            poucos segundos.
          </p>
          <CodeBlock>{`sudo docker compose -f CAMINHO_DO_COMPOSE.yml up -d postgres
sudo docker inspect NOME_DO_CONTAINER --format '{{index .Config.Labels "d3tec.backup"}}'`}</CodeBlock>
        </Step>

        <Step
          number={4}
          title="Cadastrar o banco no painel"
          description="A partir daqui o backup é feito pela tela."
        >
          <ul className="list-disc space-y-1 pl-5 text-xs leading-5 text-brand-950/70 dark:text-white/70">
            <li>
              Em <strong>Bancos e backups</strong>, clique em{" "}
              <strong>Cadastrar banco</strong>.
            </li>
            <li>
              Escolha <strong>Container Docker</strong> e clique em{" "}
              <strong>Detectar</strong> para listar os bancos do servidor.
            </li>
            <li>Selecione o banco, ajuste a retenção e salve.</li>
            <li>
              Clique em <strong>Executar agora</strong> para o primeiro dump.
            </li>
          </ul>
        </Step>

        <div className="rounded-admin border border-brand-blue-100 bg-brand-blue-50/40 px-4 py-3 text-xs leading-5 text-brand-950/70 dark:border-admin-border dark:bg-brand-electric/5 dark:text-white/70">
          <p className="flex items-center gap-2 font-semibold text-brand-950 dark:text-white">
            <ShieldCheck className="size-4 text-emerald-600 dark:text-emerald-300" />
            O que o painel pode fazer no servidor
          </p>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-5">
            <li>
              Rodar <code>pg_dump</code> nos containers marcados com o label.
            </li>
            <li>Ler a lista de containers, redes e volumes do Docker.</li>
            <li>Nada além disso: não há shell livre nem acesso ao Docker.</li>
          </ul>
        </div>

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
