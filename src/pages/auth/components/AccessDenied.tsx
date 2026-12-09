import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";

export function AccessDenied() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-4 py-12">
      <div className="w-full rounded-admin border border-brand-blue-100 bg-white p-8 text-center shadow-card dark:border-admin-border dark:bg-admin-surface">
        <span className="mx-auto flex size-14 items-center justify-center rounded-admin bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300">
          <ShieldAlert className="size-7" />
        </span>
        <h1 className="mt-5 font-heading text-2xl font-bold text-brand-950 dark:text-white">
          Acesso restrito
        </h1>
        <p className="mt-2 text-sm leading-6 text-brand-950/80 dark:text-white/80">
          Sua diretoria não possui permissão para acessar esta área. Se precisar
          desse acesso, fale com um administrador.
        </p>
        <Link
          to="/admin/home"
          className="mt-6 inline-flex h-10 items-center justify-center rounded-admin bg-brand-blue px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
        >
          Voltar para o dashboard
        </Link>
      </div>
    </div>
  );
}
