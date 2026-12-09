import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Client } from "@/services/projects.service";

type ClientPickerProps = {
  clients: Client[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
};

export function ClientPicker({
  clients,
  value,
  onChange,
  disabled = false,
  placeholder = "Selecione o cliente",
}: ClientPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = clients.find((client) => String(client.id) === value) ?? null;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return clients;
    return clients.filter((client) =>
      `${client.nome} ${client.email ?? ""} ${client.documento ?? ""}`
        .toLowerCase()
        .includes(term)
    );
  }, [clients, search]);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open]);

  function choose(client: Client) {
    onChange(String(client.id));
    setOpen(false);
  }

  function toggleOpen() {
    if (!open) {
      setSearch("");
    }
    setOpen((current) => !current);
  }

  return (
    <div ref={containerRef} className="relative min-w-0 flex-1">
      <button
        type="button"
        onClick={toggleOpen}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "flex h-11 w-full items-center justify-between gap-2 rounded-admin border border-brand-blue-100 bg-white px-3 text-left text-sm outline-none transition-colors focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-brand-electric/30 dark:bg-admin-surface",
          selected
            ? "text-brand-950 dark:text-white"
            : "text-brand-950/50 dark:text-brand-200/60"
        )}
      >
        <span className="truncate">{selected?.nome ?? placeholder}</span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-brand-950/60 transition-transform dark:text-brand-200/60",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-admin border border-brand-blue-100 bg-white shadow-xl dark:border-admin-border dark:bg-admin-surface">
          <div className="border-b border-brand-blue-100 p-2 dark:border-admin-border">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/50 dark:text-brand-200/60" />
              <input
                ref={inputRef}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setOpen(false);
                  }
                  if (event.key === "Enter" && filtered[0]) {
                    event.preventDefault();
                    choose(filtered[0]);
                  }
                }}
                placeholder="Buscar cliente"
                className="h-10 w-full rounded-admin border border-brand-blue-100 bg-white pl-9 pr-3 text-sm text-brand-950 outline-none placeholder:text-brand-950/50 focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-admin-border dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60"
              />
            </div>
          </div>

          <ul role="listbox" className="max-h-64 overflow-y-auto p-1">
            {filtered.length === 0 ? (
              <li className="px-3 py-6 text-center text-sm text-brand-950/60 dark:text-white/60">
                {clients.length === 0
                  ? "Nenhum cliente cadastrado. Use o botão Novo."
                  : "Nenhum cliente encontrado."}
              </li>
            ) : (
              filtered.map((client) => {
                const isSelected = selected?.id === client.id;
                return (
                  <li key={client.id} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => choose(client)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-admin px-3 py-2 text-left text-sm transition-colors",
                        isSelected
                          ? "bg-brand-blue-50 font-medium text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200"
                          : "text-brand-950 hover:bg-brand-blue-50 dark:text-white dark:hover:bg-admin-surface-hover"
                      )}
                    >
                      <span className="min-w-0">
                        <span className="block truncate">{client.nome}</span>
                        {client.email && (
                          <span className="block truncate text-xs text-brand-950/50 dark:text-white/50">
                            {client.email}
                          </span>
                        )}
                      </span>
                      {isSelected && <Check className="size-4 shrink-0" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
