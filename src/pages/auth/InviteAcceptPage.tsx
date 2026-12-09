import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, MailCheck, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { acceptInvite, getInvite, type InviteValidation } from "@/services/auth.service";

function getErrorMessage(error: unknown, fallback: string) {
  const maybe = error as { response?: { data?: { message?: string } } };
  return maybe?.response?.data?.message || fallback;
}

export default function InviteAcceptPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [invite, setInvite] = useState<InviteValidation | null>(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState(token ? "" : "Link de convite inválido.");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    getInvite(token)
      .then((data) => {
        if (active) setInvite(data);
      })
      .catch((e: unknown) => {
        if (active) setError(getErrorMessage(e, "Convite inválido ou expirado."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }
    setSaving(true);
    try {
      await acceptInvite(token, password);
      setDone(true);
    } catch (e: unknown) {
      setError(getErrorMessage(e, "Não foi possível ativar sua conta."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-6 py-12 dark:bg-brand-navy">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 text-brand-blue opacity-[0.07] dark:text-brand-300"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
      />
      <div className="relative w-full max-w-lg rounded-3xl border border-brand-blue-100 bg-white p-8 shadow-card dark:border-white/10 dark:bg-white/[0.04] sm:p-10">
        <Link to="/" className="mb-8 inline-flex">
          <img
            src="/logoHeader.svg"
            alt="D3TEC"
            className="h-8 brightness-0 dark:brightness-100"
          />
        </Link>

        {loading ? (
          <p className="py-12 text-center text-text-muted dark:text-white">
            Validando convite...
          </p>
        ) : done ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
            <h1 className="mt-5 font-heading text-3xl font-bold text-brand-950 dark:text-white">
              Conta ativada
            </h1>
            <p className="mt-3 text-text-muted dark:text-white">
              Sua senha foi definida. Agora você pode entrar no painel.
            </p>
            <Link
              to="/admin"
              className="mt-7 inline-flex h-11 items-center justify-center rounded-xl bg-brand-blue px-6 text-base font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-700 dark:hover:bg-brand-600"
            >
              Ir para o login
            </Link>
          </div>
        ) : invite ? (
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-blue-200 bg-brand-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-brand-blue dark:border-brand-200/30 dark:bg-brand-700/15 dark:text-brand-300">
              <MailCheck className="h-3.5 w-3.5" />
              Convite D3TEC
            </span>
            <h1 className="mt-4 font-heading text-3xl font-bold text-brand-950 dark:text-white">
              Ative sua conta
            </h1>
            <p className="mt-3 text-text-muted dark:text-white">
              Olá, <strong>{invite.nome}</strong>. Defina uma senha para acessar
              o painel com o e-mail <strong>{invite.email}</strong>.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <Label htmlFor="invite-password" className="mb-2 block text-sm font-semibold text-brand-950 dark:text-white">
                  Senha
                </Label>
                <Input
                  id="invite-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-12"
                  required
                  minLength={6}
                />
              </div>
              <div>
                <Label htmlFor="invite-confirm" className="mb-2 block text-sm font-semibold text-brand-950 dark:text-white">
                  Confirmar senha
                </Label>
                <Input
                  id="invite-confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="h-12"
                  required
                  minLength={6}
                />
              </div>

              {error && (
                <p className="border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={saving}
                className="h-12 w-full gap-2 bg-brand-blue text-base font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-700 dark:hover:bg-brand-600"
              >
                <ShieldCheck className="h-4 w-4" />
                {saving ? "Ativando..." : "Ativar conta"}
              </Button>
            </form>
          </>
        ) : (
          <div className="text-center">
            <h1 className="font-heading text-3xl font-bold text-brand-950 dark:text-white">
              Convite indisponível
            </h1>
            <p className="mt-3 text-text-muted dark:text-white">{error}</p>
            <Link
              to="/admin"
              className="mt-7 inline-flex text-sm font-semibold text-brand-blue hover:underline dark:text-brand-300"
            >
              Voltar para o login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
