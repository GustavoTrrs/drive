import { useState } from "react";
import { Building2 } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AdminField,
  adminInputClasses,
} from "@/pages/auth/components/AdminFormPage";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import {
  createClient,
  updateClient,
  type Client,
  type ClientPayload,
} from "@/services/projects.service";

type ClientFormState = Required<Omit<ClientPayload, "ativo">> & { ativo: boolean };

const emptyClient: ClientFormState = {
  nome: "",
  documento: "",
  email: "",
  telefone: "",
  contato: "",
  observacoes: "",
  ativo: true,
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  client?: Client | null;
  onSaved: (client: Client) => void;
};

function toFormState(client?: Client | null): ClientFormState {
  if (!client) return emptyClient;
  return {
    nome: client.nome,
    documento: client.documento ?? "",
    email: client.email ?? "",
    telefone: client.telefone ?? "",
    contato: client.contato ?? "",
    observacoes: client.observacoes ?? "",
    ativo: client.ativo,
  };
}

export function ClientFormModal({ isOpen, onClose, client, onSaved }: Props) {
  const [form, setForm] = useState<ClientFormState>(() => toFormState(client));
  const [saving, setSaving] = useState(false);

  function update<K extends keyof ClientFormState>(field: K, value: ClientFormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function save() {
    if (!form.nome.trim()) {
      toast.error("Informe o nome do cliente.");
      return;
    }

    setSaving(true);
    try {
      const payload: ClientPayload = {
        nome: form.nome.trim(),
        documento: form.documento.trim(),
        email: form.email.trim(),
        telefone: form.telefone.trim(),
        contato: form.contato.trim(),
        observacoes: form.observacoes.trim(),
        ativo: form.ativo,
      };
      const saved = client
        ? await updateClient(client.id, payload)
        : await createClient(payload);
      toast.success(client ? "Cliente atualizado." : "Cliente cadastrado.");
      onSaved(saved);
      onClose();
    } catch (error: unknown) {
      toast.error(toAppErrorDetails(error, "Não foi possível salvar o cliente.").message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={client ? "Editar cliente" : "Novo cliente"}
      width="lg"
    >
      <div className="space-y-4">
        <AdminField icon={Building2} label="Nome" htmlFor="client-nome">
          <Input
            id="client-nome"
            value={form.nome}
            onChange={(event) => update("nome", event.target.value)}
            placeholder="ACME Ltda"
            disabled={saving}
            className={adminInputClasses}
          />
        </AdminField>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <AdminField icon={Building2} label="CNPJ / CPF" htmlFor="client-documento">
            <Input
              id="client-documento"
              value={form.documento}
              onChange={(event) => update("documento", event.target.value)}
              disabled={saving}
              className={adminInputClasses}
            />
          </AdminField>
          <AdminField icon={Building2} label="Telefone" htmlFor="client-telefone">
            <Input
              id="client-telefone"
              value={form.telefone}
              onChange={(event) => update("telefone", event.target.value)}
              disabled={saving}
              className={adminInputClasses}
            />
          </AdminField>
          <AdminField icon={Building2} label="E-mail" htmlFor="client-email">
            <Input
              id="client-email"
              type="email"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              disabled={saving}
              className={adminInputClasses}
            />
          </AdminField>
          <AdminField icon={Building2} label="Pessoa de contato" htmlFor="client-contato">
            <Input
              id="client-contato"
              value={form.contato}
              onChange={(event) => update("contato", event.target.value)}
              disabled={saving}
              className={adminInputClasses}
            />
          </AdminField>
        </div>

        <AdminField icon={Building2} label="Observações" htmlFor="client-observacoes">
          <textarea
            id="client-observacoes"
            value={form.observacoes}
            onChange={(event) => update("observacoes", event.target.value)}
            rows={3}
            maxLength={1000}
            disabled={saving}
            className={cn(adminInputClasses, "h-auto min-h-[80px] w-full py-2")}
          />
        </AdminField>

        <label className="flex items-center gap-2 text-sm text-brand-950/80 dark:text-white/80">
          <input
            type="checkbox"
            checked={form.ativo}
            onChange={(event) => update("ativo", event.target.checked)}
            disabled={saving}
            className="size-4 rounded border-brand-blue-200 text-brand-blue focus:ring-brand-blue/30"
          />
          Cliente ativo
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={saving}
            className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={() => void save()}
            disabled={saving}
            className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            {saving ? "Salvando..." : client ? "Salvar alterações" : "Criar cliente"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
