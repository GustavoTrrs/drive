import type { MemberLink, MemberLinkType } from "@/services/members.service";

export const memberLinkTypes: Array<{
  value: MemberLinkType;
  label: string;
  placeholder: string;
}> = [
  { value: "INSTAGRAM", label: "Instagram", placeholder: "@usuario ou URL" },
  { value: "LINKEDIN", label: "LinkedIn", placeholder: "linkedin.com/in/usuario" },
  { value: "GITHUB", label: "GitHub", placeholder: "github.com/usuario" },
  { value: "WHATSAPP", label: "WhatsApp", placeholder: "(84) 99999-9999" },
  { value: "EMAIL", label: "E-mail", placeholder: "email@exemplo.com" },
  { value: "WEBSITE", label: "Site", placeholder: "https://seusite.com" },
  { value: "OTHER", label: "Outro", placeholder: "https://..." },
];

export function defaultMemberLinkLabel(tipo: MemberLinkType) {
  return memberLinkTypes.find((item) => item.value === tipo)?.label ?? "Link";
}

export function memberLinkPlaceholder(tipo: MemberLinkType) {
  return memberLinkTypes.find((item) => item.value === tipo)?.placeholder ?? "https://...";
}

export function memberLinkLabel(link: MemberLink) {
  return link.label?.trim() || defaultMemberLinkLabel(link.tipo);
}

export function memberLinkHref(link: MemberLink) {
  const value = link.url?.trim();
  if (!value) return null;

  if (/^(https?:\/\/|mailto:|tel:)/i.test(value)) return value;

  if (link.tipo === "EMAIL") return `mailto:${value}`;

  if (link.tipo === "WHATSAPP") {
    const digits = value.replace(/\D/g, "");
    if (!digits) return null;
    const withCountry = digits.startsWith("55") ? digits : `55${digits}`;
    return `https://wa.me/${withCountry}`;
  }

  if (link.tipo === "INSTAGRAM") {
    return `https://instagram.com/${value.replace(/^@/, "")}`;
  }

  if (link.tipo === "LINKEDIN") {
    return value.includes("linkedin.com")
      ? `https://${value.replace(/^https?:\/\//, "")}`
      : `https://linkedin.com/in/${value.replace(/^\/+/, "")}`;
  }

  if (link.tipo === "GITHUB") {
    return value.includes("github.com")
      ? `https://${value.replace(/^https?:\/\//, "")}`
      : `https://github.com/${value.replace(/^\/+/, "")}`;
  }

  return `https://${value.replace(/^\/+/, "")}`;
}
