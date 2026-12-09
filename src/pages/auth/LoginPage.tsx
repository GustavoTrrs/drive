import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useLogin } from "@/hooks/useLogin";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Seo } from "@/components/seo/Seo";

export default function LoginPage() {
  const navigate = useNavigate();
  const { fetchUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const loginMutation = useLogin();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const res = await loginMutation.mutateAsync({ email, password });
      if (res.mfaRequired) {
        navigate("/admin/mfa", { state: { mfaToken: res.mfaToken } });
        return;
      }
      if (res.emailVerificationRequired) {
        setError("Verifique seu email antes de fazer login");
        return;
      }
      await fetchUser();
      navigate("/admin/home");
    } catch (err: unknown) {
      const maybe = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setError(
        maybe?.response?.data?.message || maybe?.message || "Erro ao entrar"
      );
      toast.error("Credenciais inválidas.");
    }
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-white dark:bg-brand-navy dark:bg-none">
      <Seo title="Entrar | Painel | D3TEC" noindex />
      {/* Left - Brand Panel */}
      <div className="relative hidden items-center justify-center overflow-hidden bg-gradient-to-br from-d3-purple via-d3-purple-dark to-d3-navy dark:from-brand-electric dark:via-brand-violet dark:to-brand-magenta lg:flex lg:w-1/2">
        {/* Decorative geometric elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/5 rounded-none rotate-45 translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-white/5 rounded-none -rotate-12 -translate-x-1/3 translate-y-1/3" />
        <div className="absolute top-20 left-10 w-24 h-24 border-2 border-white/10 rounded-none" />
        <div className="absolute bottom-20 right-20 w-16 h-16 border-2 border-white/10 rounded-none rotate-45" />

        <div className="relative z-10 text-center px-12">
          <img
            src="/logoPainelAdmin.svg"
            alt="D3TEC"
            className="h-auto w-72 mx-auto mb-8"
          />
          <h2 className="text-2xl font-bold text-white mb-3">
            Painel Administrativo
          </h2>
          <p className="text-white/90 text-sm leading-relaxed max-w-sm mx-auto">
            Gerencie o conteúdo do site, publicações do blog, cases de sucesso e muito mais.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-4 text-left">
            <div className="bg-white/10 rounded-none p-4 border border-white/10 backdrop-blur-sm">
              <div className="w-2 h-2 bg-white rounded-none mb-2" />
              <p className="text-white text-sm font-medium">Gestão de Conteúdo</p>
              <p className="text-white/90 text-xs mt-1">Posts, cases e serviços</p>
            </div>
            <div className="bg-white/10 rounded-none p-4 border border-white/10 backdrop-blur-sm">
              <div className="w-2 h-2 bg-white rounded-none mb-2" />
              <p className="text-white text-sm font-medium">Análises</p>
              <p className="text-white/90 text-xs mt-1">Dashboard e métricas</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right - Login Form */}
      <div className="relative flex flex-1 items-center justify-center bg-white px-6 py-12 dark:bg-brand-navy">
        {/* Mobile logo */}
        <div className="absolute left-8 top-8 lg:hidden">
          <img
            src="/logoPainelAdmin.svg"
            alt="D3TEC"
            className="h-8 brightness-0 dark:brightness-0 dark:invert"
          />
        </div>

        {/* Decorative elements */}
        <div className="absolute top-16 right-16 w-32 h-px bg-d3-purple/20 hidden lg:block" />
        <div className="absolute top-20 right-16 w-20 h-px bg-d3-purple/10 hidden lg:block" />
        <div className="absolute bottom-16 left-16 w-20 h-20 border-2 border-d3-purple/10 rounded-none -rotate-12 hidden lg:block" />

        <div className="w-full max-w-sm">
          <div className="mb-10 text-center lg:text-left">
            <h1 className="mb-2 text-3xl font-bold text-d3-navy dark:text-white">Entrar</h1>
            <p className="text-sm text-brand-950/80 dark:text-white/80">
              Acesse o painel administrativo da D3TEC
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <Label htmlFor="email" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-200">
                Email
              </Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-700/80 dark:text-brand-300" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="h-12 rounded-admin border-brand-blue-100 bg-white pl-11 text-brand-950 placeholder:text-brand-950/50 focus:border-brand-blue focus:ring-1 focus:ring-brand-blue/30 dark:border-admin-border dark:bg-admin-surface dark:text-white dark:placeholder:text-white/40"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-200">
                  Senha
                </Label>
                <Link to="/admin/esqueci-senha" className="text-xs font-semibold text-brand-blue transition-colors hover:text-brand-blue-deep dark:text-brand-200 dark:hover:text-white">
                  Esqueci a senha?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-700/80 dark:text-brand-300" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 rounded-admin border-brand-blue-100 bg-white pl-11 pr-10 text-brand-950 placeholder:text-brand-950/50 focus:border-brand-blue focus:ring-1 focus:ring-brand-blue/30 dark:border-admin-border dark:bg-admin-surface dark:text-white dark:placeholder:text-white/40"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-700/80 transition-colors hover:text-d3-purple dark:text-brand-300 dark:hover:text-white"
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-none border border-red-200 bg-red-50 px-4 py-3 dark:border-red-500/30 dark:bg-red-500/10">
                <p className="text-sm text-red-600 dark:text-red-300">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              disabled={loginMutation.isPending}
              className="group h-12 w-full rounded-admin bg-brand-blue text-sm font-semibold uppercase tracking-wider text-white transition-all hover:bg-brand-blue-deep disabled:opacity-50 dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              {loginMutation.isPending ? (
                "Entrando..."
              ) : (
                <span className="flex items-center justify-center gap-2">
                  Entrar
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              )}
            </Button>
          </form>

          <div className="mt-8 border-t border-brand-blue-100 pt-6 text-center dark:border-admin-border">
            <p className="text-xs font-medium text-brand-950/80 dark:text-white/80">
              Não tem uma conta?{" "}
              <Link to="/admin/solicitar-acesso" className="font-medium text-d3-purple transition-colors hover:underline dark:text-brand-200">
                Solicitar acesso
              </Link>
            </p>
          </div>

          {/* Bottom dots */}
          <div className="mt-10 flex justify-center gap-3">
            <span className="h-1.5 w-1.5 rounded-none bg-brand-electric" />
            <span className="h-1.5 w-1.5 rounded-none bg-brand-violet/60" />
            <span className="h-1.5 w-1.5 rounded-none bg-brand-magenta/40" />
          </div>
        </div>
      </div>
    </div>
  );
}
