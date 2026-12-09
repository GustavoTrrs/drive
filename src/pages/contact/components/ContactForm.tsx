import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useSendContact } from "@/hooks/useContact";
import {
  Loader2,
  CheckCircle2,
  AlertCircle,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { IconTile } from "@/components/shared/IconTile";

const labelClass =
  "text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-200";

const inputClass =
  "mt-1.5 h-11 rounded-md border-brand-blue-100 bg-white text-brand-950 placeholder:text-brand-950/50 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-brand-200/60";

const textareaClass =
  "mt-1.5 min-h-32 resize-none rounded-md border-brand-blue-100 bg-white text-brand-950 placeholder:text-brand-950/50 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-brand-200/60";

export type ContactMode = "quick" | "full";

type ContactFormProps = {
  mode: ContactMode;
};

function validateContact(value: string): string {
  const contact = value.trim();
  if (!contact) return "Informe seu e-mail ou número.";

  if (contact.includes("@")) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)
      ? ""
      : "Informe um e-mail válido.";
  }

  const digits = contact.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) {
    return "Informe um número válido com DDD.";
  }
  return "";
}

type FieldViolation = { field?: string };

function resolveSubmitError(error: unknown) {
  const response = (
    error as {
      response?: {
        status?: number;
        data?: { fieldViolations?: FieldViolation[] };
      };
    }
  )?.response;
  const status = response?.status;
  const violations = response?.data?.fieldViolations ?? [];

  if (violations.some((item) => item.field === "email" || item.field === "telefone")) {
    return "Informe um e-mail ou um telefone para contato.";
  }
  if (!status) {
    return "Não foi possível enviar. Verifique sua conexão e tente novamente.";
  }
  if (status === 429) {
    return "Muitas tentativas. Aguarde alguns minutos e tente novamente.";
  }
  if (status >= 500) {
    return "Não foi possível enviar agora. Tente novamente em instantes.";
  }
  return "Não foi possível enviar. Confira os dados e tente novamente.";
}

export function ContactForm({ mode }: ContactFormProps) {
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [contactError, setContactError] = useState("");
  const reduceMotion = useReducedMotion();
  const sendContact = useSendContact();

  useEffect(() => {
    // Limpa os avisos ao alternar entre os modos.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setErrorMessage("");
    setContactError("");
  }, [mode]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");
    setContactError("");
    const formData = new FormData(e.currentTarget);

    if (formData.get("website")) return;

    const message = String(formData.get("message") ?? "").trim();

    let payload: Parameters<typeof sendContact.mutateAsync>[0];

    if (mode === "quick") {
      const contact = String(formData.get("contact") ?? "").trim();
      const contactValidation = validateContact(contact);
      if (contactValidation) {
        setContactError(contactValidation);
        return;
      }

      if (!message) {
        setErrorMessage("Escreva sua mensagem.");
        return;
      }

      const isEmail = contact.includes("@");

      payload = {
        nome: "Contato rápido",
        email: isEmail ? contact : "",
        telefone: isEmail ? "" : contact,
        assunto: "Mensagem rápida",
        mensagem: message,
      };
    } else {
      const name = String(formData.get("name") ?? "").trim();
      const email = String(formData.get("email") ?? "").trim();
      const subject = String(formData.get("subject") ?? "").trim();
      const phone = String(formData.get("phone") ?? "").trim();
      const company = String(formData.get("company") ?? "").trim();
      const location = String(formData.get("location") ?? "").trim();

      if (!name || !email || !subject || !message) {
        setErrorMessage("Preencha todos os campos obrigatórios.");
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setErrorMessage("Insira um e-mail válido.");
        return;
      }

      payload = {
        nome: name,
        email,
        telefone: phone,
        empresa: company,
        endereco: location,
        assunto: subject,
        mensagem: message,
      };
    }

    setStatus("submitting");
    try {
      await sendContact.mutateAsync(payload);
      setStatus("success");
      toast.success("Mensagem enviada com sucesso!");
    } catch (error) {
      setStatus("error");
      setErrorMessage(resolveSubmitError(error));
      toast.error("Não foi possível enviar a mensagem.");
    }
  };

  if (status === "success") {
    return (
      <div className="flex flex-col items-center rounded-md border border-brand-blue-200 bg-brand-blue-50 p-8 text-center dark:border-brand-blue/40 dark:bg-brand-blue/15">
        <IconTile size="lg" tone="blue">
          <CheckCircle2 className="size-6" />
        </IconTile>
        <h3 className="mt-4 font-heading text-xl font-semibold text-brand-950 dark:text-white">
          Mensagem enviada!
        </h3>
        <p className="mt-1 max-w-sm text-sm text-brand-950/80 dark:text-white/90">
          Obrigado pelo contato. Retornaremos em breve.
        </p>
        <Button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-5 h-11 rounded-md bg-brand-blue px-5 font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-700 dark:hover:bg-brand-600"
        >
          Enviar outra mensagem
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {errorMessage && (
        <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
          <AlertCircle className="size-4 shrink-0" />
          {errorMessage}
        </div>
      )}

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={mode}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="space-y-5"
        >
      {mode === "quick" ? (
        <>
          <div>
            <Label htmlFor="contact" className={labelClass}>
              E-mail ou WhatsApp *
            </Label>
            <Input
              id="contact"
              name="contact"
              placeholder="seu@email ou número"
              required
              disabled={status === "submitting"}
              aria-invalid={Boolean(contactError)}
              aria-describedby={contactError ? "contact-error" : undefined}
              onBlur={(event) => setContactError(validateContact(event.target.value))}
              onChange={() => contactError && setContactError("")}
              className={inputClass}
            />
            {contactError ? (
              <p
                id="contact-error"
                className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400"
              >
                <AlertCircle className="size-3.5" />
                {contactError}
              </p>
            ) : (
              <p className="mt-1.5 text-xs font-medium text-brand-950/80 dark:text-white/80">
                Pode ser seu e-mail ou WhatsApp. Sem compromisso.
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="quick-message" className={labelClass}>
              Mensagem *
            </Label>
            <Textarea
              id="quick-message"
              name="message"
              rows={5}
              placeholder="Ex.: Preciso de um site institucional com blog e formulário de contato."
              required
              disabled={status === "submitting"}
              className={textareaClass}
            />
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="name" className={labelClass}>
                Nome *
              </Label>
              <Input
                id="name"
                name="name"
                placeholder="Seu nome"
                required
                disabled={status === "submitting"}
                className={inputClass}
              />
            </div>
            <div>
              <Label htmlFor="email" className={labelClass}>
                E-mail *
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="voce@empresa.com"
                required
                disabled={status === "submitting"}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="phone" className={labelClass}>
                Telefone
              </Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="(00) 00000-0000"
                disabled={status === "submitting"}
                className={inputClass}
              />
            </div>
            <div>
              <Label htmlFor="company" className={labelClass}>
                Empresa
              </Label>
              <Input
                id="company"
                name="company"
                placeholder="Nome da empresa"
                disabled={status === "submitting"}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="location" className={labelClass}>
              Endereço (Cidade/Estado)
            </Label>
            <Input
              id="location"
              name="location"
              placeholder="Cidade, Estado"
              disabled={status === "submitting"}
              className={inputClass}
            />
          </div>

          <div>
            <Label htmlFor="subject" className={labelClass}>
              Assunto *
            </Label>
            <Input
              id="subject"
              name="subject"
              placeholder="Como podemos ajudar?"
              required
              disabled={status === "submitting"}
              className={inputClass}
            />
          </div>

          <div>
            <Label htmlFor="full-message" className={labelClass}>
              Mensagem *
            </Label>
            <Textarea
              id="full-message"
              name="message"
              rows={4}
              placeholder="Conte sobre o projeto, objetivos e prazo desejado."
              required
              disabled={status === "submitting"}
              className={textareaClass}
            />
          </div>
        </>
      )}
        </motion.div>
      </AnimatePresence>

      <Button
        type="submit"
        disabled={status === "submitting"}
        className="h-12 w-full gap-2 rounded-md bg-brand-blue text-sm font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-700 dark:hover:bg-brand-600"
      >
        {status === "submitting" ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Enviando...
          </>
        ) : (
          <>
            <Send className="size-4" />
            {mode === "quick" ? "Quero conversar" : "Enviar mensagem"}
          </>
        )}
      </Button>

      <p className="text-center text-xs font-medium text-brand-950/80 dark:text-white/90">
        Retornamos em até 24 horas úteis.
      </p>
    </form>
  );
}
