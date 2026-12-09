import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, KeyRound, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { resetPassword } from "@/services/auth.service";
import { toast } from "sonner";

function getErrorMessage(error: unknown, fallback: string) {
  const maybe = error as { response?: { data?: { message?: string } } };
  return maybe?.response?.data?.message || fallback;
}

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(
    token ? "" : "Link de recuperação inválido. Solicite um novo link."
  );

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

    setLoading(true);
    try {
      await resetPassword(token, password);
      setDone(true);
      toast.success("Senha redefinida com sucesso.");
    } catch (err: unknown) {
      setError(
        getErrorMessage(
          err,
          "Não foi possível redefinir a senha. Solicite um novo link."
        )
      );
    } finally {
      setLoading(false);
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

        {done ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
            <h1 className="mt-5 font-heading text-3xl font-bold text-brand-950 dark:text-white">
              Senha redefinida
            </h1>
            <p className="mt-3 text-text-muted dark:text-white">
              Sua nova senha já está ativa. Entre no painel com ela.
            </p>
            <Link
              to="/admin"
              className="mt-7 inline-flex h-11 items-center justify-center rounded-xl bg-brand-blue px-6 text-base font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-700 dark:hover:bg-brand-600"
            >
              Ir para o login
            </Link>
          </div>
        ) : !token ? (
          <div className="text-center">
            <KeyRound className="mx-auto h-14 w-14 text-brand-blue dark:text-brand-300" />
            <h1 className="mt-5 font-heading text-3xl font-bold text-brand-950 dark:text-white">
              Link inválido
            </h1>
            <p className="mt-3 text-text-muted dark:text-white">{error}</p>
            <Link
              to="/admin/esqueci-senha"
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand-blue hover:underline dark:text-brand-300"
            >
              Solicitar novo link
            </Link>
          </div>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-blue-200 bg-brand-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-brand-blue dark:border-brand-200/30 dark:bg-brand-700/15 dark:text-brand-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Segurança da conta
            </span>

            <h1 className="mt-4 font-heading text-3xl font-bold text-brand-950 dark:text-white">
              Defina uma nova senha
            </h1>
            <p className="mt-3 text-text-muted dark:text-white">
              Escolha uma senha com pelo menos 6 caracteres. Por segurança, os
              acessos anteriores serão encerrados.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <Label
                  htmlFor="reset-password"
                  className="mb-2 block text-sm font-semibold text-brand-950 dark:text-white"
                >
                  Nova senha
                </Label>
                <Input
                  id="reset-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                  className="h-12"
                  required
                  minLength={6}
                />
              </div>

              <div>
                <Label
                  htmlFor="reset-confirm"
                  className="mb-2 block text-sm font-semibold text-brand-950 dark:text-white"
                >
                  Confirmar senha
                </Label>
                <Input
                  id="reset-confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  autoComplete="new-password"
                  className="h-12"
                  required
                  minLength={6}
                />
              </div>

              {error && (
                <p className="border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="h-12 w-full gap-2 bg-brand-blue text-base font-semibold text-white hover:bg-brand-blue-deep disabled:opacity-50 dark:bg-brand-700 dark:hover:bg-brand-600"
              >
                <ShieldCheck className="h-4 w-4" />
                {loading ? "Salvando..." : "Redefinir senha"}
              </Button>
            </form>

            <Link
              to="/admin"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-blue hover:underline dark:text-brand-300"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar para o login
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
