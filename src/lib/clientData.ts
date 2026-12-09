import type { ClientDataField } from "@/services/clientData.service";

export function onlyDigits(value: string | null | undefined) {
  return (value ?? "").replace(/\D/g, "");
}

export function formatCpf(value: string | null | undefined) {
  const digits = onlyDigits(value).slice(0, 11);
  return digits
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d{1,2})$/, "$1.$2.$3-$4");
}

export function formatCnpj(value: string | null | undefined) {
  const digits = onlyDigits(value).slice(0, 14);
  return digits
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/^(\d{2})\.(\d{3})\.(\d{3})(\d)/, "$1.$2.$3/$4")
    .replace(/^(\d{2})\.(\d{3})\.(\d{3})\/(\d{4})(\d{1,2})$/, "$1.$2.$3/$4-$5");
}

export function formatCep(value: string | null | undefined) {
  const digits = onlyDigits(value).slice(0, 8);
  return digits.replace(/^(\d{5})(\d)/, "$1-$2");
}

export function formatPhone(value: string | null | undefined) {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length <= 10) {
    return digits
      .replace(/^(\d{2})(\d)/, "($1) $2")
      .replace(/^\((\d{2})\) (\d{4})(\d)/, "($1) $2-$3");
  }
  return digits
    .replace(/^(\d{2})(\d)/, "($1) $2")
    .replace(/^\((\d{2})\) (\d{5})(\d)/, "($1) $2-$3");
}

export function maskForField(code: string, value: string) {
  switch (code) {
    case "CPF":
    case "REPRESENTANTE_CPF":
      return formatCpf(value);
    case "CNPJ":
      return formatCnpj(value);
    case "CEP":
      return formatCep(value);
    case "TELEFONE":
      return formatPhone(value);
    default:
      return value;
  }
}

function allSameDigits(value: string) {
  return value.length > 0 && new Set(value).size === 1;
}

export function isValidCpf(value: string | null | undefined) {
  const cpf = onlyDigits(value);
  if (cpf.length !== 11 || allSameDigits(cpf)) return false;

  const digit = (length: number) => {
    let sum = 0;
    let weight = length + 1;
    for (let index = 0; index < length; index++) {
      sum += Number(cpf[index]) * weight--;
    }
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };

  return Number(cpf[9]) === digit(9) && Number(cpf[10]) === digit(10);
}

export function isValidCnpj(value: string | null | undefined) {
  const cnpj = onlyDigits(value);
  if (cnpj.length !== 14 || allSameDigits(cnpj)) return false;

  const digit = (weights: number[]) => {
    const sum = weights.reduce(
      (total, weight, index) => total + Number(cnpj[index]) * weight,
      0
    );
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };

  const first = digit([5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const second = digit([6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return Number(cnpj[12]) === first && Number(cnpj[13]) === second;
}

export function isValidCep(value: string | null | undefined) {
  return onlyDigits(value).length === 8;
}

export function visibleFields(
  fields: ClientDataField[],
  tipo: "PF" | "PJ"
) {
  return fields.filter(
    (field) => field.appliesTo === "AMBOS" || field.appliesTo === tipo
  );
}

export const ufOptions = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS",
  "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC",
  "SP", "SE", "TO",
];

export const maritalStatusOptions: Array<{ value: string; label: string }> = [
  { value: "SOLTEIRO", label: "Solteiro(a)" },
  { value: "CASADO", label: "Casado(a)" },
  { value: "DIVORCIADO", label: "Divorciado(a)" },
  { value: "VIUVO", label: "Viúvo(a)" },
  { value: "UNIAO_ESTAVEL", label: "União estável" },
  { value: "OUTRO", label: "Outro" },
];

function formatDateBr(value: string | null) {
  if (!value) return "—";
  return new Date(`${value}T00:00:00`).toLocaleDateString("pt-BR");
}

export function clientProfileLines(profile: {
  tipoPessoa: "PF" | "PJ";
  nomeCompleto: string | null;
  cpf: string | null;
  rg: string | null;
  orgaoEmissor: string | null;
  dataNascimento: string | null;
  estadoCivil: string | null;
  profissao: string | null;
  razaoSocial: string | null;
  nomeFantasia: string | null;
  cnpj: string | null;
  inscricaoEstadual: string | null;
  representanteNome: string | null;
  representanteCpf: string | null;
  representanteCargo: string | null;
  cep: string | null;
  logradouro: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  uf: string | null;
  email: string | null;
  telefone: string | null;
}) {
  const isPj = profile.tipoPessoa === "PJ";
  const lines: string[] = [isPj ? "Pessoa jurídica" : "Pessoa física"];

  if (isPj) {
    if (profile.razaoSocial) lines.push(`Razão social: ${profile.razaoSocial}`);
    if (profile.nomeFantasia) lines.push(`Nome fantasia: ${profile.nomeFantasia}`);
    if (profile.cnpj) lines.push(`CNPJ: ${formatCnpj(profile.cnpj)}`);
    if (profile.inscricaoEstadual) lines.push(`Inscrição estadual: ${profile.inscricaoEstadual}`);
    if (profile.representanteNome) lines.push(`Representante: ${profile.representanteNome}`);
    if (profile.representanteCpf) lines.push(`CPF do representante: ${formatCpf(profile.representanteCpf)}`);
    if (profile.representanteCargo) lines.push(`Cargo: ${profile.representanteCargo}`);
  } else {
    if (profile.nomeCompleto) lines.push(`Nome: ${profile.nomeCompleto}`);
    if (profile.cpf) lines.push(`CPF: ${formatCpf(profile.cpf)}`);
    if (profile.rg) lines.push(`RG: ${profile.rg}${profile.orgaoEmissor ? ` (${profile.orgaoEmissor})` : ""}`);
    if (profile.dataNascimento) lines.push(`Nascimento: ${formatDateBr(profile.dataNascimento)}`);
    if (profile.estadoCivil) {
      const label = maritalStatusOptions.find((item) => item.value === profile.estadoCivil)?.label;
      lines.push(`Estado civil: ${label ?? profile.estadoCivil}`);
    }
    if (profile.profissao) lines.push(`Profissão: ${profile.profissao}`);
  }

  const endereco = [profile.logradouro, profile.numero, profile.complemento]
    .filter(Boolean)
    .join(", ");
  const cidade = [profile.bairro, profile.cidade, profile.uf].filter(Boolean).join(" · ");
  if (endereco || cidade || profile.cep) {
    lines.push(
      `Endereço: ${[endereco, cidade, profile.cep ? `CEP ${formatCep(profile.cep)}` : null]
        .filter(Boolean)
        .join(" — ")}`
    );
  }
  if (profile.email) lines.push(`E-mail: ${profile.email}`);
  if (profile.telefone) lines.push(`Telefone: ${profile.telefone}`);

  return lines;
}

const fieldPlaceholders: Record<string, string> = {
  NOME_COMPLETO: "Como está no documento",
  CPF: "000.000.000-00",
  RG: "00.000.000-0",
  ORGAO_EMISSOR: "Ex.: SSP/RN",
  PROFISSAO: "Ex.: advogada, engenheiro",
  RAZAO_SOCIAL: "Nome empresarial completo",
  NOME_FANTASIA: "Como a empresa é conhecida",
  CNPJ: "00.000.000/0000-00",
  INSCRICAO_ESTADUAL: "Isento se não tiver",
  REPRESENTANTE_NOME: "Nome do responsável legal",
  REPRESENTANTE_CPF: "000.000.000-00",
  REPRESENTANTE_CARGO: "Ex.: sócio, diretor",
  CEP: "00000-000",
  LOGRADOURO: "Rua, avenida, praça...",
  NUMERO: "Ex.: 123 ou S/N",
  COMPLEMENTO: "Apto, sala, bloco (opcional)",
  BAIRRO: "Bairro",
  CIDADE: "Cidade",
  EMAIL: "voce@empresa.com",
  TELEFONE: "(00) 00000-0000",
};

export function fieldPlaceholder(code: string) {
  return fieldPlaceholders[code] ?? "";
}

export type ViaCepResult = {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
};

export async function lookupCep(value: string): Promise<ViaCepResult | null> {
  const cep = onlyDigits(value);
  if (cep.length !== 8) return null;

  const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
  if (!response.ok) {
    throw new Error("Falha ao consultar o CEP");
  }

  const data = (await response.json()) as ViaCepResult & { erro?: boolean | string };
  if (data.erro) return null;
  return data;
}


export function parseClientId(value: string | null) {
  if (!value) return "";
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : "";
}
