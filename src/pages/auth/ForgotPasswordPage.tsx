import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { forgotPassword } from "@/services/auth.service";
import { toast } from "sonner";

function getErrorMessage(error: unknown, fallback: string) {
  const maybe = error as { response?: { data?: { message?: string } } };
  return maybe?.response?.data?.message || fallback;
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await forgotPassword(email.trim().toLowerCase());
      setSent(true);
      toast.success("Se o e-mail estiver cadastrado, enviaremos as instruções.");
    } catch (err: unknown) {
      setError(
        getErrorMessage(
          err,
          "Não foi possível solicitar a recuperação. Tente novamente."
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

        {sent ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
            <h1 className="mt-5 font-heading text-3xl font-bold text-brand-950 dark:text-white">
              Verifique seu e-mail
            </h1>
            <p className="mt-3 text-text-muted dark:text-white">
              Se o endereço <strong>{email}</strong> estiver cadastrado e
              verificado, enviaremos um link para redefinir a senha. O link
              expira em 2 horas.
            </p>
            <Link
              to="/admin"
              className="mt-7 inline-flex h-11 items-center justify-center rounded-xl bg-brand-blue px-6 text-base font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-700 dark:hover:bg-brand-600"
            >
              Voltar para o login
            </Link>
          </div>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-blue-200 bg-brand-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-brand-blue dark:border-brand-200/30 dark:bg-brand-700/15 dark:text-brand-300">
              <Mail className="h-3.5 w-3.5" />
              Recuperação de senha
            </span>

            <h1 className="mt-4 font-heading text-3xl font-bold text-brand-950 dark:text-white">
              Esqueceu sua senha?
            </h1>
            <p className="mt-3 text-text-muted dark:text-white">
              Informe o e-mail da sua conta. Enviaremos um link para você criar
              uma nova senha.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <Label
                  htmlFor="forgot-email"
                  className="mb-2 block text-sm font-semibold text-brand-950 dark:text-white"
                >
                  E-mail
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-700/80 dark:text-brand-300" />
                  <Input
                    id="forgot-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="seu@email.com"
                    autoComplete="email"
                    className="h-12 pl-11"
                    required
                  />
                </div>
              </div>

              {error && (
                <p className="border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="h-12 w-full bg-brand-blue text-base font-semibold text-white hover:bg-brand-blue-deep disabled:opacity-50 dark:bg-brand-700 dark:hover:bg-brand-600"
              >
                {loading ? "Enviando..." : "Enviar link de recuperação"}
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
