import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  getProductivityOverview,
  type ProductivityOverview,
} from "@/services/productivity.service";
import { ProductivitySummary } from "./components/ProductivitySummary";
import { ProductivityTable } from "./components/ProductivityTable";

export default function AdminProductivityPage() {
  const [overview, setOverview] = useState<ProductivityOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reload, setReload] = useState(0);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    getProductivityOverview()
      .then((data) => {
        if (active) setOverview(data);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reload]);

  const members = overview?.members ?? [];
  const visibleMembers = members.filter((member) =>
    `${member.nome} ${member.cargo ?? ""} ${member.diretorias.join(" ")}`
      .toLocaleLowerCase()
      .includes(search.toLocaleLowerCase())
  );

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8">
        <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
          Produtividade
        </h1>
        <p className="mt-2 max-w-xl text-base leading-7 text-brand-950/80 dark:text-white/90">
          Acompanhe as tarefas e a pontuação de cada membro
          {overview?.periodName ? ` no ciclo “${overview.periodName}”` : ""}.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4" aria-busy="true">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-16 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
              />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface" />
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-admin border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
        >
          Não foi possível carregar a produtividade.{" "}
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setLoadError(false);
              setReload((value) => value + 1);
            }}
            className="font-semibold underline"
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <>
          <ProductivitySummary members={members} />

          <label className="relative mb-4 block max-w-sm">
            <span className="sr-only">Buscar membro</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/80 dark:text-white/90" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar membro"
              className="h-10 rounded-admin border-brand-blue-100 bg-white pl-9 text-sm text-brand-950 placeholder:text-brand-950/50 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60"
            />
          </label>

          {visibleMembers.length > 0 ? (
            <ProductivityTable members={visibleMembers} />
          ) : (
            <div className="rounded-admin border border-dashed border-brand-blue-200 p-6 text-sm font-medium text-brand-950/70 dark:border-admin-border dark:text-white/70">
              {members.length
                ? "Nenhum membro encontrado."
                : "Nenhum membro cadastrado."}
            </div>
          )}
        </>
      )}
    </div>
  );
}
